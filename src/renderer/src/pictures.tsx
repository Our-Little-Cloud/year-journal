import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { small, type Entry, type Photo, type Staged } from '../../shared/types'
import { Tape } from './art'
import { play } from './sound'
import { paper, photo, useDesk } from './ui'

// Phones store photos sideways and very large. This makes an upright copy that is quick to show.
async function shrink(bytes: Uint8Array): Promise<{ data: Uint8Array; ratio: number }> {
  const img = await createImageBitmap(new Blob([bytes as BlobPart]), { imageOrientation: 'from-image' })
  const k = Math.min(1, 1000 / Math.max(img.width, img.height)), c = new OffscreenCanvas(Math.max(1, Math.round(img.width * k)), Math.max(1, Math.round(img.height * k)))
  const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height); img.close()
  return { ratio: c.width / c.height, data: new Uint8Array(await (await c.convertToBlob({ type: 'image/webp', quality: 0.86 })).arrayBuffer()) }
}
export function usePictures() {
  const { act, tell, snap } = useDesk()
  const add = (entry: string, list: Staged[]) => { let n = snap.entries.find((e) => e.id === entry)?.photos.length ?? 0; return bring(list, async (file) => { await act({ t: 'addPhoto', entry, file, x: 30 + (n % 2) * 235 + Math.random() * 26, y: 20 + (Math.floor(n / 2) % 2) * 250 + Math.random() * 26, r: (Math.random() - 0.5) * 13 }); n++ }) }
  async function bring(list: Staged[], place: (file: string, ratio: number) => Promise<unknown>) {
    const wrong: string[] = []
    for (const s of list) {
      if ('error' in s) { wrong.push(s.error); continue }
      let ratio = 1
      try { const q = await shrink(s.bytes); ratio = q.ratio; await window.journal.smallVersion(s.file, q.data) } catch { await window.journal.smallVersion(s.file, null); wrong.push('One picture is damaged and could not be opened.'); continue }
      await place(s.file, ratio)
    }
    if (list.length > wrong.length) play('paper')
    if (wrong.length) tell(<><b className="title">NOT THIS ONE</b>{wrong.slice(0, 2).map((w, i) => <span className="hand" key={i}>{w}</span>)}</>)
  }
  const fail = (e: unknown) => tell(<><b className="title">THAT DID NOT WORK</b><span className="hand">{(e as Error).message.replace(/^.*Error: /, '')}</span></>)
  const staged = async (f: File): Promise<Staged> => f.size > 60 * 1024 * 1024 ? { error: `“${f.name}” is larger than 60 MB. A smaller copy will work.` } : window.journal.stagePicture(f.name || 'pasted picture', new Uint8Array(await f.arrayBuffer()))
  return {
    // For boards: no files means open the file window.
    collect: async (files: Iterable<File> | null, place: (file: string, ratio: number) => Promise<unknown>) => { try { if (!files) return await bring(await window.journal.pickPictures(true), place); for (const f of [...files].slice(0, 30)) await bring([await staged(f)], place) } catch (e) { fail(e) } },
    pick: async (entry: string, many = true) => { try { await add(entry, await window.journal.pickPictures(many)) } catch (e) { fail(e) } },
    drop: async (entry: string, files: Iterable<File>) => { try { for (const f of [...files].slice(0, 30)) await add(entry, [await staged(f)]) } catch (e) { fail(e) } }
  }
}
export function Picture({ p, alt }: { p: Photo; alt: string }) {
  const [src, setSrc] = useState(photo(small(p.file))) // fall back to the original if the small version is gone
  return <img src={src} alt={alt} draggable={false} loading="lazy" onError={() => setSrc(photo(p.file))} />
}
export const front = (e: Entry) => e.photos.find((p) => p.front) ?? e.photos[0]
export const Clip = () => <svg className="clip" width="28" height="76" viewBox="0 0 28 76" aria-hidden><path d="M8 24V60Q8 71 14.500 71T21 60V14Q21 4 13 4T5 14V54" fill="none" stroke="#5c4319" strokeWidth="4" /><path d="M8 24V60Q8 71 14.500 71T21 60V14Q21 4 13 4T5 14V54" fill="none" stroke="#C6A052" strokeWidth="2.400" /></svg>

// The picture on the front of a book, game or project. Empty: click to choose one from a folder.
export function Front({ e, w }: { e: Entry; w: number }) {
  const { open } = useDesk(), { pick } = usePictures(), p = front(e)
  return <button className="polaroid front" style={{ ...paper('polaroid'), width: w, height: w * 1.16, padding: w * 0.07 }} aria-label={p ? `Open ${e.title || 'this page'}` : `Choose a picture for ${e.title || 'this page'}`} onClick={() => (p ? open(e.id) : void pick(e.id, false))}>
    {p ? <Picture p={p} alt={e.title} /> : <div className="film" style={paper('grain')}><span className="hand">add a picture</span></div>}</button>
}

export function PhotoBoard({ e, w, h, children }: { e: Entry; w: number; h: number; children?: ReactNode }) {
  const { act } = useDesk(), { pick, drop } = usePictures(), [sel, setSel] = useState<string>(), [sure, setSure] = useState(false), chosen = e.photos.find((p) => p.id === sel), latest = useRef(drop); latest.current = drop
  useEffect(() => { const f = (ev: ClipboardEvent) => { const files = [...(ev.clipboardData?.files ?? [])]; if (files.length) { ev.preventDefault(); void latest.current(e.id, files) } }; addEventListener('paste', f); return () => removeEventListener('paste', f) }, [e.id])
  const patch = (p: Photo, v: Partial<Photo>) => void act({ t: 'editPhoto', id: p.id, patch: v }), choose = (id?: string) => { setSel(id); setSure(false) }
  return <div className="board-wrap" style={{ width: w }} onDragOver={(ev) => ev.preventDefault()} onDrop={(ev) => { ev.preventDefault(); ev.stopPropagation(); void drop(e.id, ev.dataTransfer.files) }}>
    <div className="photoboard" style={{ height: h }} onPointerDown={(ev) => { if (ev.target === ev.currentTarget) choose() }}>{children}
      {e.photos.length === 0 && <button className="polaroid emptyphoto" style={{ ...paper('polaroid'), left: w / 2 - 150, top: h / 2 - 190 }} onClick={() => void pick(e.id)}><div className="film" style={paper('grain')}><span className="hand">click to choose<br />a picture</span></div><span className="hand">or drag one in, or paste it</span></button>}
      {e.photos.map((p) => <Snap key={p.id} p={p} on={p.id === sel} choose={() => choose(p.id)} patch={(v) => patch(p, v)} room={[w, h]} />)}</div>
    <div className="phototools hand">{chosen ? <>
      <button onClick={() => patch(chosen, { r: chosen.r - 4 })}>tilt left</button><button onClick={() => patch(chosen, { r: chosen.r + 4 })}>tilt right</button><button onClick={() => patch(chosen, { w: chosen.w + 30 })}>bigger</button><button onClick={() => patch(chosen, { w: chosen.w - 30 })}>smaller</button>
      <button onClick={() => patch(chosen, { fix: chosen.fix === 'tape' ? 'clip' : chosen.fix === 'clip' ? 'none' : 'tape' })}>{chosen.fix === 'tape' ? 'use a clip' : chosen.fix === 'clip' ? 'nothing' : 'use tape'}</button>
      {!chosen.front && <button onClick={() => void act({ t: 'frontPhoto', id: chosen.id })}>put on the front</button>}<button onClick={() => { if (!sure) return setSure(true); void act({ t: 'deletePhoto', id: chosen.id }); choose() }}>{sure ? 'yes, take it off' : 'take it off'}</button></>
      : e.photos.length > 0 && <button onClick={() => void pick(e.id)}>add more pictures</button>}</div>
  </div>
}
const tapes = [['#A07C3A', 'dot'], ['#4B5A3F', 'plain'], ['#AD5033', 'stripe'], ['#6C6B3B', 'check'], ['#5C1F2C', 'stripe']] as const
function Snap({ p, on, choose, patch, room }: { p: Photo; on: boolean; choose: () => void; patch: (v: Partial<Photo>) => void; room: [number, number] }) {
  const [pos, setPos] = useState<[number, number]>(), [text, setText] = useState(p.caption), grab = useRef<{ x: number; y: number; k: number; from: [number, number] }>(undefined)
  const [x, y] = pos ?? [p.x, p.y], tape = tapes[p.id.charCodeAt(0) % tapes.length], keep = (a: number, b: number): [number, number] => [Math.max(-60, Math.min(room[0] - 90, a)), Math.max(-30, Math.min(room[1] - 90, b))]
  useEffect(() => setPos(undefined), [p.x, p.y])
  function down(ev: PointerEvent<HTMLDivElement>) {
    choose(); if ((ev.target as HTMLElement).tagName === 'INPUT') return
    const b = ev.currentTarget.parentElement!; grab.current = { x: ev.clientX, y: ev.clientY, k: b.getBoundingClientRect().width / b.offsetWidth, from: [x, y] }; ev.currentTarget.setPointerCapture(ev.pointerId)
  }
  const done = () => { if (grab.current && pos && (pos[0] !== p.x || pos[1] !== p.y)) patch({ x: pos[0], y: pos[1] }); grab.current = undefined }
  return <div className={`polaroid snap ${on ? 'on' : ''}`} style={{ ...paper('polaroid'), left: x, top: y, width: p.w, height: p.w * 1.2, padding: p.w * 0.066, transform: `rotate(${p.r}deg)` }} tabIndex={0} role="group" aria-label={`Picture ${p.caption}`} onPointerDown={down}
    onPointerMove={(ev) => { const g = grab.current; if (g) setPos(keep(g.from[0] + (ev.clientX - g.x) / g.k, g.from[1] + (ev.clientY - g.y) / g.k)) }} onPointerUp={done} onPointerCancel={done} onFocus={choose}
    onKeyDown={(ev) => { const m = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[ev.key]; if (m && ev.target === ev.currentTarget) { ev.preventDefault(); const [a, b] = keep(x + m[0], y + m[1]); patch({ x: a, y: b }) } }}>
    <Picture p={p} alt={p.caption || 'my picture'} /><input className="write hand" value={text} maxLength={60} placeholder={on ? 'a caption' : ''} aria-label="Caption" spellCheck={false} style={{ fontSize: Math.min(p.w * 0.088, (p.w * 1.75) / Math.max(1, text.length)) }} onChange={(ev) => { setText(ev.target.value); patch({ caption: ev.target.value }) }} />
    {p.fix === 'tape' && <Tape x={p.w / 2 - 46} y={-17} w={92} r={(p.id.charCodeAt(1) % 9) - 4} color={tape[0]} pattern={tape[1]} />}{p.fix === 'clip' && <Clip />}</div>
}
