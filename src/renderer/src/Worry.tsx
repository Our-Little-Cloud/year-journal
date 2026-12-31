// The worry jar. Nothing in here is counted, judged or shown on any other page.
import { useEffect, useState, type CSSProperties } from 'react'
import { isoDay, type Worry } from '../../shared/types'
import { Tape } from './art'
import { Head } from './Collections'
import { play, settings } from './sound'
import { niceDay, paper, useDesk, Write } from './ui'

const fold = ['#E8DBBD', '#C9BFA6', '#B9C4C6', '#D8C0A0', '#C7B7BD', '#BDC7AC'], inJar = (w: Worry) => w.state === 'open'
let falling = '' // this one shows up in the jar when it has landed
function Folded({ color, style }: { color: string; style?: CSSProperties }) {
  return <svg viewBox="-32 -22 64 44" style={style} aria-hidden><g stroke="#2A150E" strokeWidth="1.6" strokeLinejoin="round"><path d="M-25-13L24-15L26 12L-24 14Z" fill={color} /><path d="M1-14Q4 0 0 13M-24-12L0 1L25-13" fill="none" strokeOpacity=".7" /></g></svg>
}
function Jar({ list }: { list: Worry[] }) {
  return <svg viewBox="0 0 380 480" aria-hidden><path d="M92 92Q34 116 34 180V400Q34 462 96 464H284Q346 462 346 400V180Q346 116 288 92Z" fill="#EAF0EC" fillOpacity=".42" />
    {list.slice(-34).map((w, i) => { const row = Math.floor(i / 6), x = 74 + (i % 6) * 46 + (row % 2) * 12 + ((i * 7) % 9), y = 434 - row * 40 - ((i * 5) % 11); return <g key={w.id} className={w.id === falling ? 'landing' : undefined} transform={`translate(${x} ${y}) rotate(${((i * 53) % 70) - 35})`} stroke="#2A150E" strokeWidth="1.500" strokeLinejoin="round"><path d="M-25-13L24-15L26 12L-24 14Z" fill={fold[(i * 5) % 6]} /><path d="M1-14Q4 0 0 13M-24-12L0 1L25-13" fill="none" strokeOpacity=".7" /></g> })}
    <g filter="url(#ink)" fill="none" stroke="#22303A" strokeLinecap="round"><path d="M92 92Q34 116 34 180V400Q34 462 96 464H284Q346 462 346 400V180Q346 116 288 92" strokeWidth="5" /><path d="M90 74Q190 88 290 74M92 92Q190 106 288 92" strokeWidth="3" /><path d="M56 190V360M68 158Q58 168 56 178M326 392Q322 424 300 438" strokeWidth="2.600" strokeOpacity=".6" /><path d="M104 26Q190 12 276 26L284 72Q190 86 96 72Z" fill="#A9794A" strokeWidth="4" /><path d="M118 44l6 2M158 36l7 1M204 48l6-2M246 38l5 4M136 60l7 1M182 64l6-3M232 62l6 1M106 34Q190 21 274 34" strokeWidth="2" /><path d="M94 98Q190 116 286 98M280 100q30 6 24 30M282 102q-4 24 8 40" stroke="#8E3A22" strokeWidth="4" /></g>
    <g transform="rotate(2 190 220)"><path d="M112 180L268 176L272 254L110 258Z" fill="#E9DDC4" stroke="#2A150E" strokeWidth="1.800" /><g filter="url(#stamp)" fill="#22303A" textAnchor="middle"><text className="title" x="190" y="234" fontSize="50" letterSpacing="4">WORRIES</text></g></g></svg>
}
// One slip at a time, taken out by hand.
function Slips({ over }: { over: boolean }) {
  const { snap, act, show } = useDesk(), list = snap.worries.filter((w) => inJar(w) !== over).reverse(), [id, setId] = useState(list[0]?.id), [sure, setSure] = useState(false), i = Math.max(0, list.findIndex((w) => w.id === id)), w = list[i]
  const shut = () => { play('paper'); show(undefined) }
  useEffect(() => { if (!w) show(undefined) }, [w, show])
  if (!w) return null
  const turn = (by: number) => { play('paper'); setSure(false); setId(list[(i + by + list.length) % list.length].id) }
  const next = () => setId(list[i + 1]?.id ?? list[i - 1]?.id)
  const end = (state: Worry['state']) => { play(state === 'open' ? 'paper' : 'stamp'); next(); void act({ t: 'markWorry', id: w.id, state, day: isoDay() }) }
  const away = () => { play('tear'); setSure(false); next(); void act({ t: 'deleteWorry', id: w.id }) }
  return <div className="lift" role="dialog" aria-label={over ? 'A slip from the envelope' : 'A slip from the worry jar'}><div className="dim" onClick={shut} />
    <div className="drawn worrydrawn" key={w.id}><div className="slip unfolded" style={{ ...paper('strip'), rotate: `${w.tilt}deg` }}><svg className="creases" viewBox="0 0 760 330" preserveAspectRatio="none" aria-hidden><path d="M0 110H760M0 220H760M380 0V330" stroke="#2b1d15" strokeOpacity=".2" strokeWidth="2" fill="none" /></svg>
      <p className="hand" aria-live="polite" style={{ fontSize: w.text.length > 150 ? 25 : w.text.length > 70 ? 30 : 38 }}>{w.text}</p>{w.step && <p className="hand worrystep">one small step: {w.step}</p>}<p className="type">{w.state === 'open' ? niceDay(w.day, true) : w.state === 'ok' ? 'it turned out okay' : 'it happened and I handled it'}</p></div></div>
    <div className="slip worryacts hand" style={paper('label')}>{sure ? <div><span>This one will be gone for good.</span><button autoFocus onClick={away}>throw it away</button><button onClick={() => setSure(false)}>keep it</button></div> : <>
      <div>{over ? <button autoFocus onClick={() => end('open')}>put it back in the jar</button> : <><button autoFocus onClick={() => end('ok')}>it turned out okay</button><button onClick={() => end('handled')}>it happened and I handled it</button><button onClick={shut}>still here</button></>}</div>
      <div>{list.length > 1 && <><button onClick={() => turn(-1)}>the one before</button><button onClick={() => turn(1)}>another one</button></>}<button onClick={() => setSure(true)}>throw it away for good</button><button onClick={shut}>close</button></div></>}</div></div>
}
export function WorryLeft() {
  const { snap, show, tell } = useDesk(), jar = snap.worries.filter(inJar), over = snap.worries.some((w) => !inJar(w))
  return <div className="page left" style={paper('duskL')}><Head color="#22303A" sub="write it down, fold it, put it in">WORRY JAR</Head>
    <button className="worryjar" aria-label="Take a slip out of the worry jar" onClick={() => { play('paper'); if (jar.length) show(<Slips over={false} />); else tell(<span className="hand">There is nothing in the jar right now.</span>) }}><Jar list={jar} /></button>
    {over && <button className="overnow" onClick={() => { play('paper'); show(<Slips over />) }}><svg viewBox="0 0 300 130" aria-hidden><g filter="url(#ink)" stroke="#2A150E" strokeWidth="2.400" strokeLinejoin="round"><path d="M6 8L294 4L297 122L4 126Z" fill="#CDB48A" /><path d="M6 8L150 74L294 4" fill="#D9C39C" /></g></svg><span className="hand">the ones that are over</span></button>}</div>
}
// The slip folds itself and drops into the jar.
function Falling({ text }: { text: string }) {
  const { show } = useDesk()
  useEffect(() => { const a = setTimeout(() => play('drop'), 880), b = setTimeout(() => show(undefined), 1000); return () => { clearTimeout(a); clearTimeout(b) } }, [show])
  return <div className="lift nodim" aria-hidden><div className="falling"><div className="slip worrypaper" style={paper('cream')}><p className="hand">{text}</p></div><Folded color={fold[0]} /></div></div>
}
export function WorryRight() {
  const { snap, act, show, tell } = useDesk(), [n, setN] = useState(0), [can, setCan] = useState(!!snap.settings['worry.step']), [home, setHome] = useState(false), text = (snap.settings['worry.draft'] ?? '').trim(), step = (snap.settings['worry.step'] ?? '').trim(), onHome = (snap.settings.next ?? '').trim()
  async function put(kind: 'act' | 'let') {
    if (!text) return tell(<span className="hand">The slip is still empty. A few words are enough.</span>)
    const id = falling = crypto.randomUUID()
    if (!(await act({ t: 'addWorry', id, text, kind, step: kind === 'act' ? step : '', home: kind === 'act' && home && !!step, day: isoDay() }))) return
    setN(n + 1); setCan(false); setHome(false); if (settings.motion) { play('paper'); show(<Falling text={text} />) } else play('drop')
  }
  return <div className="page right" style={paper('duskR')}>
    <div className="slip worrypaper write1" style={paper('cream')}><Tape x={210} y={-16} w={110} r={-2} color="#5F7F88" pattern="stripe" /><span className="type">what is on my mind</span><Write key={'t' + n} k="worry.draft" label="write it here" lines={6} max={400} /></div>
    <div className="worrychoice hand"><button aria-expanded={can} onClick={() => { play('paper'); setCan(!can) }}>I can do something</button><button onClick={() => void put('let')}>let it go for now</button></div>
    {can && <div className="slip worrystepslip" style={paper('strip')}><span className="type">ONE SMALL STEP</span><Write key={'s' + n} k="worry.step" label="as small as I like" max={48} />
      <button className="tick type" role="switch" aria-checked={home} onClick={() => setHome(!home)}><svg viewBox="0 0 30 30" aria-hidden><path d="M4 5L25 4L26 25L5 26Z" />{home && <path d="M8 15L14 22L29 1" strokeWidth="3.600" />}</svg>also write it on the home page</button>
      {home && onHome && onHome !== step && <p className="hand worryswap">It takes the place of “{onHome}”.</p>}
      <button className="hand foldit" onClick={() => void put('act')}>fold it and put it in</button></div>}</div>
}
