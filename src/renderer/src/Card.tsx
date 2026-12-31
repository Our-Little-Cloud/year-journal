import { useId, useRef, useState } from 'react'
import { shapes, type Shape } from './art'
import type { CardFields, Punch } from '../../shared/types'
import { play, settings } from './sound'
import { T } from './ui'

const EDGE = 'M13 1.5L280 0.8L548 1.6Q558.6 2 559 13L559.4 166L558.8 318Q558 328.6 547 329L282 329.4L12 328.8Q1.6 328 1.2 317L0.8 164L1.4 12Q2 2 13 1.5Z'
// card stock -> printing ink, rubber stamp ink
export const stocks: Record<string, { name: string; ink: string; stamp: string }> = {
  '#DDB65F': { name: 'butter', ink: '#5C1F2C', stamp: '#5C1F2C' }, '#A9A97E': { name: 'sage', ink: '#25314D', stamp: '#8E3A22' }, '#C98F72': { name: 'clay', ink: '#341A12', stamp: '#25314D' },
  '#8FA3AE': { name: 'dusty blue', ink: '#1F2940', stamp: '#5C1F2C' }, '#E0CFA6': { name: 'oat', ink: '#7A301C', stamp: '#25314D' }, '#A8BF9E': { name: 'mint', ink: '#22382C', stamp: '#8E3A22' }
}
export const inkOf = (stock: string) => stocks[stock] ?? stocks['#DDB65F']
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const fit = (text: string, size: number, room: number, em: number) => Math.min(size, room / Math.max(1, text.length * em))
type Shown = CardFields & { no: number; filled: string | null; punches: Punch[] }

export function Card({ card, onPunch, onOpen, big = false }: { card: Shown; onPunch?: () => Promise<void>; onOpen?: () => void; big?: boolean }) {
  const id = useId().replace(/\W/g, ''), root = useRef<SVGSVGElement>(null), busy = useRef(false)
  const [pressed, setPressed] = useState(false), [fresh, setFresh] = useState(-1)
  const { punches: marks, size, stock, tool } = card, { ink, stamp } = inkOf(stock), full = marks.length >= size, hole = tool === 'hole', shape = (card.shape in shapes ? card.shape : 'cup') as Shape, d = shapes[shape]
  const step = 512 / size, cx = (i: number) => 24 + step * (i + 0.5), CY = 112, R = Math.min(39, step * 0.42), k = (R / 39) * 1.12
  const at = (m: Punch, i: number) => `translate(${cx(i) + (m.x * R) / 39} ${CY + (m.y * R) / 39}) rotate(${m.r}) scale(${k * m.s})`
  const titleSize = fit(card.title, 46, 500 - Math.max(120, card.rhythm.length * 9.7), 0.42)

  async function punch() {
    if (busy.current || full || !onPunch) return
    busy.current = true
    const i = marks.length
    setPressed(true)
    await wait(settings.motion ? 170 : 0) // the small pause before the bite
    setFresh(i)
    try { await onPunch() } finally { setPressed(false) }
    play(hole ? 'punch' : tool === 'stamp' ? 'stamp' : 'paper')
    if (hole && settings.motion) dropChad(i)
    await wait(260); busy.current = false
  }
  // The little piece of card that was in the hole pops up and falls away.
  function dropChad(i: number) {
    const svg = root.current, stage = svg?.closest('.stage') as HTMLElement | null
    if (!svg || !stage) return
    const m = svg.getScreenCTM()!, s = stage.getBoundingClientRect(), z = s.width / stage.offsetWidth, u = Math.hypot(m.a, m.b) / z
    const px = (m.a * cx(i) + m.c * CY + m.e - s.left) / z, py = (m.b * cx(i) + m.d * CY + m.f - s.top) / z
    const el = document.createElement('div'); el.className = 'chad'
    el.style.cssText = `left:${px}px;top:${py}px`
    el.innerHTML = `<svg width="${80 * u}" height="${80 * u}" viewBox="-40 -40 80 80"><path d="${d}" transform="scale(${k})" fill="${stock}"/><path d="${d}" transform="scale(${k})" fill="none" stroke="#fff3" /></svg>`
    stage.append(el)
    const way = Math.random() < 0.5 ? -1 : 1, fall = stage.offsetHeight - py + 140
    el.animate([
      { transform: 'translate(-50%,-50%) rotate(0deg)', easing: 'cubic-bezier(.2,.7,.4,1)' },
      { transform: `translate(calc(-50% + ${way * 16}px), calc(-50% - 30px)) rotate(${way * 40}deg) rotateX(50deg) scale(1.12)`, offset: 0.2, easing: 'cubic-bezier(.5,0,.9,.6)' },
      { transform: `translate(calc(-50% + ${way * 70}px), calc(-50% + ${fall}px)) rotate(${way * 420}deg) rotateX(400deg)` }
    ], { duration: 950 }).onfinish = () => el.remove()
  }
  const keys = (f: () => void) => (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f() } }

  return <svg ref={root} viewBox="0 0 560 330" className={`card ${pressed ? 'pressed' : ''} ${big ? 'big' : ''}`} role="group" aria-label={`${card.title} card, ${marks.length} of ${size} punched`}>
    <defs>
      <mask id={'m' + id} maskUnits="userSpaceOnUse" x="-5" y="-5" width="570" height="340"><path d={EDGE} fill="#fff" />
        {hole && marks.map((m, i) => <path key={m.id} d={d} fill="#000" transform={at(m, i)} />)}</mask>
    </defs>
    <g mask={`url(#m${id})`}>
      <path d={EDGE} fill={stock} /><image href={T('grain')} width="560" height="330" preserveAspectRatio="xMidYMid slice" />
      <path d={EDGE} fill="none" stroke="#fff6dc" strokeOpacity=".5" strokeWidth="2.4" transform="translate(.8 1)" /><path d={EDGE} fill="none" stroke="#3a2412" strokeOpacity=".45" strokeWidth="1.4" />
      <g filter="url(#ink)" fill={ink} stroke="none">
        <text x="26" y="50" className="title" fontSize={titleSize} letterSpacing="1.2">{card.title.toUpperCase()}</text>
        <text x="534" y="34" textAnchor="end" className="type" fontSize="16" fontWeight="700">CARD No. {String(card.no).padStart(2, '0')}</text>
        <text x="534" y="52" textAnchor="end" className="type" fontSize="16">{card.rhythm}</text>
        <g fill="none" stroke={ink}><path d="M26 62H534" strokeWidth="2.6" /><path d="M26 66.5H534" strokeWidth=".9" />
          {Array.from({ length: size }, (_, i) => <g key={i} transform={`translate(${cx(i)} ${CY})`}>
            <circle r={R} strokeWidth="2" strokeDasharray={i === size - 1 ? '5 4' : undefined} />
            <path d={d} transform={`scale(${k * 0.82})`} strokeWidth="1.7" strokeOpacity=".62" />
          </g>)}</g>
        <path d="M26 168H534" stroke={ink} strokeWidth="1.2" strokeDasharray="2 5" />
        <text x="26" y="196" className="type" fontSize="16" fontWeight="700">THIS ALREADY COUNTS</text>
        <text x="26" y="259" className="type" fontSize="16" fontWeight="700">WHEN IT’S FULL</text>
      </g>
      <g className="hand" fill="#2b1d15"><text x="26" y="226" fontSize={fit(card.counts, 25, 508, 0.5)}>{card.counts}</text><text x="26" y="290" fontSize={fit(card.reward, 25, 508, 0.5)}>{card.reward || 'I’ll decide later'}</text></g>
      {tool === 'stamp' && marks.map((m, i) => <g key={m.id} transform={at(m, i)}>
        <g className={i === fresh ? 'thud' : ''} filter="url(#stamp)" fill={stamp} style={{ mixBlendMode: 'multiply' }}>
          <path fillRule="evenodd" d="M0-34A34 34 0 1 1 0 34A34 34 0 1 1 0-34ZM0-30A30 30 0 1 0 0 30A30 30 0 1 0 0-30Z" />
          <path d={d} transform={`scale(${shape === 'leaf' ? 0.94 : 0.8})`} />{shape === 'leaf' && <path d="M-17 19Q-4 0 13-18M-6 4L-8-8M-6 4L8 6M3-7L2-16M3-7L15-7" stroke={stock} strokeWidth="1.8" fill="none" />}</g></g>)}
      {tool === 'sticker' && marks.map((m, i) => <g key={m.id} transform={at(m, i)}><g className={i === fresh ? 'thud' : ''}>
        <path d={d} transform="translate(1.2 2)" fill="#1c0f07" stroke="#1c0f07" strokeWidth="11" strokeLinejoin="round" opacity=".35" />
        <path d={d} fill="#F0E8D6" stroke="#F0E8D6" strokeWidth="10" strokeLinejoin="round" /><path d={d} fill={['#AD5033', '#25314D', '#6C6B3B', '#8A5B1E', '#5C1F2C'][i % 5]} />
        <path d={d} transform="translate(-1 -1.5) scale(.72)" fill="none" stroke="#F0E8D6" strokeWidth="1.8" strokeDasharray="9 6" opacity=".75" /></g></g>)}
      {full && <g transform="translate(412 222) rotate(-8) scale(.66)"><g className={fresh === size - 1 ? 'thud late' : ''} filter="url(#stamp)" fill="none" stroke="#7E2B24" style={{ mixBlendMode: 'multiply' }}>
        <path d="M-196-46L196-48L198 46L-194 48Z" strokeWidth="7" /><path d="M-185-36L185-38L187 36L-184 38Z" strokeWidth="2" /><text textAnchor="middle" y="27" className="title" fontSize="78" letterSpacing="5" fill="#7E2B24" stroke="none">PAID IN FULL</text></g></g>}
    </g>
    {/* the cut edge of thick card catches the lamp light */}
    {hole && marks.map((m, i) => <g key={m.id} transform={at(m, i)} fill="none"><path d={d} stroke="#2a180b" strokeOpacity=".55" strokeWidth="1.2" /><path d={d} stroke="#fff3cf" strokeOpacity=".5" strokeWidth="1" transform="translate(.9 1.1)" /></g>)}
    {onOpen && <><rect className="hit" x="6" y="170" width="548" height="152" onClick={onOpen} /><rect className="hit" x="6" y="6" width="548" height="60" rx="6" role="button" tabIndex={0} aria-label={`Take out the ${card.title} card`} onClick={onOpen} onKeyDown={keys(onOpen)} /></>}
    {!full && onPunch && <circle className="spot" cx={cx(marks.length)} cy={CY} r={R + 3} role="button" tabIndex={0} aria-label={`${hole ? 'Punch' : tool === 'stamp' ? 'Stamp' : 'Stick'} spot ${marks.length + 1} of ${size} on the ${card.title} card`} onClick={() => void punch()} onKeyDown={keys(() => void punch())} />}
  </svg>
}
