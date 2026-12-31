import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import { userInfo } from 'node:os'
import starter from '#starter'
import type { Action, Bit, Entry, Goal, Idea, Photo, PunchCard, Reward, Snapshot, Word, Worry } from '../shared/types'
import { bitTypes, costs, givers, isoDay, kinds, lengths, seasons, spots } from '../shared/types'

// Never edit a migration that has shipped. Add a new one at the end.
const migrations: ((db: DatabaseSync) => void)[] = [
  (db) => {
    db.exec(`
      CREATE TABLE cards (id TEXT PRIMARY KEY, series TEXT NOT NULL, no INTEGER NOT NULL, prev TEXT, title TEXT NOT NULL, counts TEXT NOT NULL, rhythm TEXT NOT NULL, reward TEXT NOT NULL,
        size INTEGER NOT NULL, tool TEXT NOT NULL, shape TEXT NOT NULL, stock TEXT NOT NULL, tilt REAL NOT NULL, status TEXT NOT NULL, filled TEXT, enjoyed TEXT, sort INTEGER NOT NULL);
      CREATE TABLE punches (id TEXT PRIMARY KEY, card TEXT NOT NULL REFERENCES cards(id) ON DELETE CASCADE, seq INTEGER NOT NULL, day TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', x REAL NOT NULL, y REAL NOT NULL, r REAL NOT NULL, s REAL NOT NULL);
      CREATE INDEX punches_card ON punches(card, seq);
      CREATE TABLE rewards (id TEXT PRIMARY KEY, grp TEXT NOT NULL, text TEXT NOT NULL, sort INTEGER NOT NULL);
      CREATE TABLE words (id TEXT PRIMARY KEY, pl TEXT NOT NULL UNIQUE, en TEXT NOT NULL, box INTEGER NOT NULL DEFAULT 0, due TEXT NOT NULL, sort INTEGER NOT NULL);
      CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);`)
    const any = 'about 3 a week, any days'
    const add = db.prepare('INSERT INTO cards VALUES (?,?,1,NULL,?,?,?,?,5,?,?,?,?,?,NULL,NULL,?)')
    starter.cards.forEach(([id, title, counts, reward, tool, shape, stock, status], i) => add.run(id, id, title, counts, any, reward, tool, shape, stock, tilt(), status, i))
    const ideas: [string, string[]][] = [
      ['Café treat', ['a fancy drink', 'a slice of cake', 'trying a new café']], ['Something small', ['a book', 'a game on sale', 'stickers', 'an electronics part']],
      ['Guilt-free time', ['a gaming evening', 'a lazy morning', 'a film night']], ['An outing', ['cinema', 'a day trip', 'dinner out']]
    ]
    const addR = db.prepare('INSERT INTO rewards VALUES (?,?,?,?)')
    let n = 0
    for (const [g, list] of ideas) for (const text of list) addR.run(randomUUID(), g, text, n++)
  },
  // 2: places, hikes, books, games, projects, their photos, and the goals
  (db) => {
    db.exec(`
      CREATE TABLE entries (id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL DEFAULT '', status TEXT NOT NULL, day TEXT NOT NULL DEFAULT '', rating REAL, brave INTEGER NOT NULL DEFAULT 0, review TEXT NOT NULL DEFAULT '',
        next TEXT NOT NULL DEFAULT '', details TEXT NOT NULL DEFAULT '{}', tilt REAL NOT NULL, sort INTEGER NOT NULL);
      CREATE TABLE photos (id TEXT PRIMARY KEY, entry TEXT NOT NULL REFERENCES entries(id) ON DELETE CASCADE, file TEXT NOT NULL, caption TEXT NOT NULL DEFAULT '', x REAL NOT NULL, y REAL NOT NULL, r REAL NOT NULL, w REAL NOT NULL, fix TEXT NOT NULL, front INTEGER NOT NULL DEFAULT 0, sort INTEGER NOT NULL);
      CREATE INDEX photos_entry ON photos(entry, sort);
      CREATE TABLE goals (id TEXT PRIMARY KEY, kind TEXT, text TEXT NOT NULL, target INTEGER, stamps INTEGER NOT NULL DEFAULT 0, sort INTEGER NOT NULL);`)
    const add = db.prepare("INSERT INTO entries (id, kind, title, status, next, details, tilt, sort) VALUES (?,?,?,?,?,?,?,?)")
    add.run('home', 'home', '', 'done', '', '{}', 0, 0)
    add.run('mountains', 'mountain', 'The mountains', 'someday', '', JSON.stringify({ country: 'Slovenia' }), 1, 1)
    // What was written on the home page moves into the books and games.
    const old = (k: string) => ((db.prepare('SELECT value FROM settings WHERE key=?').get(k) as { value: string } | undefined)?.value ?? '').trim()
    if (old('now.book') || old('now.author')) add.run(randomUUID(), 'book', old('now.book'), 'now', '', JSON.stringify({ author: old('now.author'), started: old('now.started'), page: old('now.page') }), tilt(), 2)
    if (old('now.game') || old('now.step')) add.run(randomUUID(), 'game', old('now.game'), 'now', old('now.step'), '{}', tilt(), 3)
    const goal = db.prepare('INSERT INTO goals VALUES (?,?,?,?,0,?)')
    const list: [string, string, number | null][] = [['place', 'completely new places', 3], ['hike', 'hikes somewhere new', 5], ['mountain', 'see the mountains', 1], ['book', 'books read', 15], ['game', 'new games finished', 5], ['electronics', 'electronics projects', 2], ['code', 'coding projects that really work', null]]
    list.forEach(([k, t, n], i) => goal.run(k, k, t, n, i))
  },
  // 3: the date jar, the bucket list and the goal for dates
  (db) => {
    db.exec(`CREATE TABLE ideas (id TEXT PRIMARY KEY, list TEXT NOT NULL, text TEXT NOT NULL, seasons TEXT NOT NULL, cost TEXT NOT NULL, length TEXT NOT NULL, spot TEXT NOT NULL, giver TEXT NOT NULL DEFAULT '',
      entry TEXT REFERENCES entries(id) ON DELETE SET NULL, tilt REAL NOT NULL, sort INTEGER NOT NULL);`)
    const add = db.prepare('INSERT INTO ideas VALUES (?,?,?,?,?,?,?,?,?,?,?)')
    starter.jar.forEach(([text, s, c, l, w], i) => add.run(randomUUID(), 'jar', text, s, c, l, w, '', null, tilt(), i))
    // The last one is the same thing as the big goal in the passport.
    starter.bucket.forEach(([text, s, c, l, w], i) => add.run(randomUUID(), 'bucket', text, s, c, l, w, '', i === starter.bucket.length - 1 ? 'mountains' : null, tilt(), i))
    db.prepare("INSERT INTO goals SELECT 'date', 'date', 'new things together', 5, 0, COALESCE(MAX(sort), 0) + 1 FROM goals").run()
  },
  // 4: the vision board and the month pages
  (db) => {
    db.exec(`CREATE TABLE bits (id TEXT PRIMARY KEY, board TEXT NOT NULL, type TEXT NOT NULL, x REAL NOT NULL, y REAL NOT NULL, w REAL NOT NULL, h REAL NOT NULL, r REAL NOT NULL, z REAL NOT NULL, file TEXT NOT NULL DEFAULT '', text TEXT NOT NULL DEFAULT '', look TEXT NOT NULL DEFAULT '');
      CREATE INDEX bits_board ON bits(board, z);`)
  },
  (db) => { db.exec("CREATE TABLE worries (id TEXT PRIMARY KEY, text TEXT NOT NULL, kind TEXT NOT NULL, step TEXT NOT NULL DEFAULT '', state TEXT NOT NULL DEFAULT 'open', day TEXT NOT NULL, ended TEXT, tilt REAL NOT NULL, sort INTEGER NOT NULL)") }
]
// The name on the cover is the name of the Windows account.
const owner = (() => { try { return userInfo().username } catch { return '' } })()
export const SCHEMA = migrations.length
const tilt = () => (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random())
const version = (db: DatabaseSync) => Number((db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version)

// Opens the file and checks it is healthy and not from a newer version of the app.
export function inspect(file: string): number {
  const db = new DatabaseSync(file, { readOnly: true })
  try {
    const r = db.prepare('PRAGMA integrity_check').get() as { integrity_check: string }
    if (r.integrity_check !== 'ok') throw new Error('The journal file inside is damaged.')
    const v = version(db)
    if (v < 1) throw new Error('This is not a journal backup.')
    if (v > SCHEMA) throw new Error('This backup comes from a newer version of the app. Install that version first.')
    return v
  } finally { db.close() }
}

// Every table that mentions a picture. Backups and tidying up both depend on this list.
const filesIn = (db: DatabaseSync) => ['photos', 'bits'].flatMap((t) => (db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(t) ? (db.prepare(`SELECT file FROM ${t} WHERE file<>''`).all() as { file: string }[]).map((p) => p.file) : []))
export function picturesIn(file: string): string[] {
  const db = new DatabaseSync(file, { readOnly: true })
  try { return filesIn(db).filter((f) => PICTURE.test(f)) } finally { db.close() }
}

const LADDER = [0, 1, 3, 7, 16, 35] // days until a word comes round again
const str = (v: unknown, max: number, what = 'text') => { if (typeof v !== 'string') throw new Error('Bad ' + what); return v.slice(0, max) }
const day = (v: unknown) => { if (typeof v !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(v) || v > isoDay()) throw new Error('Bad day'); return v }
const num = (v: unknown, lo: number, hi: number) => { if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error('Bad number'); return Math.min(hi, Math.max(lo, v)) }

const ID = /^[\w-]{1,60}$/
export const PICTURE = /^[0-9a-f-]{36}\.(jpg|png|webp)$/
const one = <T extends string>(v: unknown, list: readonly T[]) => { const x = list.find((q) => q === v); if (!x) throw new Error('Bad choice'); return x }
const anyDay = (v: unknown) => { if (v !== '' && !(typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v))) throw new Error('Bad day'); return v as string }

export class Journal {
  private db: DatabaseSync
  constructor(file: string, beforeMigrate: (db: DatabaseSync) => void) {
    const db = (this.db = new DatabaseSync(file))
    try {
      // WAL + FULL: every change is on the disk before the page shows it.
      db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA secure_delete=ON; PRAGMA foreign_keys=ON;')
      const v = version(db)
      if (v > SCHEMA) throw new Error('This journal was last opened by a newer version of the app.')
      if (v > 0 && v < SCHEMA) beforeMigrate(db)
      for (let i = v; i < SCHEMA; i++) this.tx(() => { migrations[i](db); db.exec(`PRAGMA user_version=${i + 1}`) })
    } catch (e) { db.close(); throw e }
  }
  close() { this.db.close() }
  copyTo(file: string) { this.db.prepare('VACUUM INTO ?').run(file) }
  private tx(f: () => void) { this.db.exec('BEGIN IMMEDIATE'); try { f(); this.db.exec('COMMIT') } catch (e) { this.db.exec('ROLLBACK'); throw e } }

  snapshot(lastBackup: string | null): Snapshot {
    const all = <T,>(sql: string) => this.db.prepare(sql).all() as T[]
    const punches = all<PunchCard['punches'][number] & { card: string }>('SELECT * FROM punches ORDER BY card, seq'), cards = all<PunchCard & { prev: string | null }>('SELECT * FROM cards ORDER BY sort, no')
    const nexts = new Set(cards.map((c) => c.prev))
    const photos = all<Photo>('SELECT id, entry, file, caption, x, y, r, w, fix, front FROM photos ORDER BY sort')
    return {
      about: { owner, town: starter.town },
      entries: all<Omit<Entry, 'details'> & { details: string }>('SELECT * FROM entries ORDER BY sort').map((e) => ({ ...e, details: JSON.parse(e.details) as Record<string, string>, photos: photos.filter((p) => p.entry === e.id) })),
      goals: all<Goal>('SELECT id, kind, text, target, stamps FROM goals ORDER BY sort'),
      bits: all<Bit>('SELECT * FROM bits ORDER BY z'),
      ideas: all<Idea>('SELECT id, list, text, seasons, cost, length, spot, giver, entry, tilt FROM ideas ORDER BY sort'),
      cards: cards.map((c) => ({ ...c, hasNext: nexts.has(c.id), punches: punches.filter((p) => p.card === c.id) })),
      rewards: all<Reward>('SELECT id, grp, text FROM rewards ORDER BY sort'), words: all<Word>('SELECT id, pl, en, box, due FROM words ORDER BY sort DESC'),
      worries: all<Worry>('SELECT id, text, kind, step, state, day, tilt FROM worries ORDER BY sort'),
      settings: Object.fromEntries(all<{ key: string; value: string }>('SELECT * FROM settings').map((s) => [s.key, s.value])), lastBackup
    }
  }
  pictures(): string[] { return filesIn(this.db) }
  act(a: Action) { this.tx(() => this.apply(a)) }

  private apply(a: Action) {
    const run = (sql: string, ...p: (string | number | null)[]) => this.db.prepare(sql).run(...p)
    const card = (id: string) => { const c = this.db.prepare('SELECT *, (SELECT COUNT(*) FROM punches WHERE card=cards.id) n FROM cards WHERE id=?').get(str(id, 60)) as unknown as (PunchCard & { n: number; sort: number }) | undefined; if (!c) throw new Error('No such card'); return c }
    const next = (table: string, col = 'sort') => (this.db.prepare(`SELECT COALESCE(MAX(${col}),0)+1 n FROM ${table}`).get() as { n: number }).n
    switch (a.t) {
      case 'punch': {
        const c = card(a.card); if (c.n >= c.size) return
        run('INSERT INTO punches VALUES (?,?,?,?,?,?,?,?,?)', randomUUID(), c.id, next('punches', 'seq'), day(a.day), '', num(a.mark.x, -6, 6), num(a.mark.y, -6, 6), num(a.mark.r, -30, 30), num(a.mark.s, 0.9, 1.1))
        if (c.n + 1 === c.size) run('UPDATE cards SET filled=? WHERE id=?', isoDay(), c.id)
        return
      }
      case 'unpunch': run('UPDATE cards SET filled=NULL, enjoyed=NULL WHERE id=(SELECT card FROM punches WHERE id=?)', str(a.punch, 60)); run('DELETE FROM punches WHERE id=?', a.punch); return
      case 'note': run('UPDATE punches SET note=? WHERE id=?', str(a.note, 200), str(a.punch, 60)); return
      case 'saveCard': {
        const f = a.fields, title = str(f.title, 28).trim() || 'My card', tool = (['hole', 'stamp', 'sticker'] as const).find((t) => t === f.tool) ?? 'hole'
        if (!/^#[0-9A-F]{6}$/i.test(f.stock)) throw new Error('Bad colour')
        const v = [title, str(f.counts, 60), str(f.rhythm, 26), str(f.reward, 60)], shape = str(f.shape, 20)
        if (a.id) { const c = card(a.id), size = Math.round(num(f.size, Math.max(3, c.n), 12)); run('UPDATE cards SET title=?,counts=?,rhythm=?,reward=?,size=?,tool=?,shape=?,stock=?,filled=? WHERE id=?', ...v, size, tool, shape, f.stock, c.n >= size ? (c.filled ?? isoDay()) : null, c.id) }
        else { const id = randomUUID(); run('INSERT INTO cards VALUES (?,?,1,NULL,?,?,?,?,?,?,?,?,?,?,NULL,NULL,?)', id, id, ...v, Math.round(num(f.size, 3, 12)), tool, shape, f.stock, tilt(), 'resting', next('cards')) }
        return
      }
      case 'status': run('UPDATE cards SET status=? WHERE id=?', a.status === 'active' ? 'active' : 'resting', card(a.card).id); return
      case 'nextCard': {
        const c = card(a.card); if (!c.filled || this.db.prepare('SELECT 1 FROM cards WHERE prev=?').get(c.id)) return
        run('INSERT INTO cards SELECT ?,series,no+1,id,title,counts,rhythm,reward,?,tool,shape,stock,?,\'active\',NULL,NULL,sort FROM cards WHERE id=?', randomUUID(), Math.round(num(a.size, 3, 12)), tilt(), c.id); return
      }
      case 'enjoy': if (card(a.card).filled) run('UPDATE cards SET enjoyed=? WHERE id=?', day(a.day), a.card); return
      case 'deleteCard': run('UPDATE cards SET prev=NULL WHERE prev=?', card(a.card).id); run('DELETE FROM cards WHERE id=?', a.card); return
      case 'addReward': if (str(a.text, 60).trim()) run('INSERT INTO rewards VALUES (?,?,?,?)', randomUUID(), str(a.grp, 40), a.text.trim().slice(0, 60), next('rewards')); return
      case 'deleteReward': run('DELETE FROM rewards WHERE id=?', str(a.id, 60)); return
      case 'set': run('INSERT INTO settings VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', str(a.key, 60), str(a.value, 2000)); return
      case 'addWords': for (const w of a.words.slice(0, 200)) { const pl = str(w.pl, 120).trim(); if (pl) run('INSERT INTO words VALUES (?,?,?,0,?,?) ON CONFLICT(pl) DO NOTHING', randomUUID(), pl, str(w.en, 160).trim(), isoDay(), next('words')) } return
      case 'editWord': { const pl = str(a.pl, 120).trim(); if (pl) run('UPDATE OR IGNORE words SET pl=?, en=? WHERE id=?', pl, str(a.en, 160), str(a.id, 60)); return }
      case 'deleteWord': run('DELETE FROM words WHERE id=?', str(a.id, 60)); return
      case 'review': {
        const w = this.db.prepare('SELECT box FROM words WHERE id=?').get(str(a.id, 60)) as { box: number } | undefined; if (!w) return
        const box = a.knew ? Math.min(5, w.box + 1) : 0, d = new Date(day(a.today) + 'T12:00:00'); d.setDate(d.getDate() + LADDER[box])
        run('UPDATE words SET box=?, due=? WHERE id=?', box, isoDay(d), a.id); return
      }
      case 'addEntry': if (!ID.test(a.id)) throw new Error('Bad id'); run('INSERT INTO entries (id, kind, status, day, tilt, sort) VALUES (?,?,?,?,?,?)', a.id, one(a.kind, kinds), one(a.status, ['someday', 'now', 'done']), anyDay(a.day), tilt(), next('entries')); return
      case 'editEntry': {
        const e = this.db.prepare('SELECT details FROM entries WHERE id=?').get(str(a.id, 60)) as { details: string } | undefined; if (!e) throw new Error('This page is no longer here.')
        const p = a.patch, set = (col: string, v: string | number | null) => run(`UPDATE entries SET ${col}=? WHERE id=?`, v, a.id)
        if (p.title !== undefined) set('title', str(p.title, 120))
        if (p.status !== undefined) set('status', one(p.status, ['someday', 'now', 'done']))
        if (p.day !== undefined) set('day', anyDay(p.day))
        if (p.rating !== undefined) set('rating', p.rating === null ? null : Math.round(num(p.rating, 0.5, 5) * 2) / 2)
        if (p.brave !== undefined) set('brave', p.brave ? 1 : 0)
        if (p.review !== undefined) set('review', str(p.review, 8000))
        if (p.next !== undefined) set('next', str(p.next, 120))
        if (p.details !== undefined) { const d = JSON.parse(e.details) as Record<string, string>; for (const [k, v] of Object.entries(p.details)) { if (!/^[a-z]{1,20}$/.test(k)) throw new Error('Bad detail'); d[k] = str(v, 400) } set('details', JSON.stringify(d)) }
        return
      }
      case 'deleteEntry': if (a.id === 'home' || a.id === 'mountains') throw new Error('This page belongs to the journal.'); run('DELETE FROM entries WHERE id=?', str(a.id, 60)); return
      case 'addPhoto': {
        if (!PICTURE.test(a.file)) throw new Error('Bad picture')
        const has = this.db.prepare('SELECT 1 FROM photos WHERE entry=? AND front=1').get(str(a.entry, 60))
        run('INSERT INTO photos VALUES (?,?,?,?,?,?,?,?,?,?,?)', randomUUID(), a.entry, a.file, '', num(a.x, -80, 700), num(a.y, -80, 700), num(a.r, -45, 45), 250, 'tape', has ? 0 : 1, next('photos')); return
      }
      case 'editPhoto': {
        const p = a.patch, id = str(a.id, 60), set = (col: string, v: string | number) => run(`UPDATE photos SET ${col}=? WHERE id=?`, v, id)
        if (p.caption !== undefined) set('caption', str(p.caption, 60))
        if (p.x !== undefined) set('x', num(p.x, -80, 700)); if (p.y !== undefined) set('y', num(p.y, -80, 700)); if (p.r !== undefined) set('r', num(p.r, -45, 45)); if (p.w !== undefined) set('w', num(p.w, 130, 460))
        if (p.fix !== undefined) set('fix', one(p.fix, ['tape', 'clip', 'none']))
        return
      }
      case 'frontPhoto': run('UPDATE photos SET front=(id=?) WHERE entry=(SELECT entry FROM photos WHERE id=?)', str(a.id, 60), a.id); return
      case 'deletePhoto': {
        const p = this.db.prepare('SELECT entry, front FROM photos WHERE id=?').get(str(a.id, 60)) as { entry: string; front: number } | undefined; if (!p) return
        run('DELETE FROM photos WHERE id=?', a.id); if (p.front) run('UPDATE photos SET front=1 WHERE id=(SELECT id FROM photos WHERE entry=? ORDER BY sort LIMIT 1)', p.entry); return
      }
      case 'saveGoal': {
        const text = str(a.text, 60).trim(), target = a.target === null ? null : Math.round(num(a.target, 1, 60)); if (!text) return
        if (a.id) run('UPDATE goals SET text=?, target=? WHERE id=?', text, target, str(a.id, 60)); else run('INSERT INTO goals VALUES (?,NULL,?,?,0,?)', randomUUID(), text, target, next('goals')); return
      }
      case 'stampGoal': run('UPDATE goals SET stamps=MAX(0, MIN(99, stamps+?)) WHERE id=? AND kind IS NULL', a.by === 1 ? 1 : -1, str(a.id, 60)); return
      case 'deleteGoal': run('DELETE FROM goals WHERE id=?', str(a.id, 60)); return
      case 'saveIdea': {
        const f = a.fields, text = str(f.text, 120).trim(); if (!text) return
        const picked = str(f.seasons, 60).split(','), when = seasons.filter((s) => picked.includes(s))
        const v = [text, when.length === 4 ? '' : when.join(','), one(f.cost, costs), one(f.length, lengths), one(f.spot, spots), one(f.giver, givers)]
        if (a.id) run('UPDATE ideas SET text=?, seasons=?, cost=?, length=?, spot=?, giver=? WHERE id=?', ...v, str(a.id, 60))
        else run('INSERT INTO ideas VALUES (?,?,?,?,?,?,?,?,NULL,?,?)', randomUUID(), one(a.list, ['jar', 'bucket']), ...v, tilt(), next('ideas'))
        return
      }
      case 'deleteIdea': run('DELETE FROM ideas WHERE id=?', str(a.id, 60)); return
      case 'moveIdea': {
        const ids = (this.db.prepare('SELECT id FROM ideas WHERE list=(SELECT list FROM ideas WHERE id=?) ORDER BY sort').all(str(a.id, 60)) as { id: string }[]).map((i) => i.id), from = ids.indexOf(a.id); if (from < 0) return
        ids.splice(from, 1); ids.splice(Math.round(num(a.to, 0, ids.length)), 0, a.id); ids.forEach((id, i) => run('UPDATE ideas SET sort=? WHERE id=?', i, id)); return
      }
      case 'takeIdea': {
        const i = this.db.prepare('SELECT text, entry FROM ideas WHERE id=?').get(str(a.id, 60)) as { text: string; entry: string | null } | undefined; if (!i || i.entry) return
        if (!ID.test(a.entry)) throw new Error('Bad id')
        run("INSERT INTO entries (id, kind, title, status, day, tilt, sort) VALUES (?,'date',?,?,?,?,?)", a.entry, i.text, one(a.status, ['now', 'done']), anyDay(a.day), tilt(), next('entries')); run('UPDATE ideas SET entry=? WHERE id=?', a.entry, a.id); return
      }
      case 'returnIdea': {
        // Back into the jar. A plan with nothing on its page goes away; a page with memories stays.
        const e = this.db.prepare("SELECT e.id, e.status, e.review, e.rating, e.brave, e.details, (SELECT COUNT(*) FROM photos WHERE entry=e.id) n FROM entries e JOIN ideas i ON i.entry=e.id WHERE i.id=? AND e.kind='date'").get(str(a.id, 60)) as { id: string; status: string; review: string; rating: number | null; brave: number; details: string; n: number } | undefined; if (!e) return
        run('UPDATE ideas SET entry=NULL WHERE id=?', a.id)
        if (e.status !== 'done' && !e.review && !e.rating && !e.brave && !e.n && !Object.values(JSON.parse(e.details) as Record<string, string>).some((v) => v.trim())) run('DELETE FROM entries WHERE id=?', e.id)
        return
      }
      case 'addWorry': {
        const text = str(a.text, 400).trim(), step = str(a.step, 48).trim(); if (!text) return
        if (!ID.test(a.id)) throw new Error('Bad id')
        run("INSERT INTO worries (id, text, kind, step, day, tilt, sort) VALUES (?,?,?,?,?,?,?)", a.id, text, one(a.kind, ['act', 'let']), step, day(a.day), tilt(), next('worries'))
        // The step goes to the home page only when asked, never the worry itself.
        if (a.home && step) run("INSERT INTO settings VALUES ('next',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", step)
        run("DELETE FROM settings WHERE key IN ('worry.draft', 'worry.step')"); return
      }
      case 'markWorry': { const state = one(a.state, ['open', 'ok', 'handled']); run('UPDATE worries SET state=?, ended=? WHERE id=?', state, state === 'open' ? null : day(a.day), str(a.id, 60)); return }
      case 'deleteWorry': run('DELETE FROM worries WHERE id=?', str(a.id, 60)); return
      case 'bits': {
        const board = str(a.board, 20); if (!/^(vision|month-(\d|1[01]))$/.test(board)) throw new Error('Bad board')
        for (const id of a.drop.slice(0, 2000)) run('DELETE FROM bits WHERE id=? AND board=?', str(id, 120), board)
        for (const b of a.put.slice(0, 2000)) {
          if (!/^[\w:.-]{1,120}$/.test(b.id) || (b.file !== '' && !PICTURE.test(b.file)) || !/^[\w#. -]{0,40}$/.test(b.look)) throw new Error('Bad piece')
          run('INSERT INTO bits VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET x=excluded.x, y=excluded.y, w=excluded.w, h=excluded.h, r=excluded.r, z=excluded.z, file=excluded.file, text=excluded.text, look=excluded.look WHERE board=excluded.board',
            b.id, board, one(b.type, bitTypes), num(b.x, -3000, 6000), num(b.y, -3000, 6000), num(b.w, 10, 5000), num(b.h, 10, 5000), num(b.r, -3600, 3600), num(b.z, -1e6, 1e6), b.file, str(b.text, 2000), b.look)
        }
        return
      }
      default: throw new Error('Unknown action')
    }
  }
}
