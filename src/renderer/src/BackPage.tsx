// The back and posture routine. It remembers which day comes next, and never what was left out.
import { useState } from 'react'
import { Head } from './Collections'
import { Figure, MuscleMap, useSway } from './Figure'
import { days, minutes, sayDose } from './moves'
import { play, settings } from './sound'
import { active, Arrow, paper, useDesk } from './ui'

type Side = 'A' | 'B' | 'know'
const steps = ['the first weeks', 'when that is easy', 'later on']
function useBack() {
  const { snap, act } = useDesk(), S = snap.settings, side: Side = S['back.side'] === 'B' || S['back.side'] === 'know' ? S['back.side'] : 'A', step = Math.max(0, Math.min(2, Number(S['back.step']) || 0)), list = days[side === 'B' ? 'B' : 'A'], at = Math.max(0, Math.min(list.length - 1, Number(S['back.at']) || 0))
  const set = (key: string, value: string) => act({ t: 'set', key: 'back.' + key, value })
  return { side, step, list, at, turn: (i: number) => { play('paper'); void set('at', String(i)) }, level: (i: number) => { play('paper'); void set('step', String(i)) }, open: async (s: Side) => { play('paper'); await set('at', '0'); await set('side', s) } }
}
export function BackLeft() {
  const { side, step, list, at, turn, level, open } = useBack()
  return <div className="page left backpage" style={paper('backL')}><Head color="#7A3A26" sub="for standing tall, and one day a backpack">STRONG BACK</Head>
    <nav className="backnav hand" aria-label="Strong back">{([['A', 'day A'], ['B', 'day B'], ['know', 'good to know']] as const).map(([k, w]) => <button key={k} aria-current={side === k ? 'page' : undefined} onClick={() => void open(k)}>{w}</button>)}</nav>
    {side === 'know' ? <div className="know hand">
      <h2 className="title">HOW IT WORKS</h2><p>Three times a week is plenty, with a day of rest in between. Day A, then day B, then A again. Whenever you come back, just do the next one.</p><p>Stay with “the first weeks” until the last repeats feel easy. Most studies ran for about two months, so give it that long.</p>
      <h2 className="title">WHAT IS FINE, AND WHAT IS NOT</h2><p>Warm, tired muscles are fine, and so is being a little sore the next day.</p><p><b>Sharp, stinging or shooting pain means stop.</b> Make the movement smaller, or leave that one out.</p><p>Left out on purpose: touching the toes, sit-ups and pulling the head down. If bending forward gives a sharp pain, show a physiotherapist before you start.</p>
      <p className="urgent"><b>Get emergency help</b> for back pain with numbness around the genitals or bottom, new trouble with the toilet, or weakness or numbness in both legs.</p></div>
      : <><ol className="movelist">{list.map((m, i) => <li key={m.id}><button aria-current={i === at ? 'true' : undefined} onClick={() => turn(i)}><span className="mini"><Figure m={m} t={1} /></span><span><b className="hand">{m.name}</b><i className="hand">{sayDose(m.dose[step])}</i></span></button></li>)}</ol>
        <div className="level hand"><span>about {minutes(list, step)} minutes</span>{steps.map((s, i) => <button key={s} aria-pressed={i === step} onClick={() => level(i)}>{s}</button>)}</div></>}
  </div>
}
export function BackRight() {
  const { side } = useBack()
  return <div className="page right backpage" style={paper('backR')}>{side === 'know' ? <Know /> : <One key={side} />}</div>
}
function One() {
  const { snap, take, tell, wake } = useDesk(), { side, step, list, at, turn, open } = useBack(), m = list[at], [moving, setMoving] = useState(false), t = useSway(moving), last = at === list.length - 1
  function done() {
    const out = active(snap), rest = snap.cards.find((c) => c.series === 'back' && !c.filled && c.status === 'resting'), card = out.find((c) => c.series === 'back') ?? (rest ? undefined : out.find((c) => c.series === 'exercise')), next = side === 'A' ? 'B' : 'A'
    setMoving(false); play('stamp'); void open(next)
    tell(<><b className="title">THAT WAS DAY {side}</b><span className="hand">Next time it is day {next}.{card ? ' Does it count for today? You decide.' : ''}</span>{(card || rest) && <span className="hand asks">{card ? <button onClick={() => take(card.id)}>take out my card: {card.title}</button> : <button onClick={() => wake(rest!)}>wake up my card: {rest!.title}</button>}</span>}</>)
  }
  return <><h2 className="title movename">{m.name}</h2><p className="hand dose">{sayDose(m.dose[step])}</p>
    <div className="slip poses" style={paper('cream')}>{[0, 1].map((k) => <figure key={k}><Figure m={m} t={k ? t : 0} trail={k === 1 && !moving} label={`${m.name}: ${m.say[k]}`} /><figcaption className="hand"><b className="type">{k + 1}</b>{m.say[k]}</figcaption></figure>)}{m.seen && <span className="type seen">{m.seen}</span>}</div>
    {settings.motion && <button className="hand showme" aria-pressed={moving} onClick={() => setMoving(!moving)}>{moving ? 'hold still' : 'show me the movement'}</button>}
    <ol className="hand how">{m.how.map((h) => <li key={h}>{h}</li>)}</ol>
    <div className="musclebox"><MuscleMap m={m} /><p className="hand">{m.muscles}</p><p className="type keys">{m.work.length > 0 && <span className="w">working</span>}{m.stretch.length > 0 && <span className="s">stretching</span>}</p></div>
    <div className="slip whyslip hand" style={paper('label')}><p><b>Why:</b> {m.why}</p><p className="care"><b>Careful:</b> {m.care}</p></div>
    <div className="lessonnav hand"><button disabled={!at} onClick={() => turn(at - 1)}><Arrow back />the one before</button>{last ? <button onClick={done}>that was the whole set<Arrow /></button> : <button onClick={() => turn(at + 1)}>next: {list[at + 1].name.toLowerCase()}<Arrow /></button>}</div></>
}
const Know = () => <div className="know hand knowright">
  <h2 className="title">IN BETWEEN</h2><p>Get up for a minute every half hour or so of sitting. Your lower back likes changes more than any perfect chair.</p><p>Stand tall for half a minute, then relax. Nobody holds a perfect posture all day. Short and often is how the upper back learns it.</p><p>The roller is nice on thighs and calves before you start. Not on the lower back or the neck.</p>
  <h2 className="title">TOWARDS THE BACKPACK</h2><p>When day B feels easy, take a short walk with a light backpack, about 2 or 3 kilos. Add a kilo only when a few walks in a row felt good. Heavy things go close to your back, with the hip belt done up.</p>
  <h2 className="title">WHAT THE RESEARCH SAYS</h2><ul><li>Strengthening changed upper back and neck posture. Stretching alone did not. <i>Warneke 2024</i></li><li>Exercise improved rounded shoulders and forward heads, but less pain is not as certain. <i>Khorramroo 2026</i></li><li>It probably eases long-lasting lower back pain. <i>Hayden 2021, 249 trials</i></li><li>It is not clear that exercise changes the curve of the lower back. Some curve is normal, so strength is the goal there. <i>González-Gálvez 2019</i></li></ul></div>
