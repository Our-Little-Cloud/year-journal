// A small jointed figure that can take any pose in moves.ts, and the map of the muscles.
import { useEffect, useState } from 'react'
import type { Joint, Limb, Move, Muscle, Pose } from './moves'

type P = [number, number]
const rad = Math.PI / 180, go = ([x, y]: P, a: number, l: number): P => [x + Math.cos(a * rad) * l, y + Math.sin(a * rad) * l], mid = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], f = (p: P) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`
const BACK = 62, ARM: P = [31, 29], LEG: P = [47, 45]
const num = (a: number, b: number, t: number) => a + (b - a) * t
function blend(a: Limb, b: Limb, t: number): Limb {
  if ('a' in a && 'a' in b) return { a: mid(a.a, b.a, t), s: mid(a.s ?? [1, 1], b.s ?? [1, 1], t) }
  if ('to' in a && 'to' in b) return { to: mid(a.to, b.to, t), bend: a.bend }
  return a
}
export const between = ([a, b]: [Pose, Pose], t: number): Pose => ({ hip: mid(a.hip, b.hip, t), back: num(a.back, b.back, t), curve: num(a.curve ?? 0, b.curve ?? 0, t), head: num(a.head, b.head, t), arm: blend(a.arm, b.arm, t), arm2: blend(a.arm2, b.arm2, t), leg: blend(a.leg, b.leg, t), leg2: blend(a.leg2, b.leg2, t), foot: num(a.foot, b.foot, t), foot2: num(a.foot2 ?? a.foot, b.foot2 ?? b.foot, t) })
// Where a limb's middle and end are. For a fixed spot the knee or elbow is worked out.
function limb(from: P, l: Limb, len: P, spot: (s: P) => P): [P, P, P] {
  if ('a' in l) { const s = l.s ?? [1, 1], k = go(from, l.a[0], len[0] * s[0]); return [from, k, go(k, l.a[1], len[1] * s[1])] }
  const want = 'to' in l ? l.to : spot(l.on), dx = want[0] - from[0], dy = want[1] - from[1], full = Math.hypot(dx, dy), d = Math.min(full, len[0] + len[1] - 0.2), a = Math.atan2(dy, dx) / rad
  const turn = Math.acos(Math.max(-1, Math.min(1, (len[0] ** 2 + d ** 2 - len[1] ** 2) / (2 * len[0] * d)))) / rad
  return [from, go(from, a + turn * l.bend, len[0]), go(from, a, d)]
}
export function bones(p: Pose, front?: boolean) {
  const { hip } = p, neck = go(hip, p.back, BACK), side = p.back + 90, spot = ([t, o]: P): P => go(mid(hip, neck, t), side, o), sh = mid(hip, neck, 0.93), w = front ? 19 : 0, h = front ? 10 : 0
  const arm = limb([sh[0] - w, sh[1]], p.arm, ARM, spot), arm2 = limb([sh[0] + w, sh[1]], p.arm2, ARM, spot), leg = limb([hip[0] - h, hip[1]], p.leg, LEG, spot), leg2 = limb([hip[0] + h, hip[1]], p.leg2, LEG, spot)
  const at: Record<Joint, P> = { hip, neck, head: go(neck, p.head, 21), hand: arm[2], hand2: arm2[2], elbow: arm[1], knee: leg[1], ankle: leg[2], knee2: leg2[1] }
  return { at, arm, arm2, leg, leg2, spot, side }
}
const line = (...p: P[]) => 'M' + p.map(f).join('L'), ink = '#2A1B12', skin = '#D9A37C', shirt = '#4F7470', trousers = '#3B4658', work = '#B5432B', stretch = '#2F7FA0'
function Body({ m, p, ghost }: { m: Move; p: Pose; ghost?: boolean }) {
  const b = bones(p, m.front), { at, spot } = b, c = p.curve ?? 0, chest = spot([0.55, c]), trunk = `M${f(at.hip)}Q${f(chest)} ${f(at.neck)}`, foot = (k: P, a: number) => line(k, go(k, a, m.front ? 8 : 14))
  const tube = (d: string, w: number, color: string) => <><path d={d} strokeWidth={w + 3.4} stroke={ink} /><path d={d} strokeWidth={w} stroke={color} /></>
  if (ghost) return <g fill="none" stroke="#6E5138" strokeOpacity=".22" strokeLinecap="round" strokeLinejoin="round"><path d={trunk} strokeWidth="25" /><path d={line(...b.leg) + line(...b.leg2)} strokeWidth="13" /><path d={line(...b.arm) + line(...b.arm2)} strokeWidth="9" /><path d={line(at.head, at.head)} strokeWidth="27" /></g>
  const far = (d: string, w: number, color: string) => <g style={m.front ? undefined : { filter: 'brightness(.78)' }}>{tube(d, w, color)}</g>
  const nose = go(at.head, p.head + 90, 13), full = m.front || m.facing, face = full ? null : <path d={`M${f(go(nose, p.head, 3))}L${f(go(nose, p.head + 90, 4))}L${f(go(nose, p.head, -4))}`} fill={skin} stroke={ink} strokeWidth="1.7" />
  const bun = full ? go(at.head, p.head, 15) : go(at.head, p.head - 62, 15.5)
  const armsOver = !m.front || !m.props?.includes('wall')
  const arms = <>{m.front && tube(line(...b.arm2), 9.5, skin)}{tube(line(...b.arm), 9.5, skin)}</>
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    {!m.front && far(line(...b.arm2), 9, skin)}
    {far(foot(b.leg2[2], p.foot2 ?? p.foot), 8, '#8A5A3C')}{far(line(...b.leg2), 13.5, trousers)}
    {!armsOver && arms}
    {m.front ? <><path d={`M${f([at.neck[0] - 19, at.neck[1] + 5])}L${f([at.neck[0] + 19, at.neck[1] + 5])}L${f([at.hip[0] + 11, at.hip[1]])}L${f([at.hip[0] - 11, at.hip[1]])}Z`} stroke={ink} strokeWidth="15.400" fill={shirt} /><path d={`M${f([at.neck[0] - 19, at.neck[1] + 5])}L${f([at.neck[0] + 19, at.neck[1] + 5])}L${f([at.hip[0] + 11, at.hip[1]])}L${f([at.hip[0] - 11, at.hip[1]])}Z`} stroke={shirt} strokeWidth="12" fill={shirt} /></> : null}
    {tube(line(at.neck, at.head), 9, skin)}
    {!m.front && tube(trunk, 23, shirt)}
    {tube(foot(b.leg[2], p.foot), 8, '#8A5A3C')}{tube(line(...b.leg), 14, trousers)}
    <circle cx={bun[0]} cy={bun[1]} r="5.500" fill="#5A3524" stroke={ink} strokeWidth="1.700" />{face}<circle cx={at.head[0]} cy={at.head[1]} r="13.500" fill={skin} stroke={ink} strokeWidth="1.700" />
    {full ? <path d={`M${f(go(at.head, p.head - 88, 13))}A13 13 0 0 1 ${f(go(at.head, p.head + 88, 13))}Q${f(go(at.head, p.head + 20, 7))} ${f(go(at.head, p.head - 88, 13))}Z`} fill="#5A3524" /> : <path d={`M${f(go(at.head, p.head + 42, 13))}A13 13 0 1 0 ${f(go(at.head, p.head - 150, 13))}Q${f(go(at.head, p.head - 60, 1))} ${f(go(at.head, p.head + 42, 13))}Z`} fill="#5A3524" />}
    {m.marks.map(([from, to, s, e, out, kind], i) => { const a = at[from], z = at[to], dir = Math.atan2(z[1] - a[1], z[0] - a[0]) / rad, q = (t: number) => go(mid(a, z, t), dir + 90, out); return <path key={i} d={from === 'hip' && to === 'neck' && c ? `M${f(q(s))}Q${f(go(q((s + e) / 2), dir + 90, c * 0.5))} ${f(q(e))}` : line(q(s), q(e))} stroke={kind === 'work' ? work : stretch} strokeWidth="7" strokeOpacity=".95" /> })}
    {armsOver && arms}
    {m.props?.includes('bag') && <g stroke={ink} strokeWidth="2"><path d={`M${f([at.hand2[0] - 9, at.hand2[1] + 14])}Q${f([at.hand2[0], at.hand2[1] - 10])} ${f([at.hand2[0] + 9, at.hand2[1] + 14])}`} /><path d={`M${f([at.hand2[0] - 15, at.hand2[1] + 13])}h30l3 34h-36Z`} fill="#C08A3E" /></g>}
  </g>
}
function Props({ m, p }: { m: Move; p: Pose }) {
  const { at, spot } = bones(p, m.front), has = (x: string) => m.props?.includes(x as never)
  return <g fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round">
    {has('door') && <><path d="M276 8h20v194h-20Z" fill="#A9794A" /><path d="M276 8V202" strokeWidth="3.500" /><circle cx="276" cy="52" r="4.500" fill={ink} /></>}
    {has('wall') && !m.front && <path d="M132 -10V202M132 10l-9 9M132 34l-9 9M132 58l-9 9M132 82l-9 9" strokeWidth="2.600" />}
    {has('wall') && m.front && <path d="M66 -10H112M150 -14H196M78 30H92M206 30H232M68 78H88M212 78H236M66 112H90M210 112H236" strokeOpacity=".3" />}
    {has('roll') && <g><circle cx="116" cy="193" r="9" fill="#7F9CA3" /><path d="M116 193m-4 0a4 4 0 1 1 4 4" /></g>}
    {has('pad') && <path d={m.id === 'wlift' ? 'M126 200q14-6 36 0' : 'M116 202q24-9 46 0Z'} strokeWidth="7" stroke="#7F9CA3" />}
    {has('stick') && <><path d={line(spot([-0.18, -17]), spot([1.6, -17]))} strokeWidth="7" /><path d={line(spot([-0.18, -17]), spot([1.6, -17]))} strokeWidth="4" stroke="#D2A15E" /></>}
    {has('band') && has('door') && <path d={line(at.hand, [276, 52])} stroke="#7E2B3A" strokeWidth="4" />}
  </g>
}
const Band = ({ m, p }: { m: Move; p: Pose }) => { if (!m.front || !m.props?.includes('band')) return null; const { at } = bones(p, true); return <path d={line([at.hand[0] - 2, at.hand[1]], [at.hand2[0] + 2, at.hand2[1]])} stroke="#7E2B3A" strokeWidth="6" strokeLinecap="round" fill="none" /> }
// t 0 is the start, 1 the end. `trail` draws where the body came from.
export function Figure({ m, t, trail, label }: { m: Move; t: number; trail?: boolean; label?: string }) {
  const p = between(m.poses, t)
  return <svg viewBox={m.view ?? '40 70 220 140'} role={label ? 'img' : undefined} aria-label={label} aria-hidden={!label}>
    {!m.props?.includes('nofloor') && !m.front && <path d="M0 204H300" stroke={ink} strokeWidth="2" strokeOpacity=".65" />}
    {trail && <Body m={m} p={m.poses[0]} ghost />}<Props m={m} p={p} /><Body m={m} p={p} /><Band m={m} p={p} />
    {trail && m.follow.map((j) => <Trail key={j} m={m} j={j} />)}
  </svg>
}
function Trail({ m, j }: { m: Move; j: Joint }) {
  const dots = Array.from({ length: 13 }, (_, i) => bones(between(m.poses, i / 12), m.front).at[j]).map(([x, y]): P => [x + (m.nudge?.[0] ?? 0), y + (m.nudge?.[1] ?? 0)]), end = dots[12], a = Math.atan2(end[1] - dots[10][1], end[0] - dots[10][0]) / rad
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">{[['#F3E5C6', 6], ['#2A1B12', 2.4]].map(([c, w]) => <g key={c} stroke={c as string} strokeWidth={w}><path d={line(...dots)} strokeDasharray={w === 6 ? undefined : '5 5'} /><path d={line(go(end, a + 145, 9), end, go(end, a - 145, 9))} /></g>)}</g>
}
// Goes back and forth slowly while it is switched on.
export function useSway(on: boolean) {
  const [t, set] = useState(1)
  useEffect(() => { if (!on) { set(1); return } let id = 0; const t0 = performance.now(), step = (now: number) => { const s = ((now - t0) % 4400) / 4400, e = (x: number) => x * x * (3 - 2 * x); set(s < 0.38 ? e(s / 0.38) : s < 0.5 ? 1 : s < 0.88 ? 1 - e((s - 0.5) / 0.38) : 0); id = requestAnimationFrame(step) }; id = requestAnimationFrame(step); return () => cancelAnimationFrame(id) }, [on])
  return t
}

/* ---------- the muscle map: the right half of each shape, mirrored ---------- */
const outline = 'M0 30L6 31L7 42C14 46 26 46 31 54C36 64 36 80 38 96C41 112 43 124 45 136L39 138C36 124 32 110 29 98C27 86 26 78 25 72C24 84 21 96 20 106C20 116 24 126 25 136C26 156 24 170 22 184C23 200 20 216 18 232L21 244L8 244L9 230C8 214 7 200 8 186C7 168 4 152 2 142L0 140Z'
const backSide: Partial<Record<Muscle, string>> = { neckback: 'M0 28L6 31L6 42L0 43Z', uppertrap: 'M0 43L7 43C14 47 22 47 27 51L14 55L0 56Z', midback: 'M0 57L14 56L18 72L0 87Z', reardelt: 'M19 54C28 50 34 56 34 68L26 67Z', lats: 'M18 73L25 74C23 88 20 98 18 106L6 101L3 87Z', lowback: 'M0 88L3 89L6 102L9 123L0 124Z', glutes: 'M0 125C10 120 22 122 25 134C25 146 14 150 2 146Z', hams: 'M4 150L24 147C24 164 22 174 21 184L9 184Z', grip: 'M31 98L38 97L42 125L37 126Z' }
const frontSide: Partial<Record<Muscle, string>> = { neckfront: 'M0 31L5 32L5 44L0 45Z', chest: 'M1 54C10 50 20 50 25 56C26 67 20 74 10 74L1 72Z', abs: 'M0 78L10 78L10 117L0 126Z', sides: 'M12 78L24 76C22 92 20 104 20 116L12 120Z', hipflexor: 'M3 126L20 119L23 132L9 143Z', thighs: 'M5 148L25 134C26 156 23 170 21 181L10 183Z', grip: 'M31 98L38 97L42 125L37 126Z' }
const Side = ({ set, m, x, word }: { set: Partial<Record<Muscle, string>>; m: Move; x: number; word: string }) => <g transform={`translate(${x} 0)`}>
  {[1, -1].map((k) => <g key={k} transform={`scale(${k} 1)`} strokeLinejoin="round"><path d={outline} fill="#E4C6A0" stroke={ink} strokeWidth="1.800" /></g>)}<ellipse cy="17" rx="11" ry="14" fill="#E4C6A0" stroke={ink} strokeWidth="1.800" /><path d="M0 46V138" stroke="#E4C6A0" strokeWidth="2.400" />
  {[1, -1].map((k) => <g key={k} transform={`scale(${k} 1)`} strokeLinejoin="round">{(Object.entries(set) as [Muscle, string][]).map(([n, d]) => { const c = m.work.includes(n) ? work : m.stretch.includes(n) ? stretch : ''; return <path key={n} d={d} fill={c || '#D3AF87'} stroke={c ? ink : '#9A7450'} strokeWidth={c ? 1.3 : 0.7} /> })}</g>)}
  <text y="262" textAnchor="middle" className="type" fontSize="15" fill={ink}>{word}</text></g>
export const MuscleMap = ({ m }: { m: Move }) => <svg viewBox="0 0 206 268" role="img" aria-label={`Muscles: ${m.muscles}`}><Side set={frontSide} m={m} x={50} word="front" /><Side set={backSide} m={m} x={154} word="back" /></svg>
