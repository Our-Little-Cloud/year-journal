// One page about one thing: pictures, details, a review, a rating and the brave stamp.
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { isoDay, type Entry, type EntryPatch, type Kind, type Pile } from '../../shared/types'
import { BraveStamp, shapes, type Shape } from './art'
import { PhotoBoard } from './pictures'
import { play } from './sound'
import { paper, useDesk } from './ui'

type Spec = { heading: string; name: string; rate: Shape; sheet: string; fields: [key: string, label: string][]; done: string; now?: string; when: string; step?: boolean }
export const specs: Record<Exclude<Kind, 'home'>, Spec> = {
  book: { heading: 'BOOK', name: 'the title', rate: 'book', sheet: 'cream', done: 'finished', when: 'finished on', fields: [['author', 'by'], ['started', 'started'], ['page', 'I’m on page'], ['genre', 'what kind']] },
  game: { heading: 'GAME', name: 'the title', rate: 'controller', sheet: 'label', done: 'finished', when: 'finished on', step: true, fields: [['platform', 'platform'], ['genre', 'what kind'], ['started', 'started'], ['with', 'played with']] },
  electronics: { heading: 'ELECTRONICS', name: 'what I’m building', rate: 'bolt', sheet: 'cream', done: 'it works', when: 'finished on', step: true, fields: [['parts', 'parts'], ['tools', 'tools'], ['started', 'started'], ['link', 'notes or link']] },
  code: { heading: 'CODE', name: 'what I’m building', rate: 'bolt', sheet: 'cream', done: 'it works', when: 'finished on', step: true, fields: [['made', 'made with'], ['does', 'what it does'], ['started', 'started'], ['link', 'where it lives']] },
  place: { heading: 'NEW PLACE', name: 'where', rate: 'cup', sheet: 'mint', done: 'been there', when: 'the day', fields: [['where', 'country or region'], ['with', 'with'], ['travel', 'how I got there'], ['ate', 'something I ate']] },
  hike: { heading: 'HIKE', name: 'which trail or peak', rate: 'mountain', sheet: 'mint', done: 'walked it', when: 'the day', fields: [['where', 'where'], ['with', 'with'], ['far', 'how far'], ['high', 'how high']] },
  date: { heading: 'US TWO', name: 'what we did', rate: 'heart', sheet: 'rose', now: 'planned', done: 'we did it', when: 'the day', fields: [['where', 'where'], ['weather', 'the weather'], ['ate', 'what we ate'], ['laugh', 'what made us laugh']] },
  mountain: { heading: 'THE MOUNTAINS', name: 'where', rate: 'mountain', sheet: 'mint', done: 'we were there', when: 'the day', fields: [] }
}
export const useEntry = (e: Entry) => { const { act } = useDesk(); return (patch: EntryPatch) => void act({ t: 'editEntry', id: e.id, patch }) }

export function Line({ value, save, label, max = 120, lines = 0, className = '', style, auto }: { value: string; save: (v: string) => void; label: string; max?: number; lines?: number; className?: string; style?: CSSProperties; auto?: boolean }) {
  const [v, setV] = useState(value), el = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  // The same line can also be written on another page: follow it, but never while it is being typed in.
  useEffect(() => { if (document.activeElement !== el.current) setV(value) }, [value])
  const p = { ref: el, className: 'write hand ' + className, value: v, maxLength: max, placeholder: label, 'aria-label': label, spellCheck: false, style, autoFocus: auto, onChange: (ev: { target: { value: string } }) => { setV(ev.target.value); save(ev.target.value) } }
  return lines ? <textarea rows={lines} {...p} /> : <input {...p} />
}
export function Rate({ value, shape, set, size = 46 }: { value: number | null; shape: Shape; set?: (v: number | null) => void; size?: number }) {
  const id = useId().replace(/\W/g, ''), v = value ?? 0, say = v ? `${v} of 5` : 'no rating'
  const art = Array.from({ length: 5 }, (_, i) => { const f = Math.max(0, Math.min(1, v - i)); return <svg key={i} viewBox="-34 -34 68 68" width={size} height={size} aria-hidden style={{ transform: `rotate(${[-6, 4, -3, 7, -5][i]}deg)` }}>
    <path d={shapes[shape]} fill="none" stroke="#5C1F2C" strokeWidth="2" strokeDasharray="4 3" opacity=".6" />{f > 0 && <g filter="url(#stamp)"><clipPath id={id + i}><rect x="-34" y="-34" width={68 * f} height="68" /></clipPath><path d={shapes[shape]} fill="#8E3A22" clipPath={`url(#${id + i})`} /></g>}
    {set && [0.5, 1].map((h) => <rect key={h} x={h === 1 ? 0 : -34} y="-34" width="34" height="68" fill="transparent" onClick={() => { play('stamp'); set(i + h === v ? null : i + h) }} />)}</svg> })
  if (!set) return v ? <span className="rate" role="img" aria-label={say}>{art}</span> : null
  return <span className="rate live" role="slider" tabIndex={0} aria-label="Rating" aria-valuemin={0} aria-valuemax={5} aria-valuenow={v} aria-valuetext={say} onKeyDown={(ev) => { const d = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 0.5 : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -0.5 : 0; if (d) { ev.preventDefault(); set(Math.min(5, v + d) > 0 ? Math.min(5, v + d) : null) } }}>{art}</span>
}
export function Piles({ e }: { e: Entry }) {
  const save = useEntry(e), spec = specs[e.kind as Exclude<Kind, 'home'>]
  return <div className="piles type" role="group" aria-label="Which pile">{(['someday', 'now', 'done'] as Pile[]).filter((s) => s !== 'someday' || !spec.now).map((s) => <button key={s} aria-pressed={e.status === s} onClick={() => { play(s === 'done' ? 'stamp' : 'paper'); save(s === 'done' && !e.day ? { status: s, day: isoDay() } : { status: s }) }}>{s === 'done' ? spec.done : (s === 'now' && spec.now) || s}</button>)}</div>
}
export function Review({ e, lines }: { e: Entry; lines: number }) {
  const save = useEntry(e)
  return <div className="review"><Line value={e.review} save={(review) => save({ review })} label="what I want to remember about it" max={8000} lines={lines} />
    {[['best', 'best moment'], ['surprise', 'what surprised me'], ['again', 'would I do it again?']].map(([k, l]) => <label key={k}><span className="type">{l}</span><Line value={e.details[k] ?? ''} save={(v) => save({ details: { [k]: v } })} label=" " max={200} /></label>)}</div>
}
export const Brave = ({ e }: { e: Entry }) => { const save = useEntry(e); return <button className="bravebtn" aria-pressed={!!e.brave} aria-label="Brave stamp: this took me outside my comfort zone" title="outside my comfort zone" onClick={() => { play('stamp'); save({ brave: e.brave ? 0 : 1 }) }}><span key={e.brave} className={e.brave ? 'thudbox' : ''}><BraveStamp on={!!e.brave} /></span></button> }

export function EntryPage({ e, close }: { e: Entry; close: () => void }) {
  const { act } = useDesk(), save = useEntry(e), spec = specs[e.kind as Exclude<Kind, 'home'>], [sure, setSure] = useState(false), box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (e.title) box.current?.focus() }, [e.id])
  return <div className="lift" role="dialog" aria-label={`${spec.heading.toLowerCase()} page`} onDragOver={(ev) => ev.preventDefault()}><div className="dim" onClick={close} />
    <div className="slip sheet" ref={box} tabIndex={-1} style={paper(spec.sheet)}><PhotoBoard e={e} w={580} h={690} />
      <div className="about"><h2 className="title">{spec.heading}</h2><Line className="name" value={e.title} save={(title) => save({ title })} label={spec.name} auto={!e.title} style={{ fontSize: Math.max(21, Math.min(38, 1010 / Math.max(1, e.title.length))), height: 54 }} />
        <div className="facts">{spec.fields.map(([k, l]) => <label key={k}><span className="type">{l}</span><Line value={e.details[k] ?? ''} save={(v) => save({ details: { [k]: v } })} label=" " max={200} /></label>)}</div>
        <Piles e={e} />
        {spec.step && e.status === 'now' && <label className="step"><span className="type">next small step</span><Line value={e.next} save={(next) => save({ next })} label="one small thing" /></label>}
        <div className="verdict"><Rate value={e.rating} shape={spec.rate} set={(rating) => save({ rating })} />{e.status === 'done' && <label className="type">{spec.when} <input type="date" value={e.day} onChange={(ev) => save({ day: ev.target.value })} /></label>}</div>
        <Review e={e} lines={spec.step && e.status === 'now' ? 3 : 4} /></div>
      <Brave e={e} />
      <div className="foot hand"><button onClick={close}>close the page</button><button onClick={() => { if (!sure) return setSure(true); play('tear'); void act({ t: 'deleteEntry', id: e.id }); close() }}>{sure ? 'yes, throw it away for good' : 'throw this page away'}</button></div>
    </div></div>
}
