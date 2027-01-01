import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { isoDay, type Action, type Kind, type Pile, type PunchCard, type Snapshot } from '../../shared/types'
import { At, InkFilters, shapes, Tape } from './art'
import { CardsLeft, CardsRight } from './CardsPage'
import { BooksLeft, BooksRight, GamesLeft, GamesRight, PassportLeft, PassportRight, ProjectsLeft, ProjectsRight } from './Collections'
import { EntryPage } from './EntryPage'
import { HomeLeft, HomeRight } from './Home'
import { CardForm, Lift } from './Lift'
import { MonthPaper, monthShown, MonthSpread } from './Months'
import { VisionSpread } from './Vision'
import { UsLeft, UsRight } from './UsTwo'
import { WorryLeft, WorryRight } from './Worry'
import { BackLeft, BackRight } from './BackPage'
import { PolishLeft, PolishRight } from './PolishPage'
import { play, settings } from './sound'
import { active, DeskContext, newMark, niceDay, pages, paper, T, type Desk, type Page, type View } from './ui'

const W = 1600, H = 940
const tabs: [string, string, string, Page][] = [
  ['Punch cards', 'Pieczątki', '#8A3B34', 'cards'], ['Polish', 'Polski', '#3D4A66', 'polish'], ['Strong back', 'Silne plecy', '#8A5A2E', 'back'], ['Passport', 'Paszport', '#5E7257', 'passport'], ['Books', 'Książki', '#5C1F2C', 'books'], ['Games', 'Gry', '#6C6B3B', 'games'], ['Projects', 'Projekty', '#25314D', 'projects'],
  ['Us two', 'My dwoje', '#AD5033', 'us'], ['Vision board', 'Mapa marzeń', '#A07C3A', 'vision'], ['Months', 'Miesiące', '#22382C', 'months'], ['Worry jar', 'Słoik zmartwień', '#7A4A30', 'worry']
]
// If one page breaks, the rest of the journal stays usable.
class Safe extends Component<{ children: ReactNode; side: 'left' | 'right' }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? <div className={`page ${this.props.side}`} style={paper(this.props.side === 'left' ? 'pageL' : 'pageR')}><p className="hand blanknote">This page could not be shown. Nothing you wrote is lost, and the other tabs still work.</p></div> : this.props.children }
}
const Bare = ({ tex, side }: { tex: string; side: 'left' | 'right' }) => <div className={`page ${side}`} style={paper(tex)} />
function useFit() {
  const calc = () => Math.min(innerWidth / W, innerHeight / H), [s, set] = useState(calc)
  useEffect(() => { const f = () => set(calc()); f(); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return s
}
function Cover({ owner, onOpen }: { owner: string; onOpen: () => void }) {
  return <button className="cover" style={paper('cloth')} onClick={onOpen} aria-label="Open the journal" autoFocus>
    <svg viewBox="0 0 720 880" aria-hidden>
      <path d="M0 0H74V880H0Z" fill="#521C29" /><image href={T('grain')} width="1430" height="884" clipPath="inset(0 1356px 0 0)" /><path d="M74 0V880" stroke="#150c0b" strokeWidth="3" /><path d="M84 0V880" stroke="#0c1812" strokeOpacity=".55" strokeWidth="7" /><path d="M66 6V874" stroke="#c98a72" strokeOpacity=".55" strokeWidth="2" strokeDasharray="12 8" />
      <g filter="url(#foil)" fill="#B98F45" textAnchor="middle"><text x="400" y="330" className="title" fontSize="262" letterSpacing="6">2027</text></g>
      <g filter="url(#ink)" fill="none" stroke="#B98F45" strokeWidth="3"><path d="M122 40H680V840H122Z" strokeWidth="4" /><path d="M131 49H671V831H131Z" strokeWidth="1.3" />
        <g transform="translate(400 432)"><circle r="54" /><circle r="47" strokeWidth="1.2" /><path d={shapes.mountain} transform="translate(0 -9) scale(1.150)" /><path d="M-34 20Q-17 14 0 20T34 20M-24 29Q-10 24 24 29" strokeWidth="2" /><path d="M-210 0H-74M74 0H210" /><path d="M-74 0l-9-7v14ZM74 0l9-7v14Z" fill="#B98F45" /></g></g>
    </svg>
    <At x={196} y={560} w={420} h={186} r={-1.6} className="slip owner" style={paper('label')}><span className="type">THIS JOURNAL BELONGS TO</span><strong className="hand" style={{ fontSize: Math.min(64, 700 / Math.max(1, owner.length)) }}>{owner}</strong></At>
    <Tape x={160} y={566} w={104} r={-34} color="#A07C3A" pattern="check" /><Tape x={556} y={696} w={100} r={-30} color="#AD5033" pattern="stripe" />
  </button>
}
const Tick = ({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: ReactNode }) =>
  <button className="tick type" role="switch" aria-checked={on} onClick={() => set(!on)}><svg viewBox="0 0 30 30" aria-hidden><path d="M4 5L25 4L26 25L5 26Z" />{on && <path d="M8 15L14 22L29 1" strokeWidth="3.600" />}</svg>{children}</button>

export function App() {
  const [snap, setSnap] = useState<Snapshot>(), [broken, setBroken] = useState('')
  useEffect(() => { window.journal.load().then(setSnap, (e: Error) => setBroken(e.message)) }, [])
  if (broken) return <p className="hand" style={{ padding: 60, fontSize: 28, color: '#f3e5c6' }}>The journal could not be read: {broken}</p>
  return snap ? <Journal snap={snap} setSnap={setSnap} /> : null
}

function Journal({ snap, setSnap }: { snap: Snapshot; setSnap: (s: Snapshot) => void }) {
  const scale = useFit(), S = snap.settings
  const [phase, setPhase] = useState<'closed' | 'opening' | 'turning' | 'open'>(S.opened ? 'open' : 'closed'), [page, setPage] = useState<Page>(pages.find((p) => p === S.page) ?? 'home'), [entry, setEntry] = useState<string>(), [turned, setTurned] = useState(0)
  const [out, setOut] = useState<string>(), [view, setView] = useState<View>('front'), [fresh, setFresh] = useState(false), [over, setOver] = useState<ReactNode>(), [slip, setSlip] = useState<ReactNode>(), [tools, setTools] = useState(false), [epoch, setEpoch] = useState(0)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, sound = S.sound !== 'off', polish = S.polishNames !== 'off', motion = S.motion ? S.motion === 'on' && !reduced : !reduced
  settings.sound = sound; settings.motion = motion
  const lifted = snap.cards.find((c) => c.id === out), slipRef = useRef<HTMLButtonElement>(null), order = useRef(0)

  const now = useRef({ snap, entry }); now.current = { snap, entry }
  const act = useCallback(async (a: Action) => {
    const n = ++order.current
    try { const s = await window.journal.act(a); if (n === order.current) setSnap(s); return s } catch (e) { setSlip(<><b className="title">THAT WAS NOT SAVED</b><span className="hand">{(e as Error).message.replace(/^.*Error: /, '')}</span></>); return undefined }
  }, [setSnap])
  const shut = () => { setOut(undefined); closeEntry(); setSlip(undefined); setTools(false); setFresh(false); setOver(undefined); setView('front') }
  useEffect(() => { const no = (e: Event) => e.preventDefault(); addEventListener('dragover', no); addEventListener('drop', no); return () => { removeEventListener('dragover', no); removeEventListener('drop', no) } }, [])
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === 'Escape') shut() }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  // Ctrl + Page Up / Page Down turns to the section before or after, Ctrl + Home goes to the home page.
  const turn = useRef((_: string) => {})
  turn.current = (k) => { if (phase !== 'open') return; const i = pages.indexOf(page), n = pages.length; go(k === 'Home' ? 'home' : pages[(i + (k === 'PageDown' ? 1 : n - 1)) % n]) }
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.ctrlKey && ['PageUp', 'PageDown', 'Home'].includes(e.key) && !(e.target as Element).closest?.('textarea, input')) { e.preventDefault(); turn.current(e.key) } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  // When something held above the book is put away, the keyboard goes back to where it was.
  const last = useRef<HTMLElement>(undefined)
  useEffect(() => { const f = (e: FocusEvent) => { if ((e.target as Element).closest?.('.book')) last.current = e.target as HTMLElement }; addEventListener('focusin', f); return () => removeEventListener('focusin', f) }, [])
  const above = !!out || fresh || !!entry || !!over || !!slip
  useEffect(() => { if (!above && last.current?.isConnected && document.activeElement === document.body) last.current.focus({ preventScroll: true }) }, [above])
  useEffect(() => { if (slip) slipRef.current?.focus() }, [slip])
  // A page that was opened but left completely empty disappears again.
  function closeEntry() {
    const e = now.current.snap.entries.find((q) => q.id === now.current.entry); setEntry(undefined)
    if (e && !e.title.trim() && !e.review.trim() && !e.next.trim() && !e.photos.length && !e.brave && !e.rating && !Object.values(e.details).some((v) => v.trim())) void act({ t: 'deleteEntry', id: e.id })
  }
  const openEntry = (id: string) => { play('paper'); setSlip(undefined); if (snap.entries.find((e) => e.id === id)?.kind !== 'mountain') setEntry(id) }
  async function create(kind: Kind, status: Pile, day = status === 'done' ? isoDay() : '') { const id = crypto.randomUUID(); play('paper'); setSlip(undefined); if (await act({ t: 'addEntry', id, kind, status, day })) setEntry(id) }
  const go = (p: Page) => { shut(); if (p === page) return; play('paper'); setPage(p); setTurned((n) => n + 1); void act({ t: 'set', key: 'page', value: p }) }
  const take = (id: string, v: View = 'front') => { play('paper'); setSlip(undefined); setView(v); setOut(id) }
  async function punch(c: PunchCard, day = isoDay()) {
    const s = await act({ t: 'punch', card: c.id, day, mark: newMark() })
    if (s?.cards.find((q) => q.id === c.id)?.filled) setTimeout(() => { setView('front'); setOut(c.id); setTimeout(() => play('stamp'), motion ? 260 : 0) }, out ? 0 : 650)
  }
  const doWake = (c: PunchCard) => { play('paper'); shut(); void act({ t: 'status', card: c.id, status: 'active' }) }
  const wake = (c: PunchCard) => { if (active(snap).length < 3) return doWake(c); setOut(undefined); setSlip(<><span className="hand">You already have {active(snap).length} cards out. One more is fine, or one of them could rest for a while.</span><span className="hand asks"><button onClick={() => doWake(c)}>wake it anyway</button><button onClick={() => setSlip(undefined)}>leave it resting</button></span></>) }
  function open() {
    if (phase !== 'closed') return
    play('paper'); void act({ t: 'set', key: 'opened', value: isoDay() })
    if (!motion) return setPhase('open')
    setPhase('opening'); setTimeout(() => setPhase('turning'), 260); setTimeout(() => setPhase('open'), 560)
  }
  const flick = (key: string, v: boolean) => void act({ t: 'set', key, value: v ? 'on' : 'off' })
  async function file(kind: 'exportAll' | 'restore') {
    const r = await window.journal[kind](); if (!r) return
    if (kind === 'restore' && r.ok) { shut(); setSnap(await window.journal.load()); setEpoch((n) => n + 1) }
    setSlip(<><b className="title">{r.ok ? (kind === 'restore' ? 'RESTORED' : 'EXPORTED') : 'THAT DID NOT WORK'}</b><span className="hand path">{r.message}</span></>)
  }
  const desk: Desk = { snap, act, go, take, tell: setSlip, punch, wake, open: openEntry, create, show: setOver }, written = snap.entries.find((e) => e.id === entry), busy = !!lifted || fresh || !!written || !!over, spread = `${page}${S[page + '.part'] ?? ''}-${epoch}`
  const [L, Rt] = { home: [<HomeLeft out={out} />, <HomeRight />], cards: [<CardsLeft out={out} />, <CardsRight out={out} onNew={() => { play('paper'); setFresh(true) }} />], polish: [<PolishLeft />, <PolishRight />], back: [<BackLeft />, <BackRight />], passport: [<PassportLeft />, <PassportRight />], books: [<BooksLeft />, <BooksRight />], games: [<GamesLeft />, <GamesRight />], projects: [<ProjectsLeft />, <ProjectsRight />], us: [<UsLeft />, <UsRight />], vision: [<Bare tex="cardstockL" side="left" />, <Bare tex="cardstockR" side="right" />], months: [<MonthPaper m={monthShown(S)} side="left" />, <MonthPaper m={monthShown(S)} side="right" />], worry: [<WorryLeft />, <WorryRight />] }[page]
  return <DeskContext.Provider value={desk}><div className={`table ${motion ? '' : 'still'}`} style={paper('table')}>
    <InkFilters />
    <div className={`stage ${phase}`} style={{ width: W, height: H, transform: `translate(-50%,-50%) scale(${scale})` }}>
      <img className="cup" src={T('cup')} alt="" />
      <div className="book" inert={busy}>
        <div className="board rightboard" style={paper('cloth')} />
        <nav className="tabs" aria-label="Sections">{tabs.map(([en, pl, color, to], i) => <button key={en} className={`tab k${i % 3}`} aria-current={to === page ? 'page' : undefined} style={{ top: 12 + i * 72, width: [142, 150, 136, 146, 139][i % 5], left: [0, 5, -3, 3, -5, 2, 6, -2, 4, 0, 3][i], transform: `rotate(${[0.5, -0.6, 0.3, -0.3, 0.7, -0.5, 0.2, 0.6, -0.7, 0.4, -0.4][i]}deg)` }} tabIndex={phase === 'open' ? 0 : -1}
          onClick={() => go(to)}><i style={{ background: `url(${T('grain')}), ${color}` }} /><span className="title">{en}</span>{polish && <small className="hand" lang="pl">{pl}</small>}</button>)}</nav>
        <div className="stack r" /><div key={'r' + spread}><Safe side="right">{Rt}</Safe></div>
        <div className={`lefthalf ${turned ? 'flipped' : ''}`} key={'l' + spread} inert={phase !== 'open'}><div className="board leftboard" style={paper('cloth')} /><div className="stack l" /><Safe side="left">{L}</Safe></div>
        {(page === 'vision' || page === 'months') && <div className={`spread ${page}`} key={'s' + spread} inert={phase !== 'open'}><Safe side="left">{page === 'vision' ? <VisionSpread /> : <MonthSpread />}</Safe></div>}
        <button className="ribbon" onClick={() => go('home')} aria-label="Ribbon bookmark: back to the home page"><svg viewBox="0 0 60 930" aria-hidden><path d="M22 0C24 200 14 420 22 640C27 760 20 850 30 926L38 912L49 921C40 850 46 760 41 640C34 420 44 200 42 0Z" fill="#5C1F2C" /><path d="M26 0C28 200 18 420 26 640C31 760 24 850 33 914M38 0C40 200 30 420 37 640C42 760 36 850 44 912" fill="none" stroke="#8d4350" strokeWidth="1.300" strokeOpacity=".8" /></svg></button>
        <button className="toolstag type" onClick={() => setTools(!tools)} aria-expanded={tools} style={paper('label')}>settings</button>
        {phase !== 'open' && phase !== 'turning' && <Cover owner={snap.about.owner} onOpen={open} />}
      </div>
      {tools && <div className="slip toolslip" style={paper('cream')}><Tick on={sound} set={(v) => flick('sound', v)}>sounds</Tick><Tick on={motion} set={(v) => flick('motion', v)}>animations</Tick><Tick on={polish} set={(v) => flick('polishNames', v)}>Polish names</Tick>
        <hr /><button className="type" onClick={() => void file('exportAll')}>Export everything</button><button className="type" onClick={() => void file('restore')}>Restore from backup</button><small className="type">{snap.lastBackup ? `last automatic backup: ${niceDay(snap.lastBackup)}` : 'a backup is made once a day'}</small><small className="type">Ctrl + Page Up or Page Down turns the pages, Esc puts things away</small></div>}
      {lifted && <Lift card={lifted} view={view} setView={setView} close={shut} />}
      {over}
      {written && <EntryPage key={written.id} e={written} close={shut} />}
      {fresh && <div className="lift" role="dialog" aria-label="A new card"><div className="dim" onClick={shut} /><CardForm card={null} done={shut} gone={shut} /></div>}
      {slip && <div className="slip pageslip" role="alertdialog" style={paper('strip')}>{slip}<button ref={slipRef} className="x" aria-label="Close this note" onClick={() => setSlip(undefined)}><svg viewBox="0 0 20 20" aria-hidden><path d="M4 5L16 16M15 4L5 16" /></svg></button></div>}
    </div>
  </div></DeskContext.Provider>
}
