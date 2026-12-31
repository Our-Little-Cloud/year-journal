// Twelve spreads that collect what happened. Everything can be moved, taken off and added to.
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { isoDay, type Entry, type PunchCard, type Snapshot } from '../../shared/types'
import { BraveStamp, PassportStamp, shapes, TrailStamp, type Shape } from './art'
import { Board, type Auto } from './Board'
import { Card } from './Card'
import { Rate, specs } from './EntryPage'
import { front, Picture } from './pictures'
import { play } from './sound'
import { Doodle, Scene, Seal, Washi, type Ink } from './doodles'
import { colours, layouts, themes, type Lettering } from './themes'
import { TicketArt, together } from './UsTwo'
import { miesiace, monthOf, months, niceDay, paper, T, useDesk, Write, YEAR } from './ui'

export const MONTH: [number, number] = [1379, 776]
const warm = ['#C9A45A', '#B65C3C', '#8FA3AE', '#93925F', '#C98F72']
const Paper = ({ tex = 'cream', className = '', children }: { tex?: string; className?: string; children: ReactNode }) => <div className={`slip fullbit ${className}`} style={paper(tex)}>{children}</div>
const Fallen = ({ cards, m }: { cards: PunchCard[]; m: number }) => { // the little pieces that fell out of the cards
  const bits = cards.flatMap((c) => c.punches.filter((p) => monthOf(p.day) === m).map((p) => ({ id: p.id, shape: (c.shape in shapes ? c.shape : 'cup') as Shape, stock: c.stock, r: p.r }))), s = Math.min(42, Math.sqrt((236 * 84) / bits.length))
  return <Paper tex="graph"><span className="type tinyhead">out of my punch cards</span><div className="fallen">{bits.map((b) => <svg key={b.id} viewBox="-34 -34 68 68" width={s} height={s} style={{ rotate: `${b.r * 2}deg` }} aria-hidden><path d={shapes[b.shape]} transform="translate(1.500 2.500)" fill="#1c0f07" opacity=".35" /><path d={shapes[b.shape]} fill={b.stock} stroke="#3a2412" strokeOpacity=".6" strokeWidth="1.600" /></svg>)}</div></Paper>
}
const Finished = ({ e }: { e: Entry }) => { const spec = specs[e.kind as Exclude<Entry['kind'], 'home'>]; return <Paper tex="label" className="finishedslip"><span className="type tinyhead">{spec.heading.toLowerCase()} · {spec.done}</span><b className="hand" style={{ fontSize: Math.max(17, Math.min(25, 420 / Math.max(1, e.title.length))) }}>{e.title || 'no name yet'}</b><Rate value={e.rating} shape={spec.rate} size={22} /></Paper> }

export function collect(snap: Snapshot, m: number, open?: (id: string) => void, live = false): Auto[] {
  const plan = layouts[themes[m].layout], out: Auto[] = [], used = { photo: 0, ticket: 0, card: 0, slip: 0 }, happened = snap.entries.filter((e) => e.kind !== 'home' && e.status === 'done' && e.day && monthOf(e.day) === m).sort((a, b) => a.day.localeCompare(b.day)), ours = new Set(together(snap).map((e) => e.id))
  // When every place is taken, the next round lies a little lower and to the side, like a real pile.
  const put = (kind: 'photo' | 'ticket' | 'card' | 'slip', high: number, a: Omit<Auto, 'x' | 'y' | 'w' | 'h' | 'r'>, natural?: number) => { const l = plan[kind], n = used[kind]++, [x, y, w, r] = l[n % l.length], round = Math.floor(n / l.length), W = natural ?? w; out.push({ ...a, x: x + round * 26, y: y + round * 22, w: W, h: W * high, r: r + round * 2 }) }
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
  if (snap.cards.some((c) => c.punches.some((p) => monthOf(p.day) === m))) out.push({ key: 'punches', name: 'Out of my punch cards', x: plan.punches[0], y: plan.punches[1], w: 256, h: 140, r: plan.punches[3], node: <Fallen cards={snap.cards} m={m} /> })
  if (snap.settings[`note.${YEAR}-${m + 1}`]?.trim()) out.push({ key: 'note', name: 'My line about this month', x: plan.note[0], y: plan.note[1], w: 270, h: 60, r: plan.note[3], node: <Paper tex="strip" className="monthnote"><span className="hand">{snap.settings[`note.${YEAR}-${m + 1}`]}</span></Paper> })
  const ask = (k: 'remember' | 'more', label: string, tex: string) => { const [x, y, , r] = plan[k]; const key = `month.${m}.${k}`; if (live || snap.settings[key]?.trim()) out.push({ key: k, name: label, x, y, w: 322, h: 176, r, node: <Paper tex={tex} className="monthask"><span className="type tinyhead">{label}</span><Write k={key} label="if I feel like it" lines={4} max={170} /></Paper> }) }
  ask('remember', 'something I want to remember', 'cream'); ask('more', 'something I want more of next month', 'label')
  return out
}

const letter = (t: string, f: (l: string, i: number) => ReactNode) => [...t].map(f)
// The name of the month in six kinds of hand-made letters.
function MonthTitle({ name, kind, p }: { name: string; kind: Lettering; p: Ink }) {
  const n = name.length, size = Math.min(112, 960 / n), face = { className: 'title', fontSize: size, letterSpacing: 4, strokeLinejoin: 'round' as const }, wobble = letter(name, (_, i) => [-5, 4, -3, 6, -4, 3][i % 6]).join(' '), white = '#FBF5E6', cell = Math.min(60, 424 / n), end = Math.min(424, n * size * 0.42 + 52)
  return <svg viewBox="0 0 430 112" width="430" height="112" overflow="visible" aria-hidden><g filter="url(#doodle)">
    {kind === 'print' && <><text {...face} x="9" y="99" fill={p.a}>{name}</text><text {...face} x="4" y="94" fill="none" stroke={p.ink} strokeWidth="3">{name}</text></>}
    {kind === 'outline' && <><text {...face} x="5" y="96" fill={p.a} stroke={p.a} strokeWidth="13">{name}</text><text {...face} x="5" y="96" fill={white} stroke={p.line} strokeWidth="3" paintOrder="stroke">{name}</text></>}
    {kind === 'shadow' && <>{[8, 6, 4].map((d) => <text key={d} {...face} x={4 + d} y={92 + d} fill={p.a}>{name}</text>)}<text {...face} x="4" y="92" fill={p.ink}>{name}</text><path d={`M4 108Q${end * 0.3} 101 ${end * 0.55} 108T${end} 105`} fill="none" stroke={p.b} strokeWidth="5" strokeLinecap="round" /></>}
    {kind === 'bounce' && <text {...face} y="94" rotate={wobble} strokeWidth="9" paintOrder="stroke" stroke={p.line}>{letter(name, (l, i) => <tspan key={i} dx={i ? 5 : 6} dy={i ? (i % 2 ? -8 : 8) : 0} fill={[p.c, white, p.a === '#E0596A' ? '#F59AA0' : '#FF9E8C'][i % 3]}>{l}</tspan>)}</text>}
    {kind === 'tiles' && letter(name, (l, i) => <g key={i} transform={`translate(${cell * i + cell / 2 + 3} ${56 + (i % 2 ? 7 : -7)}) rotate(${[-5, 4, -3, 6][i % 4]})`}><path d={i % 2 ? `M${-cell * 0.46}-38H${cell * 0.46}V38H${-cell * 0.46}Z` : `M${-cell * 0.47}-28Q0-50 ${cell * 0.47}-28V28Q0 50 ${-cell * 0.47} 28Z`} fill={[p.a, white, p.c][i % 3]} stroke={p.line} strokeWidth="2.600" /><text className="title" textAnchor="middle" y="21" fontSize={Math.min(62, cell * 1.3)} fill={i % 3 === 1 ? p.line : [white, '', p.line][i % 3]}>{l}</text></g>)}
    {kind === 'ribbon' && <><path d={`M2 34L30 34V98L2 98L16 66ZM${end + 4} 28L${end - 26} 28V92L${end + 4} 92L${end - 10} 60Z`} fill={p.b} stroke={p.line} strokeWidth="2.600" /><path d={`M18 18Q${end / 2} 2 ${end - 14} 14V82Q${end / 2} 72 18 88Z`} fill={p.a} stroke={p.line} strokeWidth="2.600" /><path d={`M26 27Q${end / 2} 11 ${end - 22} 23M26 78Q${end / 2} 63 ${end - 22} 73`} fill="none" stroke={p.c} strokeWidth="2" strokeDasharray="7 5" /><text className="title" x={(end + 4) / 2} y="67" textAnchor="middle" fontSize={size * 0.62} letterSpacing="4" textLength={end - 74} fill={white}>{name}</text></>}
  </g></svg>
}
// A calendar drawn with a pen. On some spreads it is one wide sheet with a box for every day.
function InkDays({ m, p, wide, w, id }: { m: number; p: Ink; wide?: boolean; w: number; id: string }) {
  const lead = (new Date(YEAR, m, 1).getDay() + 6) % 7, days = new Date(YEAR, m + 1, 0).getDate(), rows = Math.ceil((lead + days) / 7), top = wide ? 40 : 58, cw = (w - 24) / 7, ch = wide ? 276 / rows : 172 / rows, h = top + ch * rows + 14, k = themes[m].wash
  return <div className="inkcal" style={{ width: w, height: h }}><svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden><g filter="url(#doodle)"><path d={`M4 5Q${w / 2} 1 ${w - 4} 4L${w - 3} ${h - 4}Q${w / 2} ${h} 3 ${h - 5}Z`} fill="#FBF5E6" stroke={p.line} strokeWidth="2.600" />
    {wide && <path d={Array.from({ length: rows }, (_, r) => `M12 ${top + r * ch}H${w - 12}`).join('') + Array.from({ length: 6 }, (_, i) => `M${12 + (i + 1) * cw} ${top}V${top + rows * ch}`).join('')} fill="none" stroke={p.line} strokeOpacity=".5" strokeWidth="1.500" />}
    {Array.from({ length: days }, (_, i) => i + 1).filter((d) => (lead + d - 1) % 7 === 6).map((d) => { const r = Math.floor((lead + d - 1) / 7); return <circle key={d} cx={wide ? 12 + 6 * cw + 17 : 12 + 6.5 * cw} cy={top + r * ch + (wide ? 16 : ch / 2)} r={wide ? 13 : 12.5} fill={p.c} opacity=".85" /> })}</g>
    <g className="type" textAnchor="middle" fill="#2B1D15">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <text key={i} x={12 + (i + 0.5) * cw} y={top - 10} fontSize="17" fontWeight="700">{d}</text>)}{Array.from({ length: days }, (_, i) => <text key={i} x={wide ? 12 + ((lead + i) % 7) * cw + 17 : 12 + (((lead + i) % 7) + 0.5) * cw} y={top + Math.floor((lead + i) / 7) * ch + (wide ? 22 : ch / 2 + 6)} fontSize="17">{i + 1}</text>)}</g></svg>
    {!wide && <div style={{ position: 'absolute', left: 11, top: 11, width: w - 22, height: 22, overflow: 'hidden' }}><Washi kind={k} p={p} id={id + 'h'} w={w - 22} h={22} /></div>}</div>
}
const page = (side: 'left' | 'right'): CSSProperties => { const t = T(side === 'left' ? 'noteL' : 'noteR'); return { backgroundImage: `url(${t})`, backgroundBlendMode: 'multiply', maskImage: `url(${t})`, maskSize: '100% 100%' } }
// The coloured notebook paper of a month.
export const MonthPaper = ({ m, side, style }: { m: number; side: 'left' | 'right'; style?: CSSProperties }) => { const { snap } = useDesk(), n = colours(snap.settings, m), th = themes[n]; return <div className={`page ${side}`} style={{ ...page(side), backgroundColor: th.ink.paper, ...style }}><div className={`edge ${side}`}><Washi kind={themes[m].wash} p={{ ...th.ink, c: th.ink.paper }} id={`e${m}${side}`} w={28} h={860} /></div></div> }
// What lies on the page before anything happens, so a quiet month is still a nice page.
export function MonthUnder({ m }: { m: number }) {
  const { snap } = useDesk(), t = themes[m], p = themes[colours(snap.settings, m)].ink, l = layouts[t.layout], at = ([x, y, , r]: readonly number[]): CSSProperties => ({ left: x, top: y, rotate: `${r}deg` })
  return <div className="monthunder" aria-hidden>
    {l.sheets.map(([x, y, w, h, r], i) => <div key={i} className="washi" style={{ ...at([x, y, 0, r]) }}><Washi kind={t.wash} p={p} id={`w${m}s${i}`} w={w} h={h} /></div>)}
    <div style={at(l.scene)}><Scene m={m} p={p} width={l.scene[2]} /></div>
    <div style={at(l.title)}><MonthTitle name={months[m].toUpperCase()} kind={t.letters} p={p} /></div>
    <div className="hand plmonth" style={{ ...at(l.pl), color: p.ink }}><span lang="pl">{miesiace[m]}</span></div>
    <div style={{ left: l.seal[0], top: l.seal[1], rotate: '3deg' }}><Seal m={m} p={p} /></div>
    {l.doodles.map((d, i) => <div key={i} style={at(d)}><Doodle name={t.doodles[i % t.doodles.length]} p={p} size={d[2]} /></div>)}
    <div style={at(l.cal)}><InkDays m={m} p={p} wide={l.wide} w={l.cal[2]} id={`c${m}`} /></div></div>
}
export const monthShown = (s: Record<string, string>) => Math.max(0, Math.min(11, Number(s['months.part'] ?? monthOf(isoDay())) || 0))
const extras = ['cat', 'cloud', 'star', 'sakura', 'onigiri', 'books', 'coffee', 'letter']
export function MonthSpread() {
  const { snap, act, open, tell } = useDesk(), m = monthShown(snap.settings), [busy, setBusy] = useState(false)
  const go = (to: number) => { if (to !== m) { play('paper'); void act({ t: 'set', key: 'months.part', value: String(to) }) } }
  const autos = useMemo(() => collect(snap, m, open, true), [snap, m])
  const save = async () => { if (busy) return; setBusy(true); const r = await window.journal.saveYear(); setBusy(false); if (r) tell(<><b className="title">{r.ok ? 'THE YEAR IS SAVED' : 'THAT DID NOT WORK'}</b><span className="hand path">{r.message}</span></>) }
  const n = colours(snap.settings, m), ink = themes[n].ink, recolour = () => { play('paper'); void act({ t: 'set', key: `month.${m}.colours`, value: String((n + 1) % 12) }) }
  return <div className={`monthink ${themes[n].dark ? 'night' : ''}`} style={{ '--ink': ink.ink, '--sheet': ink.paper } as CSSProperties}><Board key={m} doodles={[...new Set([...themes[m].doodles, ...extras])]} colours={n} board={`month-${m}`} size={MONTH} view={{ x: 0, y: 0, w: MONTH[0], h: MONTH[1] }} autos={autos} under={<MonthUnder m={m} />}
    bar={(tools, more) => <div className="boardbar monthbar">{more}{tools}</div>} more={(reset) => <div className="monthnav"><nav className="title" aria-label="Months">{months.map((n, i) => <button key={n} aria-label={n} aria-current={i === m ? 'page' : undefined} onClick={() => go(i)}>{n.slice(0, 3).toUpperCase()}</button>)}</nav>
      <div className="hand">{reset && <button onClick={reset}>lay it out again</button>}<button disabled={busy} onClick={() => void save()}>{busy ? 'one moment' : 'save all twelve as a PDF'}</button><button onClick={recolour}>other colours</button>{n !== m && <button onClick={() => { play('paper'); void act({ t: 'set', key: `month.${m}.colours`, value: String(m) }) }}>its own colours</button>}</div></div>} /></div>
}
