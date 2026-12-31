import { useState, type ReactNode } from 'react'
import type { Entry, Goal, Kind } from '../../shared/types'
import { BraveStamp, PassportStamp, shapes, TrailStamp } from './art'
import { Brave, Line, Piles, Rate, Review, specs, useEntry } from './EntryPage'
import { Front, PhotoBoard } from './pictures'
import { play } from './sound'
import { Arrow, niceDay, of, paper, target, useDesk } from './ui'

export const Head = ({ children, color = '#22382C', sub }: { children: string; color?: string; sub: string }) => <><h1 className="title cardhead"><svg viewBox="0 0 500 90" aria-label={children}><g filter="url(#stamp)" fill={color}><text x="2" y="74" fontSize="84" letterSpacing="2">{children}</text></g></svg></h1><p className="hand sub">{sub}</p></>
const byDay = (a: Entry, b: Entry) => a.day.localeCompare(b.day)
// A few at a time, with an arrow to the rest.
export function usePart<X>(list: X[], n: number): [X[], ReactNode] {
  const [k, set] = useState(0), parts = Math.max(1, Math.ceil(list.length / n)), i = Math.min(k, parts - 1)
  return [list.slice(i * n, i * n + n), parts > 1 && <button className="hand partnav" onClick={() => { play('paper'); set((i + 1) % parts) }}>{i + 1 < parts ? 'more' : 'back to the first'}<Arrow /></button>]
}
function Someday({ kind, top, n = 8, title = 'someday' }: { kind: Kind; top: number; n?: number; title?: string }) {
  const { snap, open, create } = useDesk(), [part, nav] = usePart(of(snap, kind, 'someday'), n)
  return <div className="someday hand" style={{ top }}><b className="type">{title}</b><ul>{part.map((e) => <li key={e.id}><button onClick={() => open(e.id)}>{e.title || 'something without a name'}</button></li>)}<li><button className="plus" onClick={() => create(kind, 'someday')}>+ write one down</button></li></ul>{nav}</div>
}
function NowCard({ e, sheet = 'cream' }: { e: Entry; sheet?: string }) {
  const { open } = useDesk(), save = useEntry(e), spec = specs[e.kind as Exclude<Kind, 'home'>], line = e.details[spec.fields[0][0]]
  return <div className="slip nowcard" style={{ ...paper(sheet), rotate: `${e.tilt * 0.7}deg` }}><Front e={e} w={148} />
    <div><button className="nowtitle hand" onClick={() => open(e.id)} style={{ fontSize: Math.min(33, 620 / Math.max(1, e.title.length) + 8) }}>{e.title || 'no name yet'}</button><p className="hand">{line || '\u00a0'}</p>
      {e.status === 'done' ? <Rate value={e.rating} shape={spec.rate} size={34} /> : spec.step ? <label><span className="type">next small step</span><Line value={e.next} save={(next) => save({ next })} label="one small thing" max={120} /></label> : <label><span className="type">page</span><Line value={e.details.page ?? ''} save={(page) => save({ details: { page } })} label="how far" max={60} /></label>}
      <button className="hand more2" onClick={() => open(e.id)}>open the page</button></div>
    {e.status === 'done' && <svg className="works" viewBox="-92 -36 184 72" aria-hidden><g filter="url(#stamp)" fill="none" stroke="#22382C"><path d="M-86-28L86-30L88 28L-84 30Z" strokeWidth="5" /><text className="title" textAnchor="middle" y="16" fontSize="44" letterSpacing="3" fill="#22382C" stroke="none">{spec.done.toUpperCase()}</text></g></svg>}</div>
}
const AddNow = ({ kind, text }: { kind: Kind; text: string }) => { const { create } = useDesk(); return <button className="addnow hand" onClick={() => create(kind, 'now')}>{text}</button> }

/* ---------- books ---------- */
const spineInk: [string, string][] = [['#5C1F2C', '#E9D2A4'], ['#25314D', '#E5C36F'], ['#6C6B3B', '#F3E5C6'], ['#AD5033', '#2A150E'], ['#22382C', '#D9C08C'], ['#C9A45A', '#3A1C16'], ['#7A4A30', '#F0DDB4']]
// Breaks a title over up to three lines so it stays readable on a spine.
function spineLines(title: string, most: number): string[] {
  const words = title.split(/\s+/), goal = Math.max(9, Math.ceil(title.length / most) + 2), out = ['']
  for (const w of words) { const last = out[out.length - 1]; if (last && last.length + w.length + 1 > goal && out.length < most) out.push(w); else out[out.length - 1] = (last + ' ' + w).trim() }
  return out
}
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
export function BooksLeft() {
  const { snap } = useDesk(), now = of(snap, 'book', 'now'), [part, nav] = usePart(now, 2)
  return <div className="page left" style={paper('pageL')}><Head color="#5C1F2C" sub="what I’m reading">BOOKS</Head>
    <div className="nowlist">{part.map((e) => <NowCard key={e.id} e={e} />)}{part.length < 2 && <AddNow kind="book" text="+ a book I’m reading" />}{nav}</div><Someday kind="book" top={620} n={7} /></div>
}
export function BooksRight() {
  const { snap, open, create } = useDesk(), done = of(snap, 'book', 'done').sort(byDay), room = Math.max(target(snap, 'book'), done.length), per = Math.max(5, Math.ceil(room / 3)), w = 540 / per
  return <div className="page right" style={paper('pageR')}><Head color="#5C1F2C" sub="the shelf">FINISHED</Head>
    <svg className="shelf" viewBox="0 0 600 690" role="list" aria-label={`${done.length} finished books`}>{[0, 1, 2].map((s) => <g key={s} filter="url(#ink)"><path d={`M6 ${208 + s * 226}L594 ${206 + s * 226}L596 ${222 + s * 226}L8 ${224 + s * 226}Z`} fill="#6B452B" stroke="#2A150E" strokeWidth="2.4" /><path d={`M30 ${214 + s * 226}Q200 ${211 + s * 226} 330 ${215 + s * 226}T570 ${213 + s * 226}`} stroke="#2A150E" strokeWidth="1.2" fill="none" /></g>)}
      {Array.from({ length: room }, (_, i) => { const e = done[i], s = Math.floor(i / per), base = 207 + s * 226, x = 30 + (i % per) * w, g = hash(e?.id ?? 'x' + i), H = 146 + (g % 44), bw = Math.min(w - 5, 74 + (g % 20)), go = () => (e ? open(e.id) : create('book', 'done')), [c, ink] = spineInk[(g >>> 4) % spineInk.length], lean = e && (g >>> 7) % 5 === 0 ? 2.5 : 0, lines = spineLines(e?.title || '…', bw > 56 ? 3 : bw > 40 ? 2 : 1), fs = Math.min(28, (bw * 0.8) / lines.length, (H - 68) / Math.max(1, Math.max(...lines.map((l) => l.length)) * 0.41))
        return <g key={e?.id ?? i} role="listitem"><g className="spine" role="button" tabIndex={e || i === done.length ? 0 : -1} aria-label={e ? e.title || 'a book without a title' : 'An empty space: add a finished book'} onClick={go} onKeyDown={(k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); go() } }} transform={`translate(${x + (w - bw) / 2} ${base}) rotate(${lean})`}>
          {e ? <><path d={`M1 0L0 ${-H + 3}Q${bw / 2} ${-H - 4} ${bw} ${-H + 3}L${bw - 1} 0Z`} fill={c} stroke="#1c0f07" strokeWidth="1.8" /><g filter="url(#ink)" fill="none" stroke={ink}><path d={`M3 ${-H + 16}H${bw - 3}M3 ${-H + 21}H${bw - 3}M3 -14H${bw - 3}`} strokeWidth="1.8" />{bw > 40 && <path d={shapes.book} transform={`translate(${bw / 2} -29) scale(.3)`} strokeWidth="4" />}
            <text className="title" transform={`translate(${bw / 2} ${-H / 2 - 5}) rotate(-90)`} textAnchor="middle" fill={ink} stroke="none" fontSize={fs} letterSpacing=".5">{lines.map((l, k) => <tspan key={k} x="0" y={(k - (lines.length - 1) / 2) * fs * 1.02 + fs * 0.36}>{l}</tspan>)}</text></g></>
            : <path d={`M1 -2L0 ${-H + 3}Q${bw / 2} ${-H - 4} ${bw} ${-H + 3}L${bw - 1} -2Z`} fill="#0000" stroke="#2A150E" strokeOpacity=".5" strokeWidth="1.6" strokeDasharray="6 5" />}</g></g> })}</svg></div>
}

/* ---------- games ---------- */
export function GamesLeft() {
  const { snap } = useDesk(), [part, nav] = usePart(of(snap, 'game', 'now'), 2)
  return <div className="page left" style={paper('oliveL')}><Head sub="what I’m playing">GAMES</Head><div className="nowlist">{part.map((e) => <NowCard key={e.id} e={e} sheet="label" />)}{part.length < 2 && <AddNow kind="game" text="+ a game I’m playing" />}{nav}</div><Someday kind="game" top={620} n={7} /></div>
}
export function GamesRight() {
  const { snap, open, create } = useDesk(), done = of(snap, 'game', 'done').sort(byDay), room: (Entry | undefined)[] = Array.from({ length: Math.max(target(snap, 'game'), done.length) }, (_, i) => done[i]), [part, nav] = usePart(room, 6)
  return <div className="page right" style={paper('oliveR')}><Head sub="the game library">FINISHED</Head><div className="gamegrid">{part.map((e, i) => e ? <div key={e.id} className="slip gamecard" style={{ ...paper('cream'), rotate: `${e.tilt * 1.4}deg` }}><Front e={e} w={116} /><button onClick={() => open(e.id)}><b className="hand" style={{ fontSize: Math.min(26, 250 / Math.max(1, e.title.length) + 9) }}>{e.title || 'no name yet'}</b><span className="type">{e.day && niceDay(e.day)}</span></button><Rate value={e.rating} shape="controller" size={27} /></div>
    : <button key={'x' + i} className="gamespace" style={{ rotate: `${[1, -1.2, 0.6, -0.8, 1.3, -0.5][i]}deg` }} aria-label="An empty space: add a finished game" onClick={() => create('game', 'done')}><svg viewBox="-40 -30 80 60" width="86" aria-hidden><path d={shapes.controller} fill="none" stroke="#22382C" strokeWidth="1.800" strokeDasharray="5 4" /></svg></button>)}</div><div className="gridnav">{nav}</div></div>
}

/* ---------- projects ---------- */
function Sheets({ kind }: { kind: 'electronics' | 'code' }) {
  const { snap } = useDesk(), list = [...of(snap, kind, 'now'), ...of(snap, kind, 'done').sort(byDay).reverse()], [part, nav] = usePart(list, 2), empty = Math.max(0, Math.min(2 - part.length, Math.max(1, target(snap, kind) - list.length)))
  return <><div className="nowlist">{part.map((e) => <NowCard key={e.id} e={e} />)}{Array.from({ length: empty }, (_, i) => <AddNow key={i} kind={kind} text="+ a project sheet" />)}{nav}{part.length === 2 && <AddOne kind={kind} />}</div><Someday kind={kind} top={620} n={7} /></>
}
const AddOne = ({ kind }: { kind: Kind }) => { const { create } = useDesk(); return <button className="hand plusone" onClick={() => create(kind, 'now')}>+ another sheet</button> }
export const ProjectsLeft = () => <div className="page left" style={paper('gridL')}><Head color="#25314D" sub="wires, solder and small lights">ELECTRONICS</Head><Sheets kind="electronics" /></div>
export const ProjectsRight = () => <div className="page right" style={paper('gridR')}><Head color="#25314D" sub="things that really work">CODE</Head><Sheets kind="code" /></div>

/* ---------- passport ---------- */
export const parts = ['stamps', 'the mountains', 'brave and goals']
export const partOf = (s: Record<string, string>, page = 'passport', n = 3) => Math.max(0, Math.min(n - 1, Number(s[page + '.part']) || 0))
export function PartNav({ page = 'passport', parts: list = parts }: { page?: string; parts?: string[] }) {
  const { snap, act } = useDesk(), at = partOf(snap.settings, page, list.length)
  return <nav className="passnav hand" aria-label="More pages in this section">{list.map((p, i) => <button key={p} aria-current={i === at ? 'page' : undefined} onClick={() => { if (i !== at) { play('paper'); void act({ t: 'set', key: page + '.part', value: String(i) }) } }}>{p}</button>)}</nav>
}
function Slots({ kind, n, className }: { kind: 'place' | 'hike'; n: number; className: string }) {
  const { snap, open, create } = useDesk(), done = of(snap, kind, 'done').sort(byDay), room: (Entry | undefined)[] = Array.from({ length: Math.max(target(snap, kind), done.length) }, (_, i) => done[i]), [part, nav] = usePart(room, n)
  return <div className={className}>{part.map((e, i) => <button key={e?.id ?? i} className="slot" style={{ rotate: `${e ? e.tilt * 4 : 0}deg` }} aria-label={e ? e.title || 'no name yet' : `An empty space: add a ${kind}`} onClick={() => (e ? open(e.id) : create(kind, 'done'))}>
    {!e ? kind === 'place' ? <svg viewBox="0 0 190 130" aria-hidden><path d="M12 26Q12 8 30 8L160 8Q178 8 178 26L178 104Q178 122 160 122L30 122Q12 122 12 104Z" fill="none" stroke="#25314D" strokeOpacity=".5" strokeWidth="2" strokeDasharray="7 6" /></svg> : <svg viewBox="-80 -80 160 160" aria-hidden><circle r="73" fill="none" stroke="#7E3520" strokeOpacity=".55" strokeWidth="2" strokeDasharray="7 6" /><path d="M-30 17L-11-14L-4-4L7-23L30 17" fill="none" stroke="#7E3520" strokeOpacity=".45" strokeWidth="2" strokeDasharray="6 5" /></svg>
      : kind === 'place' ? <PassportStamp place={(e.title || '…').toUpperCase()} line={(e.details.where || 'NEW PLACE').toUpperCase().slice(0, 16)} date={e.day ? niceDay(e.day).toUpperCase() : '2027'} /> : <TrailStamp name={(e.title || '…').toUpperCase()} line={(e.details.high || e.details.far || (e.day ? niceDay(e.day) : '2027')).toUpperCase().slice(0, 16)} />}</button>)}{nav}</div>
}
export function PassportLeft() {
  const { snap } = useDesk(), at = partOf(snap.settings), m = snap.entries.find((e) => e.kind === 'mountain')
  return <div className="page left" style={paper('passL')}>{at === 0 ? <><Head color="#25314D" sub="somewhere I have never been">NEW PLACES</Head><Slots kind="place" n={4} className="places" /><Someday kind="place" top={630} n={5} title="places for someday" /></> : at === 1 && m ? <MountainPlan e={m} /> : <BravePage />}<PartNav /></div>
}
export function PassportRight() {
  const { snap } = useDesk(), at = partOf(snap.settings), m = snap.entries.find((e) => e.kind === 'mountain')
  return <div className="page right" style={paper('passR')}>{at === 0 ? <><Head color="#7E3520" sub="short ones count too">HIKES</Head><Slots kind="hike" n={6} className="hikes" /><Someday kind="hike" top={630} n={5} title="trails for someday" /></> : at === 1 && m ? <MountainMemory e={m} /> : <Goals />}</div>
}
function MountainPlan({ e }: { e: Entry }) {
  const save = useEntry(e), at = e.details.country
  return <><Head color="#22382C" sub="the plan">THE MOUNTAINS</Head><svg className="range" viewBox="0 0 610 170" aria-hidden><g filter="url(#ink)" fill="none" stroke="#22382C" strokeLinejoin="round"><path d="M4 150L70 84L96 104L168 28L204 72L226 56L290 122L352 48L384 82L440 18L506 92L532 74L606 146" strokeWidth="3.4" /><path d="M146 52L160 66L170 50L182 68L192 56M420 42L434 58L444 40L458 62L468 50M340 62L352 76L362 60M168 28L156 92M440 18L426 88M352 48L342 104" strokeWidth="1.8" /><path d="M10 160Q150 146 300 160T600 158M60 168Q200 158 420 168" strokeWidth="1.6" /></g></svg>
    <div className="luggage">{['Slovenia', 'Austria', 'France', 'Spain'].map((c, i) => <button key={c} className="slip" style={{ ...paper(c === at ? 'burg' : 'label'), color: c === at ? '#f3e5c6' : undefined, rotate: `${[-2, 1.4, -0.8, 2][i]}deg` }} aria-pressed={c === at} onClick={() => { play('paper'); save({ details: { country: c } }) }}><span className="title">{c}</span></button>)}</div>
    <div className="plan">{[['which', 'which mountains'], ['when', 'when'], ['travel', 'getting there'], ['stay', 'where to sleep'], ['pack', 'to pack']].map(([k, l]) => <label key={k}><span className="type">{l}</span><Line value={e.details[k] ?? ''} save={(v) => save({ details: { [k]: v } })} label=" " max={300} /></label>)}
      <label><span className="type">next small step</span><Line value={e.next} save={(next) => save({ next })} label="one small thing" /></label></div><div className="mountpiles"><Piles e={e} /></div></>
}
function MountainMemory({ e }: { e: Entry }) {
  const save = useEntry(e)
  return <div className="memory"><PhotoBoard e={e} w={600} h={430}>{e.status === 'done' && <div className="summit"><TrailStamp name={(e.details.which || e.details.country || 'THE MOUNTAINS').toUpperCase().slice(0, 22)} line={e.day ? niceDay(e.day).toUpperCase() : '2027'} /></div>}</PhotoBoard>
    <div className="verdict"><Rate value={e.rating} shape="mountain" set={(rating) => save({ rating })} size={42} />{e.status === 'done' && <input className="type" type="date" aria-label="the day" value={e.day} onChange={(ev) => save({ day: ev.target.value })} />}</div><Review e={e} lines={2} /><Brave e={e} /></div>
}
function BravePage() {
  const { snap, open } = useDesk(), list = snap.entries.filter((e) => e.brave), [part, nav] = usePart(list, 6)
  return <><Head color="#7E2B3A" sub="outside my comfort zone">BRAVE</Head>{list.length === 0 && <><div className="braveempty"><BraveStamp on={false} /></div><p className="hand bravenote">Every page has a brave stamp in its corner. Whatever you stamp is collected here.</p></>}
    <div className="braves">{part.map((e) => <button key={e.id} style={{ rotate: `${e.tilt * 3}deg` }} onClick={() => (e.kind === 'mountain' ? undefined : open(e.id))}><BraveStamp /><span className="hand">{e.title || 'no name yet'}</span></button>)}</div><div className="gridnav">{nav}</div></>
}
const icon: Partial<Record<Kind, keyof typeof shapes>> = { place: 'cup', hike: 'mountain', mountain: 'mountain', book: 'book', game: 'controller', electronics: 'bolt', code: 'bolt', date: 'heart' }
function Goals() {
  const { snap, act } = useDesk()
  return <><Head color="#25314D" sub="click a line to change it">GOALS FOR 2027</Head><ul className="goals">{snap.goals.map((g) => <GoalRow key={g.id} g={g} />)}<li><button className="hand plus" onClick={() => void act({ t: 'saveGoal', id: null, text: 'a new goal', target: 1 })}>+ another goal</button></li></ul></>
}
function GoalRow({ g }: { g: Goal }) {
  const { snap, act } = useDesk(), [n, setN] = useState(g.target?.toString() ?? ''), have = g.kind ? of(snap, g.kind, 'done').length : g.stamps, d = shapes[icon[g.kind ?? 'home'] ?? 'star'], room = Math.max(have, g.target ?? have + 1), size = Math.min(26, 500 / room)
  const [text, setText] = useState(g.text), save = (t: string, k: string) => void act({ t: 'saveGoal', id: g.id, text: t, target: k.trim() && Number(k) > 0 ? Number(k) : null })
  return <li><div><input className="write hand num" inputMode="numeric" value={n} maxLength={2} placeholder="·" aria-label="How many" onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); setN(v); save(text, v) }} /><input className="write hand" value={text} maxLength={60} aria-label="Goal" spellCheck={false} onChange={(e) => { setText(e.target.value); if (e.target.value.trim()) save(e.target.value, n) }} onBlur={() => { if (!text.trim()) setText(g.text) }} />
    {!g.kind && <><button className="hand" onClick={() => { play('stamp'); void act({ t: 'stampGoal', id: g.id, by: 1 }) }}>stamp</button>{g.stamps > 0 && <button className="hand" onClick={() => void act({ t: 'stampGoal', id: g.id, by: -1 })}>undo</button>}<button className="x" aria-label={`Remove the goal ${g.text}`} onClick={() => void act({ t: 'deleteGoal', id: g.id })}><svg viewBox="0 0 20 20" aria-hidden><path d="M4 5L16 16M15 4L5 16" /></svg></button></>}</div>
    <span className="marks" aria-hidden>{Array.from({ length: room }, (_, i) => <svg key={i} viewBox="-34 -34 68 68" width={size} height={size} style={{ transform: `rotate(${((i * 37) % 17) - 8}deg)` }}><path d={d} fill={i < have ? '#8E3A22' : 'none'} stroke={i < have ? '#8E3A22' : '#2b1d15'} strokeOpacity={i < have ? 1 : 0.4} strokeWidth="2.600" /></svg>)}</span></li>
}
