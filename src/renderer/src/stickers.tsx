// Stickers: solid shapes with a paper edge, a few inked lines on top.
import { shapes } from './art'
import { DoodleSticker } from './doodles'
import { themes } from './themes'

const ray = Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12, r = i % 2 ? 17 : 28; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}` }).join('L')
const petals = Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3, b = a + Math.PI / 3, p = (t: number, r: number) => `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`; return `${i ? '' : 'M' + p(a - 0.52, 12)}C${p(a - 0.5, 33)} ${p(a + 0.5, 33)} ${p(b - 0.52, 12)}` }).join('') + 'Z'
const flake = Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3, p = (r: number, d = 0) => `${(Math.cos(a + d) * r).toFixed(1)} ${(Math.sin(a + d) * r).toFixed(1)}`; return `M0 0L${p(22)}M${p(12)}L${p(18, 0.36)}M${p(12)}L${p(18, -0.36)}` }).join('')
// name: [outline, inked lines, starting colour]
export const stickers: Record<string, [string, string, string]> = {
  cup: [shapes.cup, 'M-19-11Q-4-13 11-11M-14 1Q-13 9-9 13', '#AD5033'], leaf: [shapes.leaf, 'M-17 21Q-4 2 14-19M-6 6L-9-7M-6 6L7 8M3-6L1-16M3-6L14-6', '#6C6B3B'], mountain: [shapes.mountain, 'M-17-5L-12 1L-9-4M-1-9L5-2L10-10M-20 13Q0 8 20 13', '#25314D'], heart: [shapes.heart, 'M-17-9Q-15-15-9-14', '#8E3A22'], star: [shapes.star, 'M-6-6L-3-13M4-9L6-5', '#E5C36F'], book: [shapes.book, 'M0-11V14M-21-9Q-12-12-6-8M-21-3Q-12-6-6-2M21-9Q12-12 6-8M21-3Q12-6 6-2', '#5C1F2C'], moon: [shapes.moon, 'M-15 2Q-13 12-5 17', '#A07C3A'],
  sun: [`M${ray}Z`, 'M0-11A11 11 0 1 0 .1-11M-4-2V0M4-2V0M-4 4Q0 7 4 4', '#D9A441'], flower: [petals, 'M0-6A6 6 0 1 0 .1-6M11 0H19M-11 0H-19M5 9L9 16M-5 9L-9 16M5-9L9-16M-5-9L-9-16', '#C27A62'], snow: ['M0-28A28 28 0 1 0 .1-28Z', flake, '#8FA3AE'],
  mushroom: ['M-27 1C-27-19-13-27 0-27S27-19 27 1L8 2L11 24Q0 29-11 24L-8 2Z', 'M-26 1Q0 9 26 1M-12-14A3.500 3.500 0 1 0-11.900-14M7-19A4 4 0 1 0 7.100-19M15-9A2.500 2.500 0 1 0 15.100-9', '#8E3A22'], camera: ['M-28-14H-13L-8-23H8L13-14H28V20H-28Z', 'M0-9A11 11 0 1 0 .1-9M0-4A6 6 0 1 0 .1-4M18-8H23M-28-6H-14M14 -6H28', '#4B5A3F'], suitcase: ['M-27-11H-10V-21H10V-11H27V21H-27Z', 'M-4-11V-15H4V-11M-17-11V21M17-11V21M-8 2H8V11H-8Z', '#7A4A30'],
  tent: ['M0-23L29 20H-29Z', 'M0-23L-8 20M0-23L8 20M0-23V20M14 20L6-3', '#6C6B3B'], umbrella: ['M0-27C18-27 28-12 28 1Q21-5 14 1Q8-5 2.500 1V18Q2.500 27-6 27T-14 19H-9Q-9 22-6 22T-2.500 18V1Q-8-5-14 1Q-21-5-28 1C-28-12-18-27 0-27Z', 'M0-27Q-12-14-14 1M0-27Q12-14 14 1', '#25314D'], acorn: ['M-20-8Q-18-20-2-21L0-27L4-26L3-21Q19-19 20-8L16-7C17 10 6 20 0 26C-6 20-17 10-16-7Z', 'M-19-8Q0-2 19-8M-11-17L-5-7M2-20L8-6M-16-12L-12-7M-8 4Q-7 12-3 17', '#A0703A'], house: ['M0-26L28-3H21V22H-21V-3H-28Z', 'M-6 22V6H6V22M-15 0H-9V7H-15ZM9 0H15V7H9ZM-24-3H24', '#AD5033'], plane: ['M-4-26Q0-32 4-26L6-8L28 6V12L6 6L4 19L11 25V28L0 25L-11 28V25L-4 19L-6 6L-28 12V6L-6-8Z', 'M0-22V14M-6-2L-20 7M6-2L20 7', '#5E7257']
}
export const stickerInks = ['#AD5033', '#25314D', '#6C6B3B', '#5C1F2C', '#E5C36F', '#8FA3AE', '#C27A62', '#4B5A3F']
export function Sticker({ name, color }: { name: string; color?: string }) {
  if (name.startsWith('d.')) return <DoodleSticker name={name.slice(2)} p={(themes[Number(color?.slice(1))] ?? themes[0]).ink} />
  const [d, lines, own] = stickers[name] ?? stickers.star, c = color || own, light = ['#E5C36F', '#D9A441', '#8FA3AE', '#C27A62'].includes(c)
  return <svg viewBox="-38 -38 76 76" width="100%" height="100%" aria-hidden><path d={d} transform="translate(1 1.8)" fill="#1c0f07" stroke="#1c0f07" strokeWidth="10" strokeLinejoin="round" opacity=".3" /><path d={d} fill="#F0E8D6" stroke="#F0E8D6" strokeWidth="9.500" strokeLinejoin="round" /><path d={d} fill={c} stroke="#2a150e" strokeWidth="1.400" strokeLinejoin="round" /><path d={lines} fill="none" stroke={light ? '#3a1c10' : '#F3E5C6'} strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round" opacity=".85" /></svg>
}
