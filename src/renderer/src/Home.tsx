import { At, PassportStamp, Sprig, Tape } from './art'
import type { Entry } from '../../shared/types'
import { Card } from './Card'
import { Line, useEntry } from './EntryPage'
import { lessons } from './lessons'
import { Clip, front, Picture, usePictures } from './pictures'
import { active, niceDay, of, paper, T, useDesk, Write } from './ui'

function Calendar({ now }: { now: Date }) {
  const y = now.getFullYear(), m = now.getMonth(), lead = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate()
  return <div className="cal type">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <b key={i}>{d}</b>)}{Array.from({ length: lead }, (_, i) => <i key={i} />)}
    {Array.from({ length: n }, (_, i) => <span key={i}>{i + 1}{i + 1 === now.getDate() && <svg viewBox="0 0 40 34" aria-label="today"><path d="M31 6C18-2 3 5 4 18C5 31 28 34 35 22C40 11 27 1 13 5" /></svg>}</span>)}</div>
}
export function HomeLeft({ out }: { out?: string }) {
  const { snap, take, punch, go } = useDesk(), now = new Date(), all = active(snap), few = all.length <= 2, shown = all.slice(0, 3)
  const month = now.toLocaleDateString('en-GB', { month: 'long' }).toUpperCase(), ym = `${now.getFullYear()}-${now.getMonth() + 1}`
  return <div className="page left" style={paper('pageL')}>
    <h1 className="title month"><svg viewBox="0 0 360 120" aria-label={`${month} ${now.getFullYear()}`}><g filter="url(#stamp)" fill="#25314D"><text x="2" y="104" fontSize={Math.min(126, 880 / month.length)} letterSpacing="2">{month}</text></g></svg></h1>
    <Write k={`note.${ym}`} label="a line or two about this month" className="aside" lines={2} max={70} />
    <At x={412} y={34} w={236} h={218} r={2.2} className="slip" style={paper('cream')}><Calendar now={now} /></At>
    <Tape x={478} y={16} w={104} r={-2} color="#6C6B3B" pattern="check" />
    {shown.map((c, i) => <div key={c.id} className="tucked" style={{ width: few ? 594 : 412, left: few ? 48 : 40 + i * 104, top: few ? 262 + (2 - shown.length + i) * 170 : 262 + i * 114, transform: `rotate(${c.tilt}deg)`, visibility: out === c.id ? 'hidden' : undefined }}><Card card={c} onPunch={() => punch(c)} onOpen={() => take(c.id)} /></div>)}
    {all.length === 0 && <button className="hand emptypocket" onClick={() => go('cards')}>The pocket is empty. Pick a card from the key ring when you feel like it.</button>}
    <div className="pocket" style={paper('pocket')}><svg viewBox="0 0 626 232" aria-hidden><path d="M12 6V218H614V6" fill="none" stroke="#D9C08C" strokeWidth="2.6" strokeDasharray="11 7" strokeLinecap="round" /><path d="M0 1H626" stroke="#8d95a8" strokeOpacity=".5" strokeWidth="2" /></svg>
      {all.length > 3 && <button className="hand more" onClick={() => go('cards')}>and {all.length - 3} more</button>}</div>
    <At x={92} y={664} w={512} h={122} r={-1.1} className="slip strip" style={paper('strip')}><span className="type">THE NEXT SMALL THING</span><Write k="next" label="one small thing" /></At>
    <Tape x={66} y={668} w={88} r={-38} color="#AD5033" pattern="stripe" />
  </div>
}
// Two pictures: ones chosen for this page first, then the newest from the other pages.
function HomePhoto({ i, x, y, w, r }: { i: number; x: number; y: number; w: number; r: number }) {
  const { snap, open, act } = useDesk(), { pick } = usePictures(), own = snap.entries.find((e) => e.id === 'home')?.photos ?? []
  const others = snap.entries.filter((e) => e.kind !== 'home' && e.kind !== 'mountain' && e.photos.length).reverse(), e = own[i] ? undefined : others[i - own.length], p = own[i] ?? (e && front(e))
  return <div className="at polaroid homephoto" style={{ ...paper('polaroid'), left: x, top: y, width: w, height: w * 1.2, transform: `rotate(${r}deg)`, padding: w * 0.066 }}>
    <button aria-label={e ? `Open ${e.title}` : 'Choose a picture'} onClick={async () => { if (e) return open(e.id); const before = own[i]?.id; await pick('home', false); if (before) { const s = await window.journal.load(); if ((s.entries.find((q) => q.id === 'home')?.photos.length ?? 0) > own.length) await act({ t: 'deletePhoto', id: before }) } }}>{p ? <Picture p={p} alt={p.caption} key={p.id} /> : <div className="film" style={paper('grain')}><span className="hand">click to choose<br />a picture</span></div>}</button>
    {p && !e ? <Line key={p.id} value={p.caption} save={(caption) => void act({ t: 'editPhoto', id: p.id, patch: { caption } })} label="a caption" max={24} /> : <span className="hand">{p ? (p.caption || e?.title || '').slice(0, 24) : ''}</span>}</div>
}
function Reading({ e }: { e?: Entry }) {
  const { open, create } = useDesk(), save = useEntry(e ?? ({ id: '' } as Entry))
  return <><div className="type head"><b>NOW READING</b></div>{e ? <><button className="hand name" style={{ fontSize: Math.min(36, 640 / Math.max(1, e.title.length)) }} onClick={() => open(e.id)}>{e.title || 'no name yet'}</button><p className="hand by">{e.details.author || '\u00a0'}</p>
    <div className="type rows"><span>started</span><Line value={e.details.started ?? ''} save={(started) => save({ details: { started } })} label="when" max={24} /><span>page</span><Line value={e.details.page ?? ''} save={(page) => save({ details: { page } })} label="how far" max={24} /></div></> : <button className="hand choose" onClick={() => create('book', 'now')}>+ write down a book</button>}</>
}
function Playing({ e }: { e?: Entry }) {
  const { open, create } = useDesk(), save = useEntry(e ?? ({ id: '' } as Entry))
  return <><div className="type head"><b>NOW PLAYING</b></div>{e ? <><button className="hand name" style={{ fontSize: Math.min(29, 400 / Math.max(1, e.title.length)) }} onClick={() => open(e.id)}>{e.title || 'no name yet'}</button><p className="type small">next small step</p><Line value={e.next} save={(next) => save({ next })} label="one line" lines={2} max={120} /></> : <button className="hand choose" onClick={() => create('game', 'now')}>+ write down a game</button>}</>
}

export function HomeRight() {
  const { snap, go, open } = useDesk(), now = new Date(), plan = of(snap, 'date', 'now')[0], name = plan ? (plan.title.length > 26 ? plan.title.slice(0, 25).trimEnd() + '…' : plan.title || 'a plan').toUpperCase() : snap.about.town.toUpperCase(), finished = [...snap.cards.filter((c) => c.filled).map((c) => ({ name: c.title, line: 'PAID IN FULL', day: c.filled! })), ...snap.entries.filter((e) => e.status === 'done' && e.day && e.title && e.kind !== 'home').map((e) => ({ name: e.title, line: { place: 'NEW PLACE', hike: 'HIKE', mountain: 'MOUNTAINS', book: 'BOOK READ', game: 'GAME DONE', electronics: 'IT WORKS', code: 'IT WORKS', date: 'US TWO', home: '' }[e.kind], day: e.day }))], done = finished.sort((a, b) => b.day.localeCompare(a.day))[0], book = of(snap, 'book', 'now').at(-1), game = of(snap, 'game', 'now').at(-1)
  const seed = Math.floor(now.getTime() / 864e5), first = lessons.flatMap((l) => l.items.map(([pl, , en]) => ({ pl, en }))), pool = snap.words.length >= 5 ? snap.words : first.slice(0, 10), word = pool[seed % pool.length]
  return <div className="page right" style={paper('pageR')}>
    <At x={36} y={48} w={372} h={290} r={-3} className="slip" style={paper('burg')} />
    <At x={420} y={214} w={240} h={308} r={3.5} className="slip" style={paper('graph')} />
    <At x={420} y={590} w={262} h={262} style={{ ...paper('ring'), backgroundSize: '100% 100%', mixBlendMode: 'multiply' }} />
    <At x={520} y={160} w={96} r={52}><Sprig /></At>
    <HomePhoto i={0} x={60} y={70} w={242} r={-4.5} /><HomePhoto i={1} x={284} y={98} w={226} r={3.4} />
    <Tape x={132} y={52} w={96} r={-7} color="#A07C3A" pattern="dot" /><Tape x={356} y={80} w={92} r={5} color="#4B5A3F" />
    {done && <At x={494} y={36} w={176} r={8}><PassportStamp place={done.name.toUpperCase()} line={done.line} date={niceDay(done.day).toUpperCase()} /></At>}
    <button className="at wordnote" onClick={() => go('polish')}><span className="type">SŁÓWKO</span><b className="hand" lang="pl" style={{ fontSize: Math.min(34, 420 / word.pl.length + 8) }}>{word.pl}</b><span className="hand">{word.en}</span></button>
    <At x={40} y={424} w={392} h={276} r={-1.6} className="slip library" style={paper('cream')}><Reading key={book?.id} e={book} /></At>
    <Tape x={24} y={420} w={76} r={-42} color="#5C1F2C" pattern="stripe" />
    <At x={402} y={552} w={256} h={210} r={2.6} className="slip game" style={paper('label')}><Playing key={game?.id} e={game} /></At>
    <div className="at" style={{ left: 596, top: 528, transform: 'rotate(6deg)' }}><Clip /></div>
    <button className="at ticket" style={{ left: 58, top: 722, transform: 'rotate(1.700deg)' }} aria-label={plan ? `Us two: ${plan.title}` : 'Us two'} onClick={() => (plan ? open(plan.id) : go('us'))}><svg width="330" height="104" viewBox="0 0 330 104" aria-hidden>
      <path d="M2 2H232A10 10 0 0 0 252 2H328V102H252A10 10 0 0 0 232 102H2V90L7 84L2 78L7 72L2 66L7 60L2 54L7 48L2 42L7 36L2 30L7 24L2 18L7 12Z" fill="#B65C3C" /><image href={T('grain')} width="330" height="104" preserveAspectRatio="xMidYMid slice" clipPath="inset(3px 2px 3px 7px)" />
      <g filter="url(#ink)" fill="#2A150E"><path d="M18 12H228V92H18ZM21 15V89H225V15Z" fillRule="evenodd" /><path d="M242 14V92" stroke="#2A150E" strokeWidth="2" strokeDasharray="4 5" /><text x="123" y="58" textAnchor="middle" className="title" fontSize={Math.min(44, 480 / name.length)} letterSpacing={plan ? 1 : 3}>{name}</text><text x="123" y="79" textAnchor="middle" className="type" fontSize="16" fontWeight="700">{plan ? 'US TWO · PLANNED' : 'SOMEWHERE NEW · 2027'}</text>
        <text transform="translate(296 53) rotate(-90)" textAnchor="middle" className="title" fontSize="23" letterSpacing="1.500">{plan ? 'ADMIT TWO' : 'ADMIT ONE'}</text></g></svg></button>
  </div>
}
