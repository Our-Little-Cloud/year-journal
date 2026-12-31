// Twelve spreads that collect what happened. Everything can be moved, taken off and added to.
import { useMemo, useState, type ReactNode } from 'react'
import { isoDay, type Entry, type PunchCard, type Snapshot } from '../../shared/types'
import { BraveStamp, PassportStamp, shapes, Sprig, Tape, TrailStamp, type Shape } from './art'
import { Board, type Auto } from './Board'
import { Card } from './Card'
import { Rate, specs } from './EntryPage'
import { front, Picture } from './pictures'
import { play } from './sound'
import { Sticker } from './stickers'
import { TicketArt, together } from './UsTwo'
import { miesiace, monthOf, months, niceDay, paper, useDesk, Write, YEAR } from './ui'

export const MONTH: [number, number] = [1379, 776]
const spots = { // where things go on a fresh page: x, y, width, tilt
  photo: [[50, 146, 226, -3.5], [752, 34, 216, 3], [330, 262, 196, 4], [1000, 74, 206, -2.5], [470, 60, 176, 2.5], [1160, 300, 176, 4]],
  ticket: [[1050, 470, 290, 2.5], [740, 664, 262, -2], [356, 470, 280, -3]], card: [[748, 326, 270, -2.5], [1066, 306, 262, 2], [356, 420, 250, 3]],
  slip: [[352, 142, 176, -3], [1186, 36, 168, 5], [60, 430, 168, 3], [480, 330, 168, 4], [752, 520, 168, -4], [900, 540, 160, 3], [250, 452, 160, -5], [1200, 480, 156, 6]]
}
const warm = ['#C9A45A', '#B65C3C', '#8FA3AE', '#93925F', '#C98F72']
const Paper = ({ tex = 'cream', className = '', children }: { tex?: string; className?: string; children: ReactNode }) => <div className={`slip fullbit ${className}`} style={paper(tex)}>{children}</div>
const Fallen = ({ cards, m }: { cards: PunchCard[]; m: number }) => { // the little pieces that fell out of the cards
  const bits = cards.flatMap((c) => c.punches.filter((p) => monthOf(p.day) === m).map((p) => ({ id: p.id, shape: (c.shape in shapes ? c.shape : 'cup') as Shape, stock: c.stock, r: p.r }))), s = Math.min(42, Math.sqrt((236 * 84) / bits.length))
  return <Paper tex="graph"><span className="type tinyhead">out of my punch cards</span><div className="fallen">{bits.map((b) => <svg key={b.id} viewBox="-34 -34 68 68" width={s} height={s} style={{ rotate: `${b.r * 2}deg` }} aria-hidden><path d={shapes[b.shape]} transform="translate(1.500 2.500)" fill="#1c0f07" opacity=".35" /><path d={shapes[b.shape]} fill={b.stock} stroke="#3a2412" strokeOpacity=".6" strokeWidth="1.600" /></svg>)}</div></Paper>
}
const Finished = ({ e }: { e: Entry }) => { const spec = specs[e.kind as Exclude<Entry['kind'], 'home'>]; return <Paper tex="label" className="finishedslip"><span className="type tinyhead">{spec.heading.toLowerCase()} · {spec.done}</span><b className="hand" style={{ fontSize: Math.max(17, Math.min(25, 420 / Math.max(1, e.title.length))) }}>{e.title || 'no name yet'}</b><Rate value={e.rating} shape={spec.rate} size={22} /></Paper> }

export function collect(snap: Snapshot, m: number, open?: (id: string) => void, live = false): Auto[] {
  const out: Auto[] = [], used = { photo: 0, ticket: 0, card: 0, slip: 0 }, happened = snap.entries.filter((e) => e.kind !== 'home' && e.status === 'done' && e.day && monthOf(e.day) === m).sort((a, b) => a.day.localeCompare(b.day)), ours = new Set(together(snap).map((e) => e.id))
  // When every place is taken, the next round lies a little lower and to the side, like a real pile.
  const put = (kind: keyof typeof spots, high: number, a: Omit<Auto, 'x' | 'y' | 'w' | 'h' | 'r'>, natural?: number) => { const l = spots[kind], n = used[kind]++, [x, y, w, r] = l[n % l.length], round = Math.floor(n / l.length), W = natural ?? w; out.push({ ...a, x: x + round * 26, y: y + round * 22, w: W, h: W * high, r: r + round * 2 }) }
  const pic = (e: Entry, id: string) => { const p = e.photos.find((q) => q.id === id)!; put('photo', 1.2, { key: `photo:${p.id}`, name: `Picture: ${p.caption || e.title}`, open: open && (() => open(e.id)), node: <div className="polaroid fullbit autophoto" style={paper('polaroid')}><Picture p={p} alt={p.caption} /><span className="hand">{(p.caption || e.title).slice(0, 30)}</span></div> }) }
  for (const e of happened) { const p = front(e); if (p) pic(e, p.id) }
  for (const e of happened) for (const p of e.photos) if (p !== front(e) && used.photo < 6) pic(e, p.id)
  if (!used.photo && live && !snap.bits.some((b) => b.board === `month-${m}` && b.type === 'photo')) put('photo', 1.2, { key: 'blank', name: 'An empty picture: click to choose one', blank: true, node: <div className="polaroid fullbit autophoto" style={paper('polaroid')}><div className="film" style={paper('grain')}><span className="hand">click to choose<br />a picture</span></div></div> })
  for (const c of snap.cards) if (c.filled && monthOf(c.filled) === m) put('card', 330 / 560, { key: `card:${c.id}`, name: `Full card: ${c.title}`, node: <Card card={c} /> })
  happened.forEach((e, i) => {
    const o = open && e.kind !== 'mountain' ? () => open(e.id) : undefined, base = { key: `entry:${e.id}`, name: e.title || 'no name yet', open: o }
    if (e.kind === 'date' || (ours.has(e.id) && e.kind !== 'mountain')) put('ticket', 96 / 295, { ...base, node: <div className="monthticket"><TicketArt month={months[m]} color={warm[i % warm.length]} /><span className="hand" style={{ fontSize: e.title.length > 44 ? 17 : 21 }}>{e.title || 'us two'}</span></div> })
    else if (e.kind === 'place') put('slip', 0.7, { ...base, node: <Paper><div className="stamped"><PassportStamp place={(e.title || '…').toUpperCase()} line={(e.details.where || 'NEW PLACE').toUpperCase().slice(0, 16)} date={niceDay(e.day).toUpperCase()} /></div></Paper> })
    else if (e.kind === 'hike' || e.kind === 'mountain') put('slip', 1, { ...base, node: <Paper tex="mint"><div className="stamped"><TrailStamp name={((e.kind === 'mountain' && e.details.which) || e.title || '…').toUpperCase().slice(0, 24)} line={niceDay(e.day).toUpperCase()} /></div></Paper> })
    else put('slip', 0.76, { ...base, node: <Finished e={e} /> })
    if (e.brave) put('slip', 1, { key: `brave:${e.id}`, name: `Brave: ${e.title}`, open: o, node: <Paper tex="rose"><div className="stamped"><BraveStamp /></div></Paper> }, 112)
  })
  if (snap.cards.some((c) => c.punches.some((p) => monthOf(p.day) === m))) out.push({ key: 'punches', name: 'Out of my punch cards', x: 392, y: 612, w: 256, h: 140, r: -2.4, node: <Fallen cards={snap.cards} m={m} /> })
  if (snap.settings[`note.${YEAR}-${m + 1}`]?.trim()) out.push({ key: 'note', name: 'My line about this month', x: 392, y: 34, w: 270, h: 84, r: 1.6, node: <Paper tex="strip" className="monthnote"><span className="hand">{snap.settings[`note.${YEAR}-${m + 1}`]}</span></Paper> })
  const ask = (k: string, label: string, x: number, y: number, r: number, tex: string) => { const key = `month.${m}.${k}`; if (live || snap.settings[key]?.trim()) out.push({ key: k, name: label, x, y, w: 322, h: 176, r, node: <Paper tex={tex} className="monthask"><span className="type tinyhead">{label}</span><Write k={key} label="if I feel like it" lines={4} max={170} /></Paper> }) }
  ask('remember', 'something I want to remember', 46, 578, -1.4, 'cream'); ask('more', 'something I want more of next month', 1010, 584, 1.5, 'label')
  return out
}
const Days = ({ m }: { m: number }) => { const lead = (new Date(YEAR, m, 1).getDay() + 6) % 7; return <div className="cal type">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <b key={i}>{d}</b>)}{Array.from({ length: lead }, (_, i) => <i key={i} />)}{Array.from({ length: new Date(YEAR, m + 1, 0).getDate() }, (_, i) => <span key={i}>{i + 1}</span>)}</div> }
const season = ['snow', 'snow', 'leaf', 'flower', 'flower', 'sun', 'sun', 'sun', 'acorn', 'mushroom', 'umbrella', 'snow']
// What lies on the page before anything happens, so a quiet month is still a nice page.
export function MonthUnder({ m }: { m: number }) {
  const name = months[m].toUpperCase(), pair = m % 2
  return <div className="monthunder" aria-hidden><svg className="monthtitle" viewBox="0 0 420 120"><g filter="url(#stamp)" fill="#E9D2A4"><text className="title" x="2" y="98" fontSize={Math.min(118, 860 / name.length)} letterSpacing="2">{name}</text></g></svg>
    <div className="slip" style={{ ...paper('burg'), left: 742, top: 22, width: 330, height: 240, rotate: '-2deg' }} /><div className="slip" style={{ ...paper('graph'), left: 1078, top: 104, width: 256, height: 226, rotate: '4deg' }}><Days m={m} /></div><Tape x={1160} y={88} w={96} r={2} color="#A07C3A" pattern="dot" /><div className="slip" style={{ ...paper(pair ? 'mint' : 'rose'), left: 236, top: 292, width: 290, height: 210, rotate: '2.500deg' }} /><Tape x={330} y={278} w={92} r={-3} color={pair ? '#AD5033' : '#6C6B3B'} pattern={pair ? 'stripe' : 'check'} />
    <div className="slip plname" style={{ ...paper('strip'), left: 756, top: 376, width: 280, height: 104, rotate: '-2.500deg' }}><b className="hand" lang="pl">{miesiace[m]}</b></div>
    <div style={{ left: 330, top: 290, width: 92, rotate: '24deg' }}><Sprig /></div><div style={{ left: 806, top: 66, width: 150, height: 150, rotate: '-9deg' }}><Sticker name={season[m]} /></div></div>
}
export function MonthSpread() {
  const { snap, act, open, tell } = useDesk(), m = Math.max(0, Math.min(11, Number(snap.settings['months.part'] ?? monthOf(isoDay())) || 0)), [busy, setBusy] = useState(false)
  const go = (to: number) => { if (to !== m) { play('paper'); void act({ t: 'set', key: 'months.part', value: String(to) }) } }
  const autos = useMemo(() => collect(snap, m, open, true), [snap, m])
  const save = async () => { if (busy) return; setBusy(true); const r = await window.journal.saveYear(); setBusy(false); if (r) tell(<><b className="title">{r.ok ? 'THE YEAR IS SAVED' : 'THAT DID NOT WORK'}</b><span className="hand path">{r.message}</span></>) }
  return <Board key={m} board={`month-${m}`} size={MONTH} view={{ x: 0, y: 0, w: MONTH[0], h: MONTH[1] }} autos={autos} under={<MonthUnder m={m} />}
    bar={(tools, more) => <div className="boardbar monthbar">{more}{tools}</div>} more={(reset) => <div className="monthnav"><nav className="title" aria-label="Months">{months.map((n, i) => <button key={n} aria-label={n} aria-current={i === m ? 'page' : undefined} onClick={() => go(i)}>{n.slice(0, 3).toUpperCase()}</button>)}</nav>
      <div className="hand">{reset && <button onClick={reset}>lay it out again for me</button>}<button disabled={busy} onClick={() => void save()}>{busy ? 'one moment' : 'save all twelve as a PDF'}</button></div></div>} />
}
