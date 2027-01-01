import { createContext, useContext, useState, type CSSProperties, type ReactNode } from 'react'
import type { Action, Bridge, Entry, Kind, Pile, PunchCard, Snapshot } from '../../shared/types'

declare global { interface Window { journal: Bridge } }
const tex = import.meta.glob<string>('./assets/tex/*.webp', { eager: true, import: 'default' })
export const T = (n: string) => tex[`./assets/tex/${n}.webp`]
export const paper = (n: string): CSSProperties => ({ backgroundImage: `url(${T(n)})`, '--paper': `url(${T(n)})` }) as CSSProperties
export const pages = ['home', 'cards', 'polish', 'back', 'passport', 'books', 'games', 'projects', 'us', 'vision', 'months', 'worry'] as const
export type Page = (typeof pages)[number]
export type Desk = {
  snap: Snapshot; act: (a: Action) => Promise<Snapshot | undefined>; go: (p: Page) => void
  take: (card: string, view?: View) => void; tell: (n: ReactNode) => void; punch: (c: PunchCard, day?: string) => Promise<void>; wake: (c: PunchCard) => void
  open: (entry: string) => void; create: (kind: Kind, status: Pile, day?: string) => void
  show: (over: ReactNode) => void // something held above the open journal; undefined puts it away
}
export type View = 'front' | 'back' | 'edit'
export const DeskContext = createContext<Desk>(null!)
export const useDesk = () => useContext(DeskContext)
export const active = (s: Snapshot) => s.cards.filter((c) => c.status === 'active' && !c.filled)
export const niceDay = (d: string, long = false) => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: long ? 'long' : 'short' })
export const newMark = () => ({ x: (Math.random() - 0.5) * 7, y: (Math.random() - 0.5) * 7, r: (Math.random() - 0.5) * 26, s: 0.96 + Math.random() * 0.08 })

export const of = (s: Snapshot, kind: Kind, status?: Pile): Entry[] => s.entries.filter((e) => e.kind === kind && (!status || e.status === status))
export const target = (s: Snapshot, kind: Kind) => s.goals.find((g) => g.kind === kind)?.target ?? 0
// The journal is about 2027. What happened just before belongs to January, what comes after to December.
export const YEAR = 2027
export const monthOf = (day: string) => (day < `${YEAR}-01-01` ? 0 : day > `${YEAR}-12-31` ? 11 : Number(day.slice(5, 7)) - 1)
export const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const miesiace = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień']
export const photo = (file: string) => `photo://j/${file}`

// A line written straight onto the paper. Every keystroke is saved.
export function Write({ k, label, className = '', max = 48, lines = 0, style }: { k: string; label: string; className?: string; max?: number; lines?: number; style?: CSSProperties }) {
  const { snap, act } = useDesk(), [v, setV] = useState(snap.settings[k] ?? '')
  const p = { className: 'write hand ' + className, value: v, maxLength: max, placeholder: label, 'aria-label': label, spellCheck: false, style, onChange: (e: { target: { value: string } }) => { setV(e.target.value); void act({ t: 'set', key: k, value: e.target.value }) } }
  return lines ? <textarea rows={lines} {...p} /> : <input {...p} />
}
export const Arrow = ({ back }: { back?: boolean }) => <svg className="arrow" viewBox="0 0 60 26" aria-hidden style={back ? { transform: 'scaleX(-1)' } : undefined}><path d="M3 15Q28 9 55 13M42 3L56 13L41 23" /></svg>
