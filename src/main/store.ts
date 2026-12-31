// Owns the journal file, the photo folder and the backups.
import fs from 'node:fs'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'
import yazl from 'yazl'
import yauzl from 'yauzl'
import { randomUUID } from 'node:crypto'
import { inspect, Journal, PICTURE, picturesIn } from './db'
import { isoDay, small, type Action, type Snapshot, type Staged } from '../shared/types'

const KEEP = 10, DAY = 864e5, BIGGEST = 60 * 1024 * 1024
export class Store {
  readonly file: string; readonly photos: string; readonly backups: string; readonly mirror: string
  private journal!: Journal
  private queue: Promise<unknown> = Promise.resolve()
  constructor(readonly dir: string) {
    this.file = path.join(dir, 'journal.db'); this.photos = path.join(dir, 'photos'); this.backups = path.join(dir, 'backups'); this.mirror = path.join(this.backups, 'photos')
    fs.mkdirSync(this.photos, { recursive: true }); fs.mkdirSync(this.mirror, { recursive: true })
    for (const f of fs.readdirSync(this.backups)) if (/\.(part|tmp)$/.test(f)) fs.rmSync(path.join(this.backups, f), { force: true })
    // A restore was interrupted halfway: put the previous journal back.
    const old = this.file + '.old', oldPhotos = this.photos + '.old'
    if (fs.existsSync(old)) {
      if (fs.existsSync(oldPhotos)) { fs.rmSync(this.photos, { recursive: true, force: true }); fs.renameSync(oldPhotos, this.photos) }
      this.dropDb(); fs.renameSync(old, this.file)
    } else fs.rmSync(oldPhotos, { recursive: true, force: true })
    for (const f of fs.readdirSync(dir)) if (f.startsWith('restore-')) fs.rmSync(path.join(dir, f), { recursive: true, force: true })
  }
  open() { this.journal = new Journal(this.file, (db) => db.prepare('VACUUM INTO ?').run(this.free(path.join(this.backups, `before-update-${stamp()}.db`)))) }
  // Copies a picture into the journal's own folder, so the original can be moved or deleted.
  stage(name: string, bytes: Uint8Array): Staged {
    const b = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength), kind = pictureKind(b), short = path.basename(name).slice(0, 60)
    if (kind === 'heic') return { error: `“${short}” is a HEIC photo from a phone. Please save it as JPG first, for example in the Windows Photos app: open it, choose Save as, and pick .jpg.` }
    if (!kind) return { error: `“${short}” is not a picture I can use. JPG, PNG and WebP work.` }
    if (b.length > BIGGEST) return { error: `“${short}” is larger than 60 MB. A smaller copy will work.` }
    const file = `${randomUUID()}.${kind}`, to = path.join(this.photos, file)
    fs.writeFileSync(to + '.part', b, { flush: true }); fs.renameSync(to + '.part', to)
    return { file, bytes }
  }
  // The small version is made in the window. null means the picture could not be opened: remove it again.
  smallVersion(file: string, bytes: Uint8Array | null) {
    if (!PICTURE.test(file)) throw new Error('Bad picture')
    if (bytes) fs.writeFileSync(path.join(this.photos, small(file)), bytes, { flush: true })
    else if (!this.journal.pictures().includes(file)) fs.rmSync(path.join(this.photos, file), { force: true })
  }
  // Pictures taken off a page more than a day ago leave the folder. The backups keep their own copy.
  tidy() {
    const used = new Set(this.journal.pictures().flatMap((f) => [f, small(f)]))
    for (const f of fs.readdirSync(this.photos)) { const p = path.join(this.photos, f); if (/^[0-9a-f-]{36}(-s)?\.(jpg|png|webp)(\.part)?$/.test(f) && !used.has(f) && Date.now() - fs.statSync(p).mtimeMs > DAY) fs.rmSync(p, { force: true }) }
  }
  close() { this.journal.close() }
  snapshot(): Snapshot { return this.journal.snapshot(this.list()[0]?.slice(8, 18) ?? null) }
  act(a: Action) { this.journal.act(a); return this.snapshot() }
  list() { return fs.readdirSync(this.backups).filter((f) => /^journal-\d{4}-\d\d-\d\d\.zip$/.test(f)).sort().reverse() }
  // One file job at a time.
  private solo<T>(f: () => Promise<T>): Promise<T> { const p = this.queue.then(f, f); this.queue = p.catch(() => undefined); return p }

  daily() {
    return this.solo(async () => {
      const name = `journal-${isoDay()}.zip`
      if (!this.list().includes(name)) { await this.write(path.join(this.backups, name), false); this.tidy() }
      for (const f of this.list().slice(KEEP)) fs.rmSync(path.join(this.backups, f), { force: true })
    })
  }
  export(to: string) { return this.solo(() => this.write(to, true)) }

  // Daily backups share one folder of photo copies, because photos never change. An export has everything in the one file.
  private async write(to: string, whole: boolean) {
    const db = path.join(this.backups, `copy-${process.pid}.tmp`), part = to + '.part'
    fs.rmSync(db, { force: true })
    try {
      this.journal.copyTo(db)
      const pics = fs.readdirSync(this.photos).filter((f) => SAFE.test('photos/' + f) && !f.endsWith('.part'))
      if (!whole) for (const f of pics) { const m = path.join(this.mirror, f); if (!fs.existsSync(m)) { await fs.promises.copyFile(path.join(this.photos, f), m + '.part'); fs.renameSync(m + '.part', m) } }
      const zip = new yazl.ZipFile()
      zip.addFile(db, 'journal.db')
      if (whole) for (const f of pics) zip.addFile(path.join(this.photos, f), 'photos/' + f, { compress: false })
      zip.end()
      await pipeline(zip.outputStream, fs.createWriteStream(part, { flush: true }))
      fs.renameSync(part, to) // a half-written backup never gets the real name
    } finally { fs.rmSync(db, { force: true }); fs.rmSync(part, { force: true }) }
  }

  restore(from: string) {
    return this.solo(async () => {
      const tmp = fs.mkdtempSync(path.join(this.dir, 'restore-'))
      try {
        await unzip(from, tmp)
        const newDb = path.join(tmp, 'journal.db'); if (!fs.existsSync(newDb)) throw new Error('This is not a journal backup.')
        inspect(newDb)
        this.gather(newDb, path.join(tmp, 'photos'))
        for (const x of ['-wal', '-shm']) fs.rmSync(newDb + x, { force: true })
        await this.write(this.free(path.join(this.backups, `before-restore-${stamp()}.zip`)), false)
        const old = this.file + '.old', oldPhotos = this.photos + '.old'
        this.journal.close()
        try {
          fs.renameSync(this.file, old); fs.renameSync(this.photos, oldPhotos)
          fs.renameSync(newDb, this.file); fs.renameSync(path.join(tmp, 'photos'), this.photos)
          this.open()
        } catch (e) {
          if (fs.existsSync(oldPhotos)) { fs.rmSync(this.photos, { recursive: true, force: true }); fs.renameSync(oldPhotos, this.photos) }
          if (fs.existsSync(old)) { this.dropDb(); fs.renameSync(old, this.file) }
          this.open(); throw e
        }
        fs.rmSync(old, { force: true }); fs.rmSync(oldPhotos, { recursive: true, force: true })
        return this.snapshot()
      } finally { fs.rmSync(tmp, { recursive: true, force: true }) }
    })
  }
  // The journal cannot be opened: set it aside (never delete it) and use the newest backup.
  async rescue() {
    const zip = this.list()[0]; if (!zip) throw new Error('There is no backup yet.')
    const tmp = fs.mkdtempSync(path.join(this.dir, 'restore-'))
    try {
      await unzip(path.join(this.backups, zip), tmp); inspect(path.join(tmp, 'journal.db')); this.gather(path.join(tmp, 'journal.db'), path.join(tmp, 'photos'))
      const tag = `.damaged-${stamp()}`
      for (const x of ['', '-wal', '-shm']) if (fs.existsSync(this.file + x)) fs.renameSync(this.file + x, this.file + tag + x)
      fs.renameSync(path.join(tmp, 'journal.db'), this.file)
      for (const f of fs.readdirSync(path.join(tmp, 'photos'))) if (!fs.existsSync(path.join(this.photos, f))) fs.renameSync(path.join(tmp, 'photos', f), path.join(this.photos, f))
      this.open()
    } finally { fs.rmSync(tmp, { recursive: true, force: true }) }
  }
  // Pictures that a daily backup mentions but does not contain come from the shared copies.
  private gather(db: string, into: string) {
    for (const file of picturesIn(db)) for (const f of [file, small(file)]) {
      const to = path.join(into, f); if (fs.existsSync(to)) continue
      const from = [this.mirror, this.photos].map((d) => path.join(d, f)).find((p) => fs.existsSync(p)); if (from) fs.copyFileSync(from, to)
    }
  }
  private dropDb() { for (const x of ['', '-wal', '-shm']) fs.rmSync(this.file + x, { force: true }) }
  private free(p: string) { const e = path.extname(p); let q = p; for (let i = 2; fs.existsSync(q); i++) q = p.slice(0, -e.length) + `-${i}` + e; return q }
}
function pictureKind(b: Buffer) {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg'
  if (b.length > 12 && b.readUInt32BE(0) === 0x89504e47) return 'png'
  if (b.length > 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp'
  if (b.length > 12 && b.toString('latin1', 4, 8) === 'ftyp' && /^(hei|hev|mif1|msf1)/.test(b.toString('latin1', 8, 12))) return 'heic'
  return null
}
const stamp = () => `${isoDay()}-${new Date().toTimeString().slice(0, 8).replaceAll(':', '')}`
// Only these names are ever unpacked, so a strange zip cannot write anywhere else.
const SAFE = /^(journal\.db|photos\/[\w-][\w.-]*)$/

async function unzip(from: string, to: string) {
  fs.mkdirSync(path.join(to, 'photos'), { recursive: true })
  const zip = await new Promise<yauzl.ZipFile>((ok, no) => yauzl.open(from, { lazyEntries: true }, (e, z) => (e ? no(new Error('This file is not a journal backup, or it is damaged.')) : ok(z))))
  await new Promise<void>((ok, no) => {
    zip.on('error', no); zip.on('end', ok)
    zip.on('entry', (en: yauzl.Entry) => {
      if (!SAFE.test(en.fileName)) return zip.readEntry()
      zip.openReadStream(en, (e, s) => { if (e) return no(e); pipeline(s, fs.createWriteStream(path.join(to, en.fileName))).then(() => zip.readEntry(), no) })
    })
    zip.readEntry()
  }).finally(() => zip.close())
}
