// A card in the hand: front, back (dates and notes) and the order form for changing it.
import { useEffect, useRef, useState } from 'react'
import { isoDay, type CardFields, type PunchCard, type Tool } from '../../shared/types'
import { shapes } from './art'
import { Card, inkOf, stocks } from './Card'
import { play, settings } from './sound'
import { niceDay, paper, T, useDesk, type View } from './ui'

export function Lift({ card, view, setView, close }: { card: PunchCard; view: View; setView: (v: View) => void; close: () => void }) {
  const { act, punch, take, wake } = useDesk(), back = useRef<HTMLButtonElement>(null), last = card.punches.at(-1), full = !!card.filled, mayUndo = !card.hasNext && !card.enjoyed
  useEffect(() => back.current?.focus(), [card.id])
  if (view === 'edit') return <div className="lift" role="dialog" aria-label={`Change the ${card.title} card`}><div className="dim" onClick={() => setView('front')} /><CardForm card={card} done={() => setView('front')} gone={close} /></div>
  async function nextCard(size: number, change = false) {
    const s = await act({ t: 'nextCard', card: card.id, size }), n = s?.cards.find((c) => c.series === card.series && c.no === card.no + 1 && !c.filled)
    play('paper'); if (n) take(n.id, change ? 'edit' : 'front'); else close()
  }
  const bigger = card.size < 8 ? 8 : card.size < 10 ? 10 : 0
  return <div className="lift" role="dialog" aria-label={`${card.title} card`}><div className="dim" onClick={close} />
    {full && view === 'front' && <Coupon card={card} onTear={() => void act({ t: 'enjoy', card: card.id, day: isoDay() })} />}
    <div className="held" key={card.id}>{view === 'back' ? <Back card={card} mayUndo={mayUndo} /> : <Card big card={card} onPunch={card.status === 'active' && !full ? () => punch(card) : undefined} />}</div>
    {full && !card.hasNext && view === 'front' && <div className="slip nextcard hand" style={paper('label')}><b className="type">THE NEXT CARD</b><button onClick={() => void nextCard(card.size)}>the same size, {card.size}</button>{bigger > 0 && <button onClick={() => void nextCard(bigger)}>a bit bigger, {bigger}</button>}<button onClick={() => void nextCard(card.size, true)}>something else</button></div>}
    <div className="slip actions hand" style={paper('strip')}><button ref={back} onClick={() => { play('paper'); close() }}>put it back</button>
      {last && mayUndo && <button onClick={() => void act({ t: 'unpunch', punch: last.id })}>undo the last one</button>}
      <button onClick={() => { play('paper'); setView(view === 'back' ? 'front' : 'back') }}>turn it over</button>
      {!full && <button onClick={() => setView('edit')}>change it</button>}
      {!full && (card.status === 'active' ? <button onClick={() => { void act({ t: 'status', card: card.id, status: 'resting' }); play('paper'); close() }}>let it rest</button> : <button onClick={() => wake(card)}>wake it up</button>)}</div>
  </div>
}

function Back({ card, mayUndo }: { card: PunchCard; mayUndo: boolean }) {
  const { act, punch } = useDesk(), [day, setDay] = useState(isoDay()), ink = inkOf(card.stock).ink, open = card.status === 'active' && !card.filled
  return <div className="back" style={{ backgroundColor: card.stock, backgroundImage: `url(${T('grain')})`, color: '#2b1d15' }}>
    <div className="backhead" style={{ borderColor: ink, color: ink }}><b className="title">{card.title.toUpperCase()}</b>
      {open && <form className="type" onSubmit={(e) => { e.preventDefault(); if (day && day <= isoDay()) { play(card.tool === 'stamp' ? 'stamp' : 'punch'); void punch(card, day) } }}><label>for an earlier day <input type="date" value={day} max={isoDay()} required onChange={(e) => setDay(e.target.value)} /></label><button>punch it in</button></form>}</div>
    {card.punches.length === 0 && <p className="hand none">The back is blank for now. Dates and notes end up here.</p>}
    <ol className={card.size > 6 ? 'two' : ''}>{card.punches.map((p) => <li key={p.id} style={{ borderColor: ink + '66' }}><span className="type">{niceDay(p.day)}</span><Note id={p.id} text={p.note} />{mayUndo && <button aria-label={`Remove the one from ${niceDay(p.day)}`} title="remove" onClick={() => void act({ t: 'unpunch', punch: p.id })}><svg viewBox="0 0 20 20" aria-hidden><path d="M4 5L16 16M15 4L5 16" /></svg></button>}</li>)}</ol>
  </div>
}
function Note({ id, text }: { id: string; text: string }) {
  const { act } = useDesk(), [v, setV] = useState(text)
  return <input className="write hand" value={v} maxLength={200} placeholder="a short note" aria-label="Note" spellCheck={false} onChange={(e) => { setV(e.target.value); void act({ t: 'note', punch: id, note: e.target.value }) }} />
}

function Coupon({ card, onTear }: { card: PunchCard; onTear: () => void }) {
  const ref = useRef<HTMLDivElement>(null), torn = useRef(false)
  function tear() {
    if (torn.current) return
    torn.current = true; play('tear')
    if (!settings.motion) return onTear()
    ref.current!.animate([{ transform: 'rotate(0)', offset: 0 }, { transform: 'rotate(5deg) translateY(10px)', offset: 0.35 }, { transform: 'rotate(16deg) translate(60px, 520px)' }], { duration: 760, easing: 'ease-in', fill: 'forwards' }).onfinish = onTear
  }
  if (card.enjoyed) return <div className="coupon gone" style={paper('strip')}><p className="hand">enjoyed on {niceDay(card.enjoyed, true)}</p></div>
  return <div className="coupon" ref={ref}><svg viewBox="0 0 640 190" aria-hidden><path d={`M4 6${Array.from({ length: 32 }, (_, i) => `l10 ${i % 2 ? -5 : 5}l9.700 0`).join('')}L634 184H6Z`} fill="#E3CF9E" /><image href={T('grain')} width="640" height="190" preserveAspectRatio="xMidYMid slice" clipPath="inset(9px 8px 6px 6px)" /><g filter="url(#ink)" fill="none" stroke="#22382C"><path d="M22 26H618V170H22Z" strokeWidth="4" /><path d="M30 34H610V162H30Z" strokeWidth="1.300" /></g></svg>
    <span className="type">GOOD FOR ONE</span><strong className="hand" style={{ fontSize: Math.min(31, 1080 / Math.max(1, card.reward.length)) }}>{card.reward || 'treat of my choice'}</strong><button className="type" onClick={tear}>tear off when enjoyed</button></div>
}

const groups = ['Café treat', 'Something small', 'Guilt-free time', 'An outing']
const blank: CardFields = { title: '', counts: '', rhythm: 'about 3 a week, any days', reward: '', size: 5, tool: 'hole', shape: 'cup', stock: '#DDB65F' }
export function CardForm({ card, done, gone }: { card: PunchCard | null; done: () => void; gone: () => void }) {
  const { act, snap } = useDesk(), [f, setF] = useState<CardFields>(card ?? blank), [sure, setSure] = useState(false), [grp, setGrp] = useState(groups[0])
  const set = <K extends keyof CardFields>(k: K, v: CardFields[K]) => setF((o) => ({ ...o, [k]: v })), used = card?.punches.length ?? 0
  const field = (k: 'title' | 'counts' | 'rhythm' | 'reward', label: string, max: number) => <label><span className="type">{label}</span><input className="write hand" value={f[k]} maxLength={max} autoFocus={k === 'title' && !card} required={k === 'title'} onChange={(e) => set(k, e.target.value)} /></label>
  async function save(e: React.FormEvent) { e.preventDefault(); const { title, counts, rhythm, reward, size, tool, shape, stock } = f; if (await act({ t: 'saveCard', id: card?.id ?? null, fields: { title, counts, rhythm, reward, size, tool, shape, stock } })) { play('paper'); done() } }
  const known = snap.rewards.some((r) => r.text === f.reward.trim())
  return <form className="slip orderform" style={paper('cream')} onSubmit={(e) => void save(e)}>
    <div className="fields"><h2 className="title">{card ? 'CHANGE THIS CARD' : 'A NEW CARD'}</h2>
      {field('title', 'what it is for', 28)}{field('counts', 'this already counts', 60)}{field('rhythm', 'a relaxed rhythm', 26)}{field('reward', 'when it’s full', 60)}
      <fieldset className="ideas"><legend className="type">reward ideas</legend><div className="groups type">{groups.map((g) => <button type="button" key={g} aria-pressed={g === grp} onClick={() => setGrp(g)}>{g}</button>)}</div>
        <ul className="hand">{snap.rewards.filter((r) => r.grp === grp).map((r) => <li key={r.id}><button type="button" onClick={() => set('reward', r.text)}>{r.text}</button><button type="button" className="x" aria-label={`Remove the idea ${r.text}`} onClick={() => void act({ t: 'deleteReward', id: r.id })}><svg viewBox="0 0 20 20" aria-hidden><path d="M4 5L16 16M15 4L5 16" /></svg></button></li>)}
          {f.reward.trim() && !known && <li><button type="button" onClick={() => void act({ t: 'addReward', grp, text: f.reward })}>+ keep “{f.reward.trim()}” here</button></li>}</ul></fieldset></div>
    <div className="looks"><Card card={{ ...f, title: f.title || 'My card', no: card?.no ?? 1, filled: null, punches: card?.punches ?? [{ id: 'a', day: '', note: '', x: 1, y: -2, r: -6, s: 1 }] }} />
      <fieldset className="type"><legend>marked with</legend>{([['hole', 'hole punch'], ['stamp', 'ink stamp'], ['sticker', 'sticker']] as [Tool, string][]).map(([t, n]) => <button type="button" key={t} aria-pressed={f.tool === t} onClick={() => set('tool', t)}>{n}</button>)}</fieldset>
      <fieldset><legend className="type">shape</legend>{Object.entries(shapes).map(([n, d]) => <button type="button" className="pick" key={n} aria-label={n} aria-pressed={f.shape === n} onClick={() => set('shape', n)}><svg viewBox="-34 -34 68 68" aria-hidden><path d={d} fill={f.shape === n ? '#5C1F2C' : 'none'} stroke="#5C1F2C" strokeWidth="2.600" /></svg></button>)}</fieldset>
      <fieldset><legend className="type">card stock</legend>{Object.entries(stocks).map(([c, s]) => <button type="button" className="pick swatch" key={c} aria-label={s.name} aria-pressed={f.stock === c} style={{ background: c }} onClick={() => set('stock', c)} />)}</fieldset>
      <fieldset className="type"><legend>how many</legend>{[3, 5, 8, 10, 12].filter((n) => n >= used).map((n) => <button type="button" key={n} aria-pressed={f.size === n} onClick={() => set('size', n)}>{n}</button>)}</fieldset></div>
    <div className="foot hand"><button>keep it</button><button type="button" onClick={done}>never mind</button>{card && <button type="button" onClick={() => { if (!sure) return setSure(true); void act({ t: 'deleteCard', card: card.id }); play('tear'); gone() }}>{sure ? 'yes, throw it away for good' : 'throw this card away'}</button>}</div>
  </form>
}
