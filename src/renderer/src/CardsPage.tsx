import { useState } from 'react'
import { Card } from './Card'
import { play } from './sound'
import { active, Arrow, niceDay, paper, useDesk } from './ui'

const Head = ({ children }: { children: string }) => <h1 className="title cardhead"><svg viewBox="0 0 500 90" aria-label={children}><g filter="url(#stamp)" fill="#E9D2A4"><text x="2" y="74" fontSize="84" letterSpacing="2">{children}</text></g></svg></h1>

export function CardsLeft({ out }: { out?: string }) {
  const { snap, take, punch } = useDesk(), all = active(snap), [from, setFrom] = useState(0), start = from < all.length ? from : 0, shown = all.slice(start, start + 4)
  const step = Math.min(236, 425 / Math.max(1, shown.length - 1))
  return <div className="page left dark" style={paper('cardL')}><Head>IN MY POCKET</Head>
    {all.length > 4 && <button className="hand morecards" onClick={() => { play('paper'); setFrom(start + 4 < all.length ? start + 4 : 0) }}>the others <Arrow /></button>}
    {all.length === 0 && <p className="hand blanknote">Nothing out right now, and that’s fine. The cards on the ring wait as long as you like.</p>}
    {shown.map((c, i) => <div key={c.id} className="at" style={{ left: 60 + (i % 2) * 66, top: 128 + i * step, width: 500, transform: `rotate(${c.tilt * 1.3}deg)`, visibility: out === c.id ? 'hidden' : undefined }}><Card card={c} onPunch={() => punch(c)} onOpen={() => take(c.id)} /></div>)}
  </div>
}
export function CardsRight({ out, onNew }: { out?: string; onNew: () => void }) {
  const { snap, take, wake } = useDesk(), [n, setN] = useState(0)
  const ring = [...snap.cards.filter((c) => !c.filled && c.status === 'resting'), ...snap.cards.filter((c) => c.filled).sort((a, b) => b.filled!.localeCompare(a.filled!))]
  const i = ring.length ? ((n % ring.length) + ring.length) % ring.length : 0, c = ring[i], flip = (d: number) => { play('paper'); setN(i + d) }
  return <div className="page right dark" style={paper('cardR')}><Head>KEY RING</Head>
    {[2, 1].map((k) => ring.length > k && <div key={k} className="behind" style={{ background: ring[(i + k) % ring.length].stock, transform: `rotate(${k * 5 - 1}deg)` }} />)}
    {c ? <><div className="onring" key={c.id} style={{ visibility: out === c.id ? 'hidden' : undefined }}><Card card={c} onOpen={() => take(c.id)} /></div>
      <svg className="at ringart" viewBox="0 0 130 150" aria-hidden><g fill="none"><ellipse cx="65" cy="72" rx="46" ry="60" stroke="#3b2a10" strokeWidth="13" /><ellipse cx="65" cy="72" rx="46" ry="60" stroke="#A07C3A" strokeWidth="9" /><path d="M24 48Q32 18 62 14" stroke="#E5C98A" strokeWidth="3" /></g></svg>
      <p className="hand ringnote">{c.filled ? `filled on ${niceDay(c.filled, true)}${c.enjoyed ? '' : ', the coupon is still on it'}` : 'resting'}</p>
      <div className="ringnav hand">{ring.length > 1 && <button onClick={() => flip(-1)}><Arrow back />flip back</button>}<button onClick={() => (c.filled ? take(c.id) : wake(c))}>{c.filled ? 'take it out' : 'wake it up'}</button>{ring.length > 1 && <button onClick={() => flip(1)}>flip on<Arrow /></button>}</div></>
      : <p className="hand blanknote">The ring is empty: all your cards are out.</p>}
    <button className="slip newcard" style={paper('graph')} onClick={onNew}><b className="title">A BLANK CARD</b><span className="hand">for something new</span></button>
  </div>
}
