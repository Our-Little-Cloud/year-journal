// The same board or month without tools, drawn in a hidden window for saving as a picture.
import { useEffect, useState } from 'react'
import type { Snapshot } from '../../shared/types'
import { InkFilters } from './art'
import { merge, Still } from './Board'
import { collect, MONTH, MonthUnder } from './Months'
import { settings } from './sound'
import { DeskContext, paper, type Desk } from './ui'
import { VISION } from './Vision'

const load = (src: string) => new Promise<void>((ok) => { const i = new Image(); i.onload = i.onerror = () => ok(); i.src = src })
export function Print({ what }: { what: URLSearchParams }) {
  const [snap, setSnap] = useState<Snapshot>(), [ready, setReady] = useState(false), vision = what.get('print') === 'vision', m = Number(what.get('m')) || 0
  useEffect(() => { settings.sound = settings.motion = false; void document.fonts.load('40px Kalam', 'ąż').then(() => Promise.all(['40px "League Gothic"', '16px "Courier Prime"', '700 16px "Courier Prime"'].map((f) => document.fonts.load(f, 'ąż')))).then(() => window.journal.load()).then(setSnap) }, [])
  useEffect(() => {
    if (!snap) return
    // Wait for every picture and every paper before the photo is taken.
    const papers = [...document.querySelectorAll<HTMLElement>('[style]')].flatMap((e) => [...`${e.style.backgroundImage} ${e.style.getPropertyValue('--paper')}`.matchAll(/url\("?([^")]+)"?\)/g)].map((q) => q[1])), svg = [...document.querySelectorAll('image')].map((i) => i.getAttribute('href')!)
    const pics = [...document.images].map((i) => { i.loading = 'eager'; return i.complete ? undefined : new Promise((ok) => { i.addEventListener('load', ok); i.addEventListener('error', () => setTimeout(ok, 300)) }) })
    void Promise.all([...new Set([...papers, ...svg])].map(load)).then(() => Promise.all(pics)).then(() => setTimeout(() => setReady(true), 120))
  }, [snap])
  if (!snap) return null
  const desk = { snap, act: async () => undefined } as unknown as Desk, board = vision ? 'vision' : `month-${m}`, { list, info } = merge(board, snap.bits.filter((b) => b.board === board), vision ? [] : collect(snap, m)), [w, h] = vision ? VISION : MONTH, k = vision ? 1 : 1.6
  return <DeskContext.Provider value={desk}><InkFilters /><div className="printing still" data-ready={ready || undefined} style={{ width: w, height: vision ? h : 860, transform: `scale(${k})`, transformOrigin: '0 0', position: 'absolute', left: 0, top: 0, overflow: 'hidden', ...(vision ? { ...paper('cork'), backgroundSize: '100% 100%' } : {}) }}>
    {!vision && <><div className="page" style={{ ...paper('albumL'), left: 0, top: 0 }} /><div className="page" style={{ ...paper('albumR'), left: 689, top: 0 }} /></>}<div style={{ position: 'absolute', inset: 0, top: vision ? 0 : 42 }}>{!vision && <MonthUnder m={m} />}<Still list={list} info={info} /></div></div></DeskContext.Provider>
}
