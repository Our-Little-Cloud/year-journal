// Everything drawn by hand: shapes, stamps, tape and the ink filters.
import { useId, type CSSProperties, type ReactNode } from 'react'

const star = Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 11.5 : 26; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}` }).join('L')
// Solid silhouettes, so they also work as real holes (no loose islands of paper).
export const shapes = {
  cup: 'M-23-16Q-4-18 14-16L14-11C28-13 28 8 12 8C10 14 7 18 2 19L-10 19C-19 17-23 6-23-16Z',
  leaf: 'M19-25C24-4 17 14-4 15C-9 17-14 21-19 27L-23 23C-19 17-15 13-13 9C-17-10-3-22 19-25Z',
  star: `M${star}Z`,
  mountain: 'M-28 18L-11-14L-4-4L6-22L28 18Z',
  book: 'M0-13C-8-19-18-19-27-15L-27 15C-18 11-8 11 0 18C8 11 18 11 27 15L27-15C18-19 8-19 0-13Z',
  heart: 'M0 23C-15 12-27 1-25-11C-23-23-7-24 0-11C7-24 23-23 25-11C27 1 15 12 0 23Z',
  controller: 'M-17-13C-27-13-31 8-29 15C-27 21-20 18-14 9L14 9C20 18 27 21 29 15C31 8 27-13 17-13C12-13 10-10 7-10L-7-10C-10-10-12-13-17-13Z',
  moon: 'M9-26C-13-27-25-9-22 6C-18 24 5 31 21 15C4 17-9 5-7-9C-6-17 1-23 9-26Z',
  bolt: 'M6-27L-17 5L-3 4L-8 27L18-6L3-5L13-26Z'
}
export type Shape = keyof typeof shapes

export function InkFilters() {
  const f = (id: string, wobble: number, speck: string, freq: number, seed: number) => (
    <filter id={id} x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={0.35} numOctaves={2} seed={seed} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={wobble} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={4} seed={seed + 4} />
      <feColorMatrix values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${speck}`} result="a" />
      <feComposite in="d" in2="a" operator="in" />
    </filter>
  )
  return <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden><defs>
    {f('ink', 1.5, '2.2 0 0 0 0', 0.06, 3)}
    {f('stamp', 1.9, '4.6 0 0 0 -0.95', 0.42, 8)}
    <filter id="doodle" x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency={0.028} numOctaves={2} seed={7} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={5} xChannelSelector="R" yChannelSelector="G" /><feGaussianBlur stdDeviation={0.42} /></filter>
    {f('foil', 1.3, '5 0 0 0 -0.9', 0.6, 5)}
  </defs></svg>
}

export const At = ({ x, y, w, h, r = 0, className = '', style, children }: { x: number; y: number; w: number; h?: number; r?: number; className?: string; style?: CSSProperties; children?: ReactNode }) =>
  <div className={'at ' + className} style={{ left: x, top: y, width: w, height: h, transform: `rotate(${r}deg)`, ...style }}>{children}</div>

const zig = (x: number, h: number, d: number) => Array.from({ length: 9 }, (_, i) => `L${x + (i % 2 ? d : 0)} ${(i * h) / 8}`)
export function Tape({ x, y, w, h = 34, r, color, pattern = 'plain' }: { x: number; y: number; w: number; h?: number; r: number; color: string; pattern?: 'plain' | 'stripe' | 'check' | 'dot' }) {
  const d = `M0 0${zig(0, h, 3).join('')}${zig(w, h, -3).reverse().join('')}Z`, id = `t${x}${y}${w}`.replace(/\W/g, '')
  return <svg className="at tape" style={{ left: x, top: y, transform: `rotate(${r}deg)` }} width={w} height={h} aria-hidden>
    <clipPath id={id}><path d={d} /></clipPath>
    <g clipPath={`url(#${id})`}><rect width={w} height={h} fill={color} opacity=".8" />
      <g stroke="#F1E3C4" fill="#F1E3C4" opacity=".55">
        {pattern === 'stripe' && Array.from({ length: Math.ceil(w / 12) + 4 }, (_, i) => <path key={i} d={`M${i * 12 - 20} ${h}l${h * 0.7}-${h}`} strokeWidth="3.4" />)}
        {pattern === 'check' && <>{Array.from({ length: Math.ceil(w / 14) }, (_, i) => <path key={i} d={`M${i * 14 + 5} 0v${h}`} strokeWidth="6" opacity=".55" />)}{[5, 19, 33].map((v) => <path key={v} d={`M0 ${v}h${w}`} strokeWidth="6" opacity=".55" />)}</>}
        {pattern === 'dot' && Array.from({ length: Math.ceil(w / 8) }, (_, i) => <circle key={i} cx={i * 8 + 4} cy={i % 2 ? h * 0.28 : h * 0.72} r="2.4" stroke="none" />)}
      </g>
      <path d={`M${w * 0.3} 0l-4 ${h}M${w * 0.72} 0l3 ${h}`} stroke="#fff" opacity=".16" strokeWidth="1.4" /></g>
  </svg>
}

export function PassportStamp({ place, line, date }: { place: string; line: string; date: string }) {
  return <svg viewBox="0 0 190 130" className="inkjet" style={{ color: '#25314D' }} role="img" aria-label={`${place}, ${date}`}>
    <g filter="url(#stamp)" fill="none" stroke="currentColor">
      <path d="M12 26Q12 8 30 8L160 8Q178 8 178 26L178 104Q178 122 160 122L30 122Q12 122 12 104Z" strokeWidth="4.5" /><path d="M20 28Q20 16 32 16L158 16Q170 16 170 28L170 102Q170 114 158 114L32 114Q20 114 20 102Z" strokeWidth="1.4" />
      <path d="M22 45H168M22 86H168" strokeWidth="2" />
      <g fill="currentColor" stroke="none" textAnchor="middle"><text x="95" y="37" className="type" fontSize="16" fontWeight="700">{line}</text><text x="95" y="77" className="title" fontSize={Math.min(34, 370 / place.length)} letterSpacing="1.500">{place}</text><text x="95" y="105" className="type" fontSize="16" fontWeight="700">{date}</text></g>
    </g></svg>
}
export function TrailStamp({ name, line }: { name: string; line: string }) {
  const id = useId().replace(/\W/g, '')
  return <svg viewBox="-80 -80 160 160" className="inkjet" style={{ color: '#9A4028' }} aria-hidden>
    <defs><path id={id + 'a'} d="M-55 0A55 55 0 0 1 55 0" /><path id={id + 'b'} d="M-66 0A66 66 0 0 0 66 0" /></defs>
    <g filter="url(#stamp)"><g fill="none" stroke="currentColor"><circle r="75" strokeWidth="4" /><circle r="48" strokeWidth="1.8" /><path d="M-38 20L-14-17L-5-5L9-28L38 20" strokeWidth="3.4" strokeLinejoin="round" /><path d="M1-15L8-8L12-14L18-10M-22-6L-15-3L-10-8M-40 26Q-18 21 0 27T40 25M-26 34Q-8 30 26 34" strokeWidth="2" /></g>
      <g fill="currentColor" className="title" textAnchor="middle"><text fontSize={Math.min(21, 330 / Math.max(1, name.length))} letterSpacing="1.5"><textPath href={'#' + id + 'a'} startOffset="50%">{name}</textPath></text><text fontSize="17" letterSpacing="1.5"><textPath href={'#' + id + 'b'} startOffset="50%">{line}</textPath></text></g></g></svg>
}
const burst = Array.from({ length: 36 }, (_, i) => { const a = (i * Math.PI) / 18, r = i % 2 ? 66 : 77; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}` }).join('L')
export const BraveStamp = ({ on = true }: { on?: boolean }) => <svg viewBox="-80 -80 160 160" className="inkjet" style={{ color: on ? '#7E2B3A' : '#2b1d15', opacity: on ? 1 : 0.38 }} aria-hidden><g filter="url(#stamp)" fill="none" stroke="currentColor"><path d={`M${burst}Z`} strokeWidth="4" strokeDasharray={on ? undefined : '6 5'} />{on && <circle r="56" strokeWidth="1.8" />}
  <g fill="currentColor" stroke="none" textAnchor="middle" className="title"><text y="8" fontSize="44" letterSpacing="2">BRAVE</text><text y="31" fontSize="17" letterSpacing="2">ODWAŻNIE</text></g><path d="M-14-37L-4-47L2-40L10-50L18-36" strokeWidth="3" strokeLinejoin="round" /></g></svg>
export const Sprig = () => <svg viewBox="0 0 120 210" aria-hidden><g fill="#5A5A2F" stroke="#2F3019" strokeWidth="1.6" strokeLinejoin="round">
  <path d="M60 205C64 150 52 90 70 12" fill="none" strokeWidth="2.6" />
  {[[62, 170, -58], [61, 156, 62], [58, 130, -52], [59, 116, 58], [58, 92, -46], [60, 78, 50], [62, 54, -38], [65, 42, 42], [70, 16, 6]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${1.05 - i * 0.05})`}><path d="M0 0C-13-14-12-34 1-50C12-33 12-14 0 0Z" /><path d="M0-3L1-42M0-14L-6-21M0-22L6-30" fill="none" strokeWidth="1" /></g>)}
</g></svg>
