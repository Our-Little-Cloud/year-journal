// Us two: the date jar, twelve tickets and the bucket list.
import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { costs, isoDay, lengths, seasons, spots, type Entry, type Idea, type IdeaFields, type Season } from '../../shared/types'
import { At, shapes, Tape } from './art'
import { Head, PartNav, partOf, usePart } from './Collections'
import { useEntry } from './EntryPage'
import { front, Picture } from './pictures'
import { play } from './sound'
import { monthOf, months, niceDay, of, paper, T, useDesk, YEAR } from './ui'

const parts = ['the jar', 'bucket list', 'every slip in the jar'], per = 8
export const seasonNow = (): Season => seasons[Math.floor(((new Date().getMonth() + 10) % 12) / 3)]
const tags = (i: Idea) => [i.seasons ? i.seasons.split(',').join(', ') : 'any season', i.cost, i.length, i.spot === 'either' ? 'in or out' : i.spot].join(' · ')
const Check = () => <p className="type checkfirst">check opening times and prices first</p>
// A star for the owner, a heart for the other one, both for an idea we had together.
export const Giver = ({ who, size = 26 }: { who: Idea['giver']; size?: number }) => who ? <span className="giver" role="img" aria-label={{ me: 'my idea', him: 'his idea', both: 'our idea' }[who]}>{(who === 'both' ? ['me', 'him'] : [who]).map((w) => <svg key={w} viewBox="-32 -32 64 64" width={size} height={size} aria-hidden><path d={w === 'me' ? shapes.star : shapes.heart} fill={w === 'me' ? '#25314D' : '#8E3A22'} filter="url(#ink)" /></svg>)}</span> : null

/* ---------- the jar ---------- */
type Filter = { season: Season | 'any'; cost: string; length: string; spot: string }
const fits = (i: Idea, f: Filter) => !i.entry && (f.season === 'any' || !i.seasons || i.seasons.split(',').includes(f.season)) && (f.cost === 'any' || i.cost === f.cost) && (f.length === 'any' || i.length === f.length) && (f.spot === 'any' || i.spot === 'either' || i.spot === f.spot)
const fold = ['#E8DBBD', '#D9A98A', '#E5C36F', '#B9CBAA', '#C9BFA6', '#A9B4BE']
function JarArt({ n }: { n: number }) {
  return <svg viewBox="0 0 300 390" aria-hidden><path d="M58 78Q22 98 22 140V338Q22 376 62 377H238Q278 376 278 338V140Q278 98 242 78Z" fill="#F3E5C6" fillOpacity=".34" />
    {Array.from({ length: Math.min(n, 30) }, (_, i) => { const row = Math.floor(i / 5), x = 60 + (i % 5) * 45 + (row % 2) * 9 + ((i * 7) % 9), y = 350 - row * 36 - ((i * 5) % 11), r = ((i * 53) % 70) - 35; return <g key={i} transform={`translate(${x} ${y}) rotate(${r})`} stroke="#2A150E" strokeWidth="1.5" strokeLinejoin="round"><path d="M-25-13L24-15L26 12L-24 14Z" fill={fold[(i * 5) % 6]} /><path d="M1-14Q4 0 0 13M-19-6L-6-7M-18 1L-7 0M8-7L19-8" fill="none" strokeOpacity=".7" /></g> })}
    <g filter="url(#ink)" fill="none" stroke="#2A150E" strokeLinecap="round"><path d="M58 78Q22 98 22 140V338Q22 376 62 377H238Q278 376 278 338V140Q278 98 242 78" strokeWidth="4.5" /><path d="M56 62Q150 74 244 62M58 78Q150 90 242 78" strokeWidth="3" /><path d="M40 150V300M50 128Q42 134 40 142M262 330Q260 350 246 358" strokeWidth="2.4" strokeOpacity=".6" /><path d="M64 18Q150 6 236 18L242 60Q150 72 58 60Z" fill="#A9794A" strokeWidth="3.6" /><path d="M66 26Q150 14 234 26M92 38l5 4M140 34l6 2M190 42l5-3M212 34l4 4M116 50l6 1M168 52l5-2" strokeWidth="1.8" /></g>
    <g transform="rotate(-3 150 190)"><path d="M84 158L216 155L219 222L82 225Z" fill="#E9DDC4" stroke="#2A150E" strokeWidth="1.6" /><g filter="url(#stamp)" fill="#7E3520" textAnchor="middle"><text className="title" x="150" y="204" fontSize="44" letterSpacing="4">DATES</text></g></g></svg>
}
function Drawn({ pool }: { pool: Idea[] }) {
  const { act, show, tell } = useDesk(), other = (not?: Idea) => { const l = pool.length > 1 ? pool.filter((i) => i !== not) : pool; return l[Math.floor(Math.random() * l.length)] }
  const [i, setI] = useState(() => other()), [n, setN] = useState(0), shut = () => { play('paper'); show(undefined) }
  return <div className="lift" role="dialog" aria-label="A slip from the date jar"><div className="dim" onClick={shut} />
    <div className="drawn" key={n}><div className="slip unfolded" style={{ ...paper('strip'), rotate: `${i.tilt}deg` }}><svg className="creases" viewBox="0 0 760 330" preserveAspectRatio="none" aria-hidden><path d="M0 110H760M0 220H760M380 0V330" stroke="#2b1d15" strokeOpacity=".2" strokeWidth="2" fill="none" /></svg>
      <p className="hand" aria-live="polite">{i.text}</p><p className="type">{tags(i)} <Giver who={i.giver} /></p><Check /></div></div>
    <div className="slip actions hand drawnacts" style={paper('label')}><button autoFocus className="yes" onClick={async () => { play('stamp'); if (await act({ t: 'takeIdea', id: i.id, entry: crypto.randomUUID(), status: 'now', day: '' })) show(undefined) }}>yes, let’s do it</button>
      <button onClick={() => { play('paper'); if (pool.length < 2) return tell(<span className="hand">This is the only slip that fits right now.</span>); setI(other(i)); setN(n + 1) }}>draw again</button><button onClick={shut}>put it back</button></div></div>
}
function Choice<X extends string>({ label, value, list, set }: { label: string; value: X; list: readonly X[]; set: (v: X) => void }) {
  return <div className="choice" role="group" aria-label={label}><b className="type">{label}</b><span className="hand">{list.map((v) => <button key={v} aria-pressed={v === value} onClick={() => set(v)}>{v}</button>)}</span></div>
}
function Jar() {
  const { snap, show, tell } = useDesk(), [f, setF] = useState<Filter>(() => ({ season: seasonNow(), cost: 'any', length: 'any', spot: 'any' })), all = snap.ideas.filter((i) => i.list === 'jar' && !i.entry), pool = all.filter((i) => fits(i, f))
  const draw = () => { play('paper'); if (pool.length) show(<Drawn pool={pool} />); else tell(<span className="hand">{all.length ? 'No slip in the jar fits all of that. Try “any” for one of them.' : 'The jar is empty. You can write new slips under “every slip in the jar”.'}</span>) }
  return <><Head color="#7E3520" sub="click the jar for a small idea">DATE JAR</Head><button className="jar" aria-label="Draw a slip from the jar" onClick={draw}><JarArt n={pool.length} /></button>
    <div className="choices"><Choice label="season" value={f.season} list={[...seasons, 'any'] as const} set={(season) => setF({ ...f, season })} /><Choice label="cost" value={f.cost} list={[...costs, 'any']} set={(cost) => setF({ ...f, cost })} /><Choice label="how long" value={f.length} list={[...lengths, 'any']} set={(length) => setF({ ...f, length })} /><Choice label="where" value={f.spot} list={['inside', 'outside', 'any']} set={(spot) => setF({ ...f, spot })} /></div><Plans /></>
}
function Plans() {
  const { snap } = useDesk(), [part, nav] = usePart(of(snap, 'date', 'now'), 1)
  return <div className="plans">{part.length ? part.map((e) => <PlanSlip key={e.id} e={e} />) : <p className="hand noplan">When you say yes to a slip, it is pinned here until you do it.</p>}{nav}</div>
}
function PlanSlip({ e }: { e: Entry }) {
  const { snap, act, open } = useDesk(), save = useEntry(e), idea = snap.ideas.find((i) => i.entry === e.id)
  return <div className="slip planslip" style={{ ...paper('strip'), rotate: `${e.tilt * 0.6}deg` }}><Tape x={230} y={-17} w={100} r={-2} color="#6C6B3B" pattern="check" /><b className="type">{e.day ? `planned for ${niceDay(e.day, true)}` : 'we said yes to'}</b><button className="hand planname" style={{ fontSize: Math.min(29, 1000 / Math.max(1, e.title.length)) }} onClick={() => open(e.id)}>{e.title || 'a plan without a name'}</button>
    <span className="hand"><button className="yes" onClick={() => { play('stamp'); save({ status: 'done', day: e.day && e.day <= isoDay() ? e.day : isoDay() }); open(e.id) }}>we did it</button>{idea && <button onClick={() => { play('paper'); void act({ t: 'returnIdea', id: idea.id }) }}>back in the jar</button>}</span></div>
}

/* ---------- twelve tickets ---------- */
const inks = ['#B65C3C', '#C9A45A', '#93925F', '#8FA3AE', '#C98F72', '#A8BF9E'], stub = 'M3 3H72A8 8 0 0 0 88 3H292V93H88A8 8 0 0 0 72 93H3V83L8 78L3 73L8 68L3 63L8 58L3 53L8 48L3 43L8 38L3 33L8 28L3 23L8 18L3 13Z'
export function TicketArt({ month, color }: { month: string; color?: string }) {
  return <svg viewBox="0 0 295 96" aria-hidden><path d={stub} fill={color ?? 'none'} stroke="#2A150E" strokeOpacity={color ? 0.35 : 0.6} strokeWidth="1.7" strokeDasharray={color ? undefined : '6 5'} />{color && <image href={T('grain')} width="295" height="96" preserveAspectRatio="xMidYMid slice" clipPath="inset(4px 4px 4px 9px)" />}
    <g filter="url(#ink)" fill="#2A150E" fillOpacity={color ? 1 : 0.72}><path d="M80 14V84" stroke="#2A150E" strokeWidth="1.8" strokeDasharray="4 5" /><text className="title" transform="translate(54 48) rotate(-90)" textAnchor="middle" fontSize="35" letterSpacing="2">{month.slice(0, 3).toUpperCase()}</text></g></svg>
}
export const together = (snap: { entries: Entry[]; ideas: Idea[] }) => { const linked = new Set(snap.ideas.map((i) => i.entry)); return snap.entries.filter((e) => e.kind === 'date' || linked.has(e.id)) }
function Tickets() {
  const { snap, open, create, tell } = useDesk(), all = together(snap), today = isoDay()
  const go = (e: Entry) => { tell(undefined); open(e.id) }
  return <><Head color="#7E3520" sub="something new together, any month it suits us">TICKETS</Head><div className="tickets">{months.map((m, i) => {
    const here = all.filter((e) => e.day && monthOf(e.day) === i), done = here.filter((e) => e.status === 'done').sort((a, b) => a.day.localeCompare(b.day)), e = done.at(-1), plan = e ? undefined : here[0], p = e && front(e), first = `${YEAR}-${String(i + 1).padStart(2, '0')}-01`
    const click = () => { if (done.length > 1) return tell(<><b className="title">{m.toUpperCase()}</b>{done.slice(-5).map((d) => <span className="hand" key={d.id}><button className="under" onClick={() => go(d)}>{d.title || 'no name yet'}</button></span>)}</>); if (e ?? plan) return open((e ?? plan)!.id); if (monthOf(today) === i) create('date', 'done'); else create('date', first > today ? 'now' : 'done', first) }
    return <button key={m} className={`ticketspace ${done.length > 1 ? 'several' : ''}`} style={{ rotate: `${e ? e.tilt : [0.4, -0.5, 0.2, -0.3][i % 4]}deg` }} aria-label={e ? `${m}: ${e.title}` : plan ? `${m}, planned: ${plan.title}` : `${m}: write down something we did or plan`} onClick={click}><TicketArt month={m} color={e && inks[i % 6]} />
      {(e ?? plan) && <span className={`hand ${plan ? 'pencil' : ''}`} style={{ right: p ? 88 : 14, fontSize: ((e ?? plan)!.title.length > (p ? 26 : 44) ? 18 : 21) }}>{(e ?? plan)!.title || 'no name yet'}</span>}{p && <i className="tinyphoto"><Picture p={p} alt="" /></i>}</button> })}</div></>
}

/* ---------- lists of ideas ---------- */
const blank: IdeaFields = { text: '', seasons: '', cost: 'cheap', length: 'half day', spot: 'either', giver: 'me' }
function IdeaForm({ idea, list }: { idea?: Idea; list: Idea['list'] }) {
  const { act, show } = useDesk(), [f, setF] = useState<IdeaFields>(idea ?? blank), [sure, setSure] = useState(false), when = f.seasons ? f.seasons.split(',') : [...seasons], shut = () => show(undefined)
  const flip = (s: string) => { const l = when.length === 4 ? [s] : when.includes(s) ? when.filter((x) => x !== s) : [...when, s]; setF({ ...f, seasons: l.length === 4 ? '' : l.join(',') }) }
  return <div className="lift" role="dialog" aria-label={idea ? 'Change this idea' : 'A new idea'}><div className="dim" onClick={shut} /><form className="slip ideaform" style={paper('rose')} onSubmit={(e) => { e.preventDefault(); if (!f.text.trim()) return; play('paper'); void act({ t: 'saveIdea', id: idea?.id ?? null, list, fields: { text: f.text, seasons: f.seasons, cost: f.cost, length: f.length, spot: f.spot, giver: f.giver } }); shut() }}>
    <h2 className="title">{list === 'jar' ? 'A SLIP FOR THE JAR' : 'FOR THE BUCKET LIST'}</h2><input className="write hand" autoFocus value={f.text} maxLength={120} placeholder="something we could do" aria-label="The idea" spellCheck={false} onChange={(e) => setF({ ...f, text: e.target.value })} />
    <div className="choice" role="group" aria-label="season"><b className="type">season</b><span className="hand"><button type="button" aria-pressed={!f.seasons} onClick={() => setF({ ...f, seasons: '' })}>any</button>{seasons.map((s) => <button type="button" key={s} aria-pressed={!!f.seasons && when.includes(s)} onClick={() => flip(s)}>{s}</button>)}</span></div>
    {([['cost', 'cost', costs], ['length', 'how long', lengths], ['spot', 'where', spots]] as const).map(([k, l, list]) => <div className="choice" key={k} role="group" aria-label={l}><b className="type">{l}</b><span className="hand">{list.map((v) => <button type="button" key={v} aria-pressed={f[k] === v} onClick={() => setF({ ...f, [k]: v })}>{v}</button>)}</span></div>)}
    <div className="choice" role="group" aria-label="whose idea"><b className="type">whose idea</b><span className="hand">{([['me', 'mine'], ['him', 'his'], ['both', 'ours'], ['', 'no mark']] as const).map(([v, l]) => <button type="button" key={l} aria-pressed={f.giver === v} onClick={() => setF({ ...f, giver: v })}><Giver who={v} size={22} /> {l}</button>)}</span></div>
    <div className="foot hand"><button>keep it</button><button type="button" onClick={shut}>never mind</button>{idea && <button type="button" onClick={() => { if (!sure) return setSure(true); play('tear'); void act({ t: 'deleteIdea', id: idea.id }); shut() }}>{sure ? 'yes, throw it away' : 'throw it away'}</button>}</div></form></div>
}
function Ideas({ list, side }: { list: Idea['list']; side: 0 | 1 }) {
  const { snap, act, show, open, go, tell } = useDesk(), all = snap.ideas.filter((i) => i.list === list), key = 'us.' + list, turns = Math.max(1, Math.ceil(all.length / (per * 2))), k = Math.min(turns - 1, Number(snap.settings[key]) || 0), from = (k * 2 + side) * per, part = all.slice(from, from + per), [drag, setDrag] = useState<{ id: string; dx: number; dy: number }>(), held = useRef<{ id: string; x: number; y: number; k: number; moved: boolean }>(undefined)
  const move = (id: string, to: number) => { play('paper'); void act({ t: 'moveIdea', id, to }) }, add = () => { play('paper'); show(<IdeaForm list={list} />) }
  // Pick up a line and put it down on another one, also across the two pages.
  const down = (ev: PointerEvent<HTMLLIElement>, id: string) => { if (ev.button === 0 && !(ev.target as Element).closest('.tickbox, .side')) held.current = { id, x: ev.clientX, y: ev.clientY, k: ev.currentTarget.getBoundingClientRect().width / ev.currentTarget.offsetWidth, moved: false } }
  const drift = (ev: PointerEvent<HTMLLIElement>) => { const h = held.current; if (!h) return; const dx = ev.clientX - h.x, dy = ev.clientY - h.y; if (!h.moved && Math.hypot(dx, dy) < 8) return; if (!h.moved) { h.moved = true; ev.currentTarget.setPointerCapture(ev.pointerId) } setDrag({ id: h.id, dx: dx / h.k, dy: dy / h.k }) }
  const drop = (ev: PointerEvent<HTMLLIElement>) => { const h = held.current; if (!h?.moved) { held.current = undefined; return } setTimeout(() => { held.current = undefined }); setDrag(undefined); const to = ev.type === 'pointerup' && document.elementsFromPoint(ev.clientX, ev.clientY).map((q) => q.closest<HTMLElement>('li[data-at]')).find((q) => q && q.dataset.id !== h.id); if (to) move(h.id, Number(to.dataset.at)) }
  async function tick(i: Idea) {
    if (i.entry === 'mountains') { await act({ t: 'set', key: 'passport.part', value: '1' }); return go('passport') }
    if (i.entry) return open(i.entry)
    const entry = crypto.randomUUID(); play('stamp'); if (await act({ t: 'takeIdea', id: i.id, entry, status: 'done', day: isoDay() })) open(entry)
  }
  return <><ul className="ideas2">{part.map((i, n) => { const e = snap.entries.find((q) => q.id === i.entry), done = e?.status === 'done', at = from + n
    return <li key={i.id} className={done ? 'done' : ''} data-at={at} data-id={i.id} style={drag?.id === i.id ? { translate: `${drag.dx}px ${drag.dy}px`, zIndex: 5, position: 'relative' } : undefined} onPointerDown={(ev) => down(ev, i.id)} onPointerMove={drift} onPointerUp={drop} onPointerCancel={drop} onClickCapture={(ev) => { if (held.current?.moved) { ev.preventDefault(); ev.stopPropagation() } }}>
      {list === 'bucket' ? <button className="tickbox" aria-label={done ? `Open the page about ${i.text}` : i.entry === 'mountains' ? 'Open the mountains page in the passport' : `We did it: ${i.text}`} onClick={() => void tick(i)}><svg viewBox="0 0 40 40" aria-hidden><path d="M6 7L34 5L35 34L5 35Z" />{done && <path d="M10 20L18 29L38 2" strokeWidth="4.5" stroke="#8E3A22" />}</svg></button> : <svg className="slipicon" viewBox="-30 -20 60 40" aria-hidden><path d="M-25-13L24-15L26 12L-24 14Z" fill={e ? 'none' : fold[at % 6]} strokeDasharray={e ? '5 4' : undefined} />{!e && <path d="M1-14Q4 0 0 13" fill="none" />}</svg>}
      <button className="ideatext" onClick={() => { play('paper'); show(<IdeaForm idea={i} list={list} />) }} aria-label={`Change: ${i.text}`}><span className="hand" style={{ fontSize: i.text.length > 74 ? 20 : i.text.length > 38 ? 21 : 25 }}>{i.text}</span><small className="type">{tags(i)}</small></button><Giver who={i.giver} size={22} />
      <span className="side hand">{e ? <button className="under" onClick={() => (i.entry === 'mountains' ? void tick(i) : open(e.id))}>{i.entry === 'mountains' ? 'passport' : done ? 'our page' : 'planned'}</button> : null}{list === 'jar' && done && <button className="under" onClick={() => { play('paper'); void act({ t: 'returnIdea', id: i.id }); tell(<span className="hand">The slip is back in the jar. The page about last time stays.</span>) }}>again</button>}
        {!(list === 'jar' && done) && <span className="updown"><button disabled={at === 0} aria-label={`Move up: ${i.text}`} onClick={() => move(i.id, at - 1)}><svg viewBox="0 0 24 16" aria-hidden><path d="M3 13L12 4L21 13" /></svg></button><button disabled={at === all.length - 1} aria-label={`Move down: ${i.text}`} onClick={() => move(i.id, at + 1)}><svg viewBox="0 0 24 16" aria-hidden><path d="M3 4L12 13L21 4" /></svg></button></span>}</span></li> })}
    </ul>{side === 1 && <button className="hand plus addidea" onClick={add}>+ {list === 'jar' ? 'a new slip' : 'another idea'}</button>}
    {side === 1 && turns > 1 && <button className="hand turnlist" onClick={() => { play('paper'); void act({ t: 'set', key, value: String((k + 1) % turns) }) }}>{k + 1 < turns ? 'turn over for more' : 'back to the first'}</button>}</>
}
const Page = ({ side, children }: { side: 'left' | 'right'; children: ReactNode }) => <div className={`page ${side}`} style={paper(side === 'left' ? 'roseL' : 'roseR')}>{children}</div>
export function UsLeft() {
  const { snap } = useDesk(), at = partOf(snap.settings, 'us')
  return <Page side="left">{at === 0 ? <Jar /> : <><Head color="#7E3520" sub={at === 1 ? 'tick one off and it gets its own page' : 'click a slip to change it'}>{at === 1 ? 'BUCKET LIST' : 'THE SLIPS'}</Head><Ideas list={at === 1 ? 'bucket' : 'jar'} side={0} /></>}<PartNav page="us" parts={parts} /></Page>
}
export function UsRight() {
  const { snap } = useDesk(), at = partOf(snap.settings, 'us')
  return <Page side="right">{at === 0 ? <Tickets /> : <><At x={44} y={42} w={392} h={78} r={-1} className="slip receipt" style={paper('strip')}><Check /></At><Ideas list={at === 1 ? 'bucket' : 'jar'} side={1} /></>}</Page>
}
