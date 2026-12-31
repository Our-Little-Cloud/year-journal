// A surface to glue things on: used by the vision board and by the twelve month pages.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type WheelEvent } from 'react'
import { small, type Bit } from '../../shared/types'
import { Tape } from './art'
import { usePictures } from './pictures'
import { play } from './sound'
import { Sticker, stickerInks, stickers } from './stickers'
import { paper, photo, useDesk } from './ui'

export const tapes = [['#A07C3A', 'dot'], ['#AD5033', 'stripe'], ['#6C6B3B', 'check'], ['#5C1F2C', 'stripe'], ['#25314D', 'dot'], ['#E5C36F', 'plain']] as const
export const scraps = ['cream', 'graph', 'burg', 'label', 'mint', 'rose', 'strip']
const inks = ['#25314D', '#2B1D15', '#7A2A20', '#F3E5C6'], quotes = ['strip', 'label', 'burg', 'graph']
const next = <X,>(list: readonly X[], now: X) => list[(list.indexOf(now) + 1) % list.length]

/* ---------- words that fill their box ---------- */
const pen = document.createElement('canvas').getContext('2d')!
export function fitText(text: string, w: number, h: number, face: string, line: number): number {
  pen.font = `100px ${face}`
  const words = text.split('\n').map((l) => l.split(' ').map((q) => pen.measureText(q).width / 100)), gap = pen.measureText(' ').width / 100, longest = Math.max(0.1, ...words.flat())
  const rows = (s: number) => words.reduce((n, l) => { let row = 1, x = 0; for (const q of l) { const add = (x ? gap : 0) + q; if (x && (x + add) * s > w) { row++; x = q } else x += add } return n + row }, 0)
  let lo = 8, hi = Math.min(400, (w * 0.97) / longest)
  for (let i = 0; i < 12; i++) { const s = (lo + hi) / 2; if (rows(s) * s * line <= h) lo = s; else hi = s }
  return lo * 0.96
}
function Words({ b, editing, onText, done }: { b: Bit; editing: boolean; onText: (t: string) => void; done: () => void }) {
  const quote = b.type === 'quote', px = quote ? b.w * 0.09 : 4, py = quote ? b.h * 0.12 : 2, face = quote ? "'League Gothic'" : 'Kalam', line = quote ? 1.1 : 1.28, words = b.text || (editing ? '' : quote ? 'a line I like' : 'write something')
  const style: CSSProperties = { position: 'absolute', inset: `${py}px ${px}px`, fontFamily: face, fontSize: fitText(words || 'write', b.w - px * 2, b.h - py * 2, face, line), lineHeight: line, color: quote ? (b.look === 'burg' ? '#F3E5C6' : '#5C1F2C') : b.look || inks[0], letterSpacing: quote ? '.02em' : 0, textAlign: quote ? 'center' : 'left', opacity: b.text ? 1 : 0.6 }
  if (editing) return <textarea className="boardpen" style={style} value={b.text} autoFocus maxLength={1000} spellCheck={false} aria-label="Words" onFocus={(e) => e.target.select()} onChange={(e) => onText(e.target.value)} onBlur={done} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') { e.nativeEvent.stopImmediatePropagation(); done() } }} />
  return <div style={{ ...style, whiteSpace: 'pre-wrap', overflow: 'hidden', display: quote ? 'grid' : 'block', alignContent: 'center' }} className={b.text ? '' : 'hint'}>{words}</div>
}
function BoardPhoto({ b, sharp }: { b: Bit; sharp?: boolean }) {
  const [src, setSrc] = useState(photo(sharp ? b.file : small(b.file)))
  return <img src={src} alt={b.text || 'my picture'} draggable={false} onError={() => src !== photo(b.file) && setSrc(photo(b.file))} />
}
export function Piece({ b, node, editing = false, sharp, onText = () => {}, done = () => {} }: { b: Bit; node?: ReactNode; editing?: boolean; sharp?: boolean; onText?: (t: string) => void; done?: () => void }) {
  if (b.type === 'auto') return <>{node}</>
  if (b.type === 'sticker') { const [name, color] = b.look.split(' '); return <Sticker name={name} color={color} /> }
  if (b.type === 'tape') { const [c, p] = tapes[Number(b.look) || 0]; return <Tape key={`${b.w} ${b.h}`} x={0} y={0} w={b.w} h={b.h} r={0} color={c} pattern={p} /> }
  if (b.type === 'scrap') return <div className="slip fullbit" style={paper(b.look)} />
  if (b.type === 'quote') return <div className="slip fullbit" style={paper(b.look || 'strip')}><Words {...{ b, editing, onText, done }} /></div>
  if (b.type === 'text') return <Words {...{ b, editing, onText, done }} />
  const plain = b.look.startsWith('plain')
  return plain ? <div className="fullbit plainphoto"><BoardPhoto b={b} sharp={sharp} /></div> : <div className="polaroid fullbit boardpolaroid" style={{ ...paper('polaroid'), padding: b.w * 0.066 }}><BoardPhoto b={b} sharp={sharp} />
    {editing ? <input className="write hand" autoFocus value={b.text} maxLength={60} placeholder="a caption" aria-label="Caption" spellCheck={false} style={{ fontSize: Math.min(b.w * 0.09, (b.w * 1.75) / Math.max(1, b.text.length)) }} onChange={(e) => onText(e.target.value)} onBlur={done} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') { e.nativeEvent.stopImmediatePropagation(); done() } }} /> : <span className="hand" style={{ fontSize: Math.min(b.w * 0.09, (b.w * 1.75) / Math.max(1, b.text.length)) }}>{b.text}</span>}</div>
}
const place = (b: Bit): CSSProperties => ({ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, transform: `rotate(${b.r}deg)` })

/* ---------- what a month collects by itself ---------- */
export type Auto = { key: string; x: number; y: number; w: number; h: number; r: number; node: ReactNode; name: string; open?: () => void; blank?: boolean }
// Suggested places, unless the piece has been moved or taken off.
export function merge(board: string, stored: Bit[], autos: Auto[]): { list: Bit[]; info: Map<string, Auto> } {
  const info = new Map(autos.map((a) => [`${board}:${a.key}`, a])), have = new Map(stored.map((b) => [b.id, b]))
  const auto = autos.map((a, i): Bit => have.get(`${board}:${a.key}`) ?? { id: `${board}:${a.key}`, board, type: 'auto', x: a.x, y: a.y, w: a.w, h: a.h, r: a.r, z: i - 1000, file: '', text: '', look: '' }).filter((b) => b.look !== 'hidden')
  return { list: [...auto, ...stored.filter((b) => b.type !== 'auto')].sort((a, b) => a.z - b.z), info }
}
// A thing that grows and shrinks: its inside is drawn at its natural size and scaled.
export const Scaled = ({ b, a }: { b: Bit; a?: Auto }) => a ? <div style={{ width: a.w, height: a.h, transform: `scale(${b.w / a.w})`, transformOrigin: '0 0', position: 'relative' }}>{a.node}</div> : null
export const Still = ({ list, info }: { list: Bit[]; info?: Map<string, Auto> }) => <>{list.filter((b) => !info?.get(b.id)?.blank).map((b) => <div key={b.id} style={place(b)}><Piece b={b} sharp node={<Scaled b={b} a={info?.get(b.id)} />} /></div>)}</>

/* ---------- the live board ---------- */
type Step = { put: Bit[]; drop: string[] }
type Props = { board: string; size: [number, number]; view: { x: number; y: number; w: number; h: number }; zoomable?: boolean; className?: string; style?: CSSProperties; autos?: Auto[]; under?: ReactNode; empty?: ReactNode; doodles?: string[]; colours?: number; bar: (tools: ReactNode, more: ReactNode) => ReactNode; more?: (reset: (() => void) | undefined) => ReactNode }
export function Board({ board, size: [W, H], view, zoomable, className = '', style, autos = [], under, empty, doodles = [], colours = 0, bar, more }: Props) {
  const { snap, act } = useDesk(), { collect } = usePictures(), root = useRef<HTMLDivElement>(null), fit = view.w / W
  // This board is the only place that changes these pieces, so what is on screen leads and the journal file follows.
  const [bits, setBits] = useState(() => snap.bits.filter((b) => b.board === board)), now = useRef(bits)
  const [sel, setSel] = useState<string>(), [edit, setEdit] = useState<string>(), [draft, setDraft] = useState<Bit>(), [tray, setTray] = useState<'sticker' | 'tape' | 'scrap'>(), [cam, setCam] = useState({ z: fit, x: 0, y: 0 })
  const undo = useRef<Step[]>([]), redo = useRef<Step[]>([]), [, tick] = useState(0), before = useRef<Bit>(undefined), grab = useRef<{ how: 'move' | 'size' | 'turn' | 'pan'; b?: Bit; x: number; y: number; cam: typeof cam; k: number; moved: boolean; last?: Bit }>(undefined)
  const { list, info } = useMemo(() => merge(board, bits, autos), [board, bits, autos]), chosen = list.find((b) => b.id === sel), shown = draft && chosen ? draft : chosen

  function apply(s: Step): Step {
    const old = new Map(now.current.map((b) => [b.id, b])), back: Step = { put: [], drop: [] }
    for (const id of s.drop) { const b = old.get(id); if (b) back.put.push(b) }
    for (const b of s.put) { const o = old.get(b.id); if (o) back.put.push(o); else back.drop.push(b.id); }
    const gone = new Set([...s.drop, ...s.put.map((b) => b.id)]); now.current = [...now.current.filter((b) => !gone.has(b.id)), ...s.put]; setBits(now.current)
    void act({ t: 'bits', board, put: s.put, drop: s.drop }); return back
  }
  const commit = (put: Bit[], drop: string[] = []) => { undo.current.push(apply({ put, drop })); redo.current = []; tick((n) => n + 1) }
  const step = (from: Step[], to: Step[]) => { const s = from.pop(); if (!s) return; play('paper'); setEdit(undefined); setDraft(undefined); to.push(apply(s)); tick((n) => n + 1) }
  const patch = (b: Bit, v: Partial<Bit>) => commit([{ ...b, ...v }])
  const ends = () => { const z = list.map((b) => b.z); return [Math.min(0, ...z) - 1, Math.max(0, ...z) + 1] }
  const center = () => ({ x: (view.w / 2 - cam.x) / cam.z + (Math.random() - 0.5) * 90, y: (view.h / 2 - cam.y) / cam.z + (Math.random() - 0.5) * 60 })
  const tilt = () => (Math.random() - 0.5) * 8, unit = zoomable ? 1 : fit * 0.55
  function add(v: Partial<Bit> & Pick<Bit, 'type' | 'w' | 'h'>, at = center()): string {
    const w = v.w * unit, h = v.h * unit, b: Bit = { id: crypto.randomUUID(), board, r: tilt(), z: Math.max(0, ...now.current.map((q) => q.z)) + 1, file: '', text: '', look: '', ...v, w, h, x: at.x - w / 2, y: at.y - h / 2 }
    play('paper'); commit([b]); setSel(b.id); setTray(undefined); if (v.type === 'text' || v.type === 'quote') startEdit(b); return b.id
  }
  const photos = (files: Iterable<File> | null, at?: { x: number; y: number }) => { let n = 0; return collect(files, async (file, ratio) => { const c = at ?? center(); add({ type: 'photo', w: 400, h: 480, file, look: `polaroid ${ratio.toFixed(3)}` }, { x: c.x + n * 60 * unit, y: c.y + n * 40 * unit }); n++ }) }
  const startEdit = (b: Bit) => { before.current = b; setSel(b.id); setEdit(b.id) }
  // While typing every letter is saved, but undo takes back the whole change at once.
  const type = (b: Bit, text: string) => { apply({ put: [{ ...b, text }], drop: [] }) }
  const stopEdit = () => { const b = before.current, a = now.current.find((q) => q.id === b?.id); before.current = undefined; setEdit(undefined); if (a && b && a.text !== b.text) { undo.current.push({ put: [b], drop: [] }); redo.current = []; tick((n) => n + 1) } }
  const canEdit = (b: Bit) => b.type === 'text' || b.type === 'quote' || (b.type === 'photo' && !b.look.startsWith('plain'))
  const off = (b: Bit) => { play('paper'); if (b.type === 'auto') commit([{ ...b, look: 'hidden' }]); else commit([], [b.id]); setSel(undefined); root.current?.focus() }
  const twice = (b: Bit) => { const c = { ...b, id: crypto.randomUUID(), x: b.x + 34 * unit, y: b.y + 34 * unit, z: ends()[1] }; play('paper'); commit([c]); setSel(c.id) }
  const grow = (b: Bit, k: number) => { const least = Math.min(b.w, b.h) * k < 24, most = Math.max(b.w, b.h) * k > W * 1.4; if (!least && !most) patch(b, { x: b.x - (b.w * (k - 1)) / 2, y: b.y - (b.h * (k - 1)) / 2, w: b.w * k, h: b.h * k }) }
  function restyle(b: Bit) {
    if (b.type === 'text') patch(b, { look: next(inks, b.look || inks[0]) }); else if (b.type === 'quote') patch(b, { look: next(quotes, b.look) }); else if (b.type === 'scrap') patch(b, { look: next(scraps, b.look) }); else if (b.type === 'tape') patch(b, { look: String((Number(b.look) + 1) % tapes.length) })
    else if (b.type === 'sticker') { const [n, c] = b.look.split(' '); patch(b, { look: `${n} ${n.startsWith('d.') ? `m${(Number(c.slice(1)) + 1) % 12}` : next(stickerInks, c)}` }) } else { const [s, q] = b.look.split(' '), ratio = Number(q) || 1; patch(b, s === 'polaroid' ? { look: `plain ${q}`, h: b.w / ratio } : { look: `polaroid ${q}`, h: b.w * 1.2 }) }
  }

  /* moving with the mouse */
  const down = (ev: PointerEvent<HTMLElement>, how: 'move' | 'size' | 'turn' | 'pan', b?: Bit) => {
    if (ev.button === 1 && how !== 'pan') return // the middle button moves the whole view, also on a full board
    if ((ev.button !== 0 && ev.button !== 1) || (ev.target as Element).closest('textarea, input')) return
    if (ev.button === 1) ev.preventDefault()
    ev.stopPropagation(); const r = root.current!.getBoundingClientRect(); setTray(undefined)
    if (b) setSel(b.id); else if (ev.button === 0) { setSel(undefined); root.current?.focus({ preventScroll: true }) }
    grab.current = { how, b, x: ev.clientX, y: ev.clientY, cam, k: r.width / view.w, moved: false }; ev.currentTarget.setPointerCapture(ev.pointerId)
  }
  const drift = (ev: PointerEvent<HTMLElement>) => {
    const g = grab.current; if (!g) return; const dx = (ev.clientX - g.x) / g.k, dy = (ev.clientY - g.y) / g.k; if (!g.moved && Math.hypot(dx, dy) < 3) return; g.moved = true
    if (g.how === 'pan') { if (zoomable) setCam(hold({ z: g.cam.z, x: g.cam.x + dx, y: g.cam.y + dy })); return }
    const b = g.b!, ux = dx / cam.z, uy = dy / cam.z, a = (b.r * Math.PI) / 180, cx = b.x + b.w / 2, cy = b.y + b.h / 2
    if (g.how === 'move') g.last = { ...b, x: Math.max(-b.w * 0.7, Math.min(W - b.w * 0.3, b.x + ux)), y: Math.max(-b.h * 0.7, Math.min(H - b.h * 0.3, b.y + uy)) }
    if (g.how === 'turn') { const r = root.current!.getBoundingClientRect(), px = ((ev.clientX - r.left) / g.k - cam.x) / cam.z, py = ((ev.clientY - r.top) / g.k - cam.y) / cam.z; let t = (Math.atan2(py - cy, px - cx) * 180) / Math.PI + 90; if (t > 180) t -= 360; g.last = { ...b, r: Math.abs(t) < 2 ? 0 : t } }
    if (g.how === 'size') {
      // The corner opposite the handle stays where it is, also when the piece is tilted.
      const lx = ux * Math.cos(a) + uy * Math.sin(a), ly = -ux * Math.sin(a) + uy * Math.cos(a), free = ['text', 'quote', 'scrap', 'tape'].includes(b.type), least = b.type === 'tape' ? 20 : 30
      let w = Math.max(least, b.w + lx), h = Math.max(least, b.h + ly); if (!free) { const k = Math.max(30 / Math.min(b.w, b.h), (w / b.w + h / b.h) / 2); w = b.w * k; h = b.h * k } w = Math.min(w, W * 1.4); h = Math.min(h, H * 1.4)
      const tx = cx + (-b.w / 2) * Math.cos(a) - (-b.h / 2) * Math.sin(a), ty = cy + (-b.w / 2) * Math.sin(a) + (-b.h / 2) * Math.cos(a), nx = tx + (w / 2) * Math.cos(a) - (h / 2) * Math.sin(a), ny = ty + (w / 2) * Math.sin(a) + (h / 2) * Math.cos(a)
      g.last = { ...b, w, h, x: nx - w / 2, y: ny - h / 2 }
    }
    setDraft(g.last)
  }
  const up = () => { const g = grab.current; grab.current = undefined; if (g?.moved && g.last) commit([g.last]); setDraft(undefined); if (g && !g.moved && g.b && info.get(g.b.id)?.blank) openIt(g.b) }
  const openIt = (b: Bit) => { const a = info.get(b.id); if (a?.blank) { setSel(undefined); void photos(null, { x: b.x + b.w / 2, y: b.y + b.h / 2 }) } else a?.open?.() }
  const hold = (c: typeof cam) => ({ z: c.z, x: Math.min(0, Math.max(view.w - W * c.z, c.x)), y: Math.min(0, Math.max(view.h - H * c.z, c.y)) })
  const zoom = (k: number, px = view.w / 2, py = view.h / 2) => setCam((c) => { const z = Math.min(fit * 5, Math.max(fit, c.z * k)); return hold({ z, x: px - ((px - c.x) * z) / c.z, y: py - ((py - c.y) * z) / c.z }) })
  const wheel = (ev: WheelEvent) => { if (!zoomable) return; const r = root.current!.getBoundingClientRect(), k = r.width / view.w; zoom(Math.exp(-ev.deltaY * 0.0014), (ev.clientX - r.left) / k, (ev.clientY - r.top) / k) }

  function keys(ev: KeyboardEvent, b: Bit) {
    if (ev.target !== ev.currentTarget || ev.ctrlKey && ev.key.toLowerCase() !== 'd') return
    const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key], far = (ev.shiftKey ? 60 : 12) * Math.max(0.5, unit); let hit = true
    if (m) patch(b, { x: b.x + m[0] * far, y: b.y + m[1] * far }); else if (ev.key === 'Delete' || ev.key === 'Backspace') off(b); else if (ev.key === '+' || ev.key === '=') grow(b, 1.1); else if (ev.key === '-') grow(b, 1 / 1.1); else if (ev.key === '[') patch(b, { r: b.r - 4 }); else if (ev.key === ']') patch(b, { r: b.r + 4 })
    else if (ev.key === 'Enter') { if (canEdit(b)) startEdit(b); else openIt(b) } else if (ev.key.toLowerCase() === 'd' && ev.ctrlKey && b.type !== 'auto') twice(b); else hit = false
    if (hit) { ev.preventDefault(); ev.stopPropagation() }
  }
  // Undo, redo and paste work anywhere on the page, but not underneath an opened page or while typing.
  const live = useRef({ step, photos, zoom }); live.current = { step, photos, zoom }
  useEffect(() => {
    const quiet = (t: EventTarget | null) => !!root.current?.closest('[inert]') || (t instanceof Element && !!t.closest('textarea, input'))
    const k = (ev: globalThis.KeyboardEvent) => { if (!ev.ctrlKey || quiet(ev.target)) return; const q = ev.key.toLowerCase(); if (q === 'z' && !ev.shiftKey) live.current.step(undo.current, redo.current); else if (q === 'y' || (q === 'z' && ev.shiftKey)) live.current.step(redo.current, undo.current); else return; ev.preventDefault() }
    const p = (ev: ClipboardEvent) => { const files = [...(ev.clipboardData?.files ?? [])]; if (!files.length || root.current?.closest('[inert]')) return; ev.preventDefault(); void live.current.photos(files) }
    addEventListener('keydown', k); addEventListener('paste', p); return () => { removeEventListener('keydown', k); removeEventListener('paste', p) }
  }, [])
  const moved = bits.filter((b) => b.type === 'auto'), reset = moved.length ? () => { play('paper'); setSel(undefined); commit([], moved.map((b) => b.id)) } : undefined
  const B = ({ on, children, off: no }: { on: () => void; children: ReactNode; off?: boolean }) => <button disabled={no} onClick={on}>{children}</button>
  const tools = <div className="boardtools hand">{chosen ? <><div>{canEdit(chosen) && B({ on: () => startEdit(chosen), children: chosen.type === 'photo' ? 'caption' : 'change the words' })}{info.get(chosen.id)?.blank ? B({ on: () => openIt(chosen), children: 'choose a picture' }) : info.get(chosen.id)?.open && B({ on: () => openIt(chosen), children: 'open its page' })}{chosen.type !== 'auto' && B({ on: () => restyle(chosen), children: chosen.type === 'photo' ? (chosen.look.startsWith('plain') ? 'as a polaroid' : 'without a frame') : chosen.type === 'text' ? 'other ink' : chosen.type === 'sticker' ? 'other colour' : 'other paper' })}{B({ on: () => patch(chosen, { r: chosen.r - 4 }), children: 'tilt left' })}{B({ on: () => patch(chosen, { r: chosen.r + 4 }), children: 'tilt right' })}{B({ on: () => grow(chosen, 1.1), children: 'bigger' })}{B({ on: () => grow(chosen, 1 / 1.1), children: 'smaller' })}</div>
    <div>{B({ on: () => patch(chosen, { z: ends()[1] }), children: 'to the front' })}{B({ on: () => patch(chosen, { z: ends()[0] }), children: 'to the back' })}{chosen.type !== 'auto' && B({ on: () => twice(chosen), children: 'one more like it' })}{B({ on: () => off(chosen), children: 'take it off' })}{B({ on: () => setSel(undefined), children: 'done' })}</div></>
    : <><div>{B({ on: () => void photos(null), children: '+ photo' })}{B({ on: () => add({ type: 'text', w: 640, h: 190, r: 0 }), children: '+ words' })}{B({ on: () => add({ type: 'quote', w: 520, h: 180, look: 'strip' }), children: '+ quote' })}{(['tape', 'sticker', 'scrap'] as const).map((t) => <button key={t} aria-expanded={tray === t} onClick={() => setTray(tray === t ? undefined : t)}>+ {t === 'scrap' ? 'paper' : t}</button>)}</div>
      <div>{B({ on: () => step(undo.current, redo.current), off: !undo.current.length, children: 'undo' })}{B({ on: () => step(redo.current, undo.current), off: !redo.current.length, children: 'redo' })}{zoomable && <>{B({ on: () => zoom(1.25), children: 'closer' })}{B({ on: () => zoom(1 / 1.25), off: cam.z <= fit * 1.001, children: 'further' })}{B({ on: () => setCam({ z: fit, x: 0, y: 0 }), off: cam.z <= fit * 1.001, children: 'the whole board' })}</>}</div></>}</div>
  const world: CSSProperties = { position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${cam.x}px,${cam.y}px) scale(${cam.z})` }
  return <>
    <div ref={root} className={'boardview ' + className} style={{ left: view.x, top: view.y, width: view.w, height: view.h }} tabIndex={-1} onWheel={wheel} onPointerDown={(ev) => down(ev, 'pan')} onPointerMove={drift} onPointerUp={up} onPointerCancel={up}
      onDragOver={(ev) => ev.preventDefault()} onDrop={(ev) => { ev.preventDefault(); ev.stopPropagation(); const r = root.current!.getBoundingClientRect(), k = r.width / view.w; void photos(ev.dataTransfer.files, { x: ((ev.clientX - r.left) / k - cam.x) / cam.z, y: ((ev.clientY - r.top) / k - cam.y) / cam.z }) }}>
      <div style={{ ...world, ...style }}>{under}{list.length === 0 && empty}
        {list.map((q) => { const b = draft?.id === q.id ? draft : q, a = info.get(b.id); return <div key={b.id} className={`bit ${b.type} ${sel === b.id ? 'on' : ''}`} style={place(b)} tabIndex={0} role="group" aria-label={a?.name ?? `${b.type === 'scrap' ? 'paper' : b.type} ${b.text}`.trim()} onFocus={(ev) => { if (ev.target === ev.currentTarget && !grab.current) setSel(b.id) }} onPointerDown={(ev) => down(ev, 'move', b)} onPointerMove={drift} onPointerUp={up} onPointerCancel={up} onDoubleClick={() => (canEdit(b) ? startEdit(b) : !a?.blank && openIt(b))} onKeyDown={(ev) => keys(ev, b)}>
          <Piece b={b} editing={edit === b.id} onText={(t) => type(b, t)} done={stopEdit} node={<Scaled b={b} a={a} />} /></div> })}
        {shown && edit !== shown.id && <div className="frame" style={{ ...place(shown), outlineWidth: 2.4 / cam.z, outlineOffset: 5 / cam.z }}>
          <i className="turn" style={{ transform: `translate(-50%,-50%) scale(${1 / cam.z})`, top: -34 / cam.z }} onPointerDown={(ev) => down(ev, 'turn', chosen)} onPointerMove={drift} onPointerUp={up} onPointerCancel={up}><svg viewBox="-16 -16 32 32" aria-hidden><circle r="14" /><path d="M6-5A8 8 0 1 0 8 2M8-10L7-4L1-5" /></svg></i>
          <i className="size" style={{ transform: `translate(50%,50%) scale(${1 / cam.z})` }} onPointerDown={(ev) => down(ev, 'size', chosen)} onPointerMove={drift} onPointerUp={up} onPointerCancel={up}><svg viewBox="-16 -16 32 32" aria-hidden><circle r="14" /><path d="M-6-6L6 6M-6-1V-6H-1M6 1V6H1" /></svg></i></div>}</div></div>
    {bar(tools, more?.(reset))}
    {tray && <div className="slip tray" style={paper('cream')} role="group" aria-label={`Choose a ${tray}`}>{tray === 'sticker' ? <>{doodles.map((n) => <button key={n} aria-label={`${n} doodle`} onClick={() => add({ type: 'sticker', w: 220, h: 220, look: `d.${n} m${colours}` })}><Sticker name={`d.${n}`} color={`m${colours}`} /></button>)}{Object.keys(stickers).map((n) => <button key={n} aria-label={n} onClick={() => add({ type: 'sticker', w: 190, h: 190, look: `${n} ${stickers[n][2]}` })}><Sticker name={n} /></button>)}</> : tray === 'tape' ? tapes.map(([c, p], i) => <button key={i} className="traytape" aria-label={`tape ${i + 1}`} onClick={() => add({ type: 'tape', w: 260, h: 58, look: String(i), r: tilt() * 4 })}><Tape x={0} y={0} w={110} r={0} color={c} pattern={p} /></button>) : scraps.map((s) => <button key={s} className="trayscrap" aria-label={`${s} paper`} onClick={() => add({ type: 'scrap', w: 420, h: s === 'graph' ? 520 : s === 'strip' ? 130 : 300, look: s })}><span className="slip" style={paper(s)} /></button>)}</div>}
  </>
}
