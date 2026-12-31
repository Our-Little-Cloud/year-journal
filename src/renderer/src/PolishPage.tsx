import { useEffect, useMemo, useRef, useState } from 'react'
import { isoDay, type Word } from '../../shared/types'
import { Doodle } from './doodles'
import { plain, story, type Ask, type Frame } from './story'
import { themes } from './themes'
import { play, settings } from './sound'
import { active, Arrow, niceDay, paper, useDesk } from './ui'

// Uses only a Polish voice installed in Windows, so it stays offline.
function useVoice() {
  const { tell } = useDesk(), find = () => speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('pl') && v.localService), [voice, setVoice] = useState(find)
  useEffect(() => { const f = () => setVoice(find()); speechSynthesis.addEventListener('voiceschanged', f); return () => speechSynthesis.removeEventListener('voiceschanged', f) }, [])
  // Several lines are read one after another.
  return Object.assign((...texts: string[]) => {
    if (!settings.sound) return tell(<span className="hand">Sounds are switched off. You can turn them on under “settings”.</span>)
    if (!voice) return tell(<><b className="title">NO POLISH VOICE YET</b><span className="hand">Windows can add one for free: Settings, Time &amp; language, Speech, Add voices, Polish. Then open the journal again.</span></>)
    speechSynthesis.cancel()
    for (const t of texts) { const u = new SpeechSynthesisUtterance(plain(t).replace('…', '')); u.voice = voice; u.lang = voice.lang; u.rate = 0.85; speechSynthesis.speak(u) }
  }, { ready: !!voice && settings.sound })
}
const Ear = ({ text, hear }: { text: string; hear: (t: string) => void }) => <button className="ear" aria-label={`Hear ${text}`} title="hear it" onClick={() => hear(text)}><svg viewBox="0 0 34 30" aria-hidden><path d="M3 11L10 10L18 3L19 27L10 20L3 20ZM23 10Q28 15 23 21M27 5Q36 15 27 26" /></svg></button>

type Hear = ReturnType<typeof useVoice>
const chapterNow = (s: Record<string, string>) => { const n = Number(s['polish.chapter']); return Number.isInteger(n) && story[n] ? n : 0 }
const Marked = ({ text }: { text: string }) => <>{text.split('*').map((t, i) => (i % 2 ? <mark key={i}>{t}</mark> : t))}</>

/* ---------- the left page: the story ---------- */
export function PolishLeft() {
  const { snap, act } = useDesk(), hear = useVoice(), n = chapterNow(snap.settings), c = story[n], at = Math.max(0, Math.min(c.scenes.length - 1, Number(snap.settings['polish.scene']) || 0)), scene = c.scenes[at], [shown, setShown] = useState<number[]>([]), all = shown.length === scene.lines.length, said = snap.settings[`polish.said.${n}`]
  useEffect(() => { setShown([]); return () => speechSynthesis.cancel() }, [n, at])
  const go = async (ch: number, sc: number) => { play('paper'); if (ch !== n) await act({ t: 'set', key: 'polish.scene', value: String(sc) }); await act(ch !== n ? { t: 'set', key: 'polish.chapter', value: String(ch) } : { t: 'set', key: 'polish.scene', value: String(sc) }) }
  const first = n === 0 && at === 0, last = n === story.length - 1 && at === c.scenes.length - 1
  return <div className="page left lined" style={paper('ruledL')}>
    <nav className="chapters type" aria-label="Chapters">{story.map((q, k) => <button key={k} aria-label={`Chapter ${k + 1}: ${q.en}`} title={q.en} aria-current={k === n ? 'page' : undefined} onClick={() => void go(k, 0)}>{k + 1}</button>)}</nav>
    <h1 className="title chaptertitle" lang="pl" style={{ fontSize: Math.min(62, 1000 / c.title.length) }}>{c.title}</h1><p className="hand chapteren">{c.en}</p><div className="chapterart"><Doodle name={c.doodle} p={themes[10].ink} size={88} /></div>
    <div className="scene"><p className="hand sceneset">{scene.set}</p>
      <ol>{scene.lines.map(([who, pl, en], i) => <li key={`${n}${at}${i}`}><span className="type who">{who}</span><button className="hand say" aria-expanded={shown.includes(i)} title="click for the English" onClick={() => setShown(shown.includes(i) ? shown.filter((x) => x !== i) : [...shown, i])}><span lang="pl">{pl}</span>{shown.includes(i) && <i>{en}</i>}</button><Ear text={pl} hear={hear} /></li>)}</ol></div>
    <div className="scenetools hand"><button onClick={() => setShown(all ? [] : scene.lines.map((_, i) => i))}>{all ? 'hide the English' : 'show the English'}</button><button onClick={() => hear(...scene.lines.map((l) => l[1]))}>read it to me</button>
      <button className="saidit" aria-pressed={!!said} onClick={() => { play('stamp'); void act({ t: 'set', key: `polish.said.${n}`, value: said ? '' : isoDay() }) }}>{said ? 'I used this for real' : 'I used this for real?'}</button></div>
    {said && <div className="saidstamp" aria-hidden><svg viewBox="0 0 170 74"><g filter="url(#stamp)" fill="none" stroke="#8E3A22"><path d="M5 7H165V67H5Z" strokeWidth="4" /><g fill="#8E3A22" stroke="none" textAnchor="middle"><text className="title" x="85" y="38" fontSize="29" letterSpacing="1.500">NAPRAWDĘ!</text><text className="type" x="85" y="58" fontSize="16" fontWeight="700">{niceDay(said).toUpperCase()}</text></g></g></svg></div>}
    <div className="lessonnav hand"><button disabled={first} onClick={() => void (at ? go(n, at - 1) : go(n - 1, story[n - 1].scenes.length - 1))}><Arrow back />back</button><button disabled={last} onClick={() => void (at < c.scenes.length - 1 ? go(n, at + 1) : go(n + 1, 0))}>{at < c.scenes.length - 1 ? 'read on' : 'next chapter'}<Arrow /></button></div>
  </div>
}

/* ---------- the right page ---------- */
const sides = [['asks', 'they might say'], ['mine', 'make it mine'], ['turn', 'my turn'], ['words', 'my words']] as const
export function PolishRight() {
  const { snap, act } = useDesk(), hear = useVoice(), n = chapterNow(snap.settings), side = sides.find(([k]) => k === snap.settings['polish.side'])?.[0] ?? 'asks'
  return <div className="page right lined" style={paper('ruledR')}><nav className="polishnav hand" aria-label="Polish">{sides.map(([k, label]) => <button key={k} aria-current={k === side ? 'page' : undefined} onClick={() => { play('paper'); void act({ t: 'set', key: 'polish.side', value: k }) }}>{label}</button>)}</nav>
    {side === 'asks' ? <Asks key={n} list={story[n].asks} hear={hear} /> : side === 'mine' ? <Mine key={n} n={n} hear={hear} /> : side === 'turn' ? <Turn key={n} n={n} hear={hear} /> : <Words hear={hear} />}</div>
}
function useKeep() { const { snap, act } = useDesk(), have = new Set(snap.words.map((w) => w.pl)); return { has: (pl: string) => have.has(pl), keep: (words: { pl: string; en: string }[]) => { play('stamp'); void act({ t: 'addWords', words }) } } }
// What people say to you, in several versions, and what you can answer.
function Asks({ list, hear }: { list: Ask[]; hear: Hear }) {
  const [open, setOpen] = useState(0), { has, keep } = useKeep()
  return <div className="asklist">{list.map((a, i) => <section key={a.gist} className={i === open ? 'open' : ''}><button className="hand gist" aria-expanded={i === open} onClick={() => { play('paper'); setOpen(i === open ? -1 : i) }}>{a.gist}</button>
    {i === open && <><span className="type mini">you might hear</span><ul>{a.says.map(([pl, en]) => <li key={pl}><Ear text={plain(pl)} hear={hear} /><b className="hand" lang="pl"><Marked text={pl} /></b><i className="hand">{en}</i></li>)}</ul><p className="hand listen">{a.listen}</p>
      <span className="type mini">you can say</span><ul className="answers">{a.answers.map(([pl, en]) => <li key={pl}><Ear text={pl} hear={hear} /><b className="hand" lang="pl">{pl}</b><i className="hand">{en}</i></li>)}</ul>
      {a.answers.every(([pl]) => has(pl)) ? <span className="hand kept">these are in my words</span> : <button className="hand kept under" onClick={() => keep(a.answers.map(([pl, en]) => ({ pl, en })))}>keep these in my words</button>}</>}</section>)}
    {list.some((a) => a.says.some(([pl]) => /\bpani\b/.test(pl))) && <p className="hand panpani">To a man they say pan instead of pani.</p>}</div>
}
// One sentence with parts that can be swapped. The endings are always right.
const join = (parts: string[]) => parts.join(' ').replace(/ ([.,?!])/g, '$1')
function FrameSlip({ f, hear, tilt }: { f: Frame; hear: Hear; tilt: number }) {
  const slots = f.pl.filter((p) => typeof p !== 'string'), [pick, setPick] = useState(() => slots.map(() => 0)), { has, keep } = useKeep()
  let k = -1; const words = f.pl.map((p) => (typeof p === 'string' ? p : p[pick[++k]][0])), body = join(words), pl = /[.?!]$/.test(body) ? body : body + '.', raw = f.en.replace(/\{(\d)\}/g, (_, d) => slots[Number(d)][pick[Number(d)]][1]), en = raw[0].toUpperCase() + raw.slice(1)
  return <div className="slip frameslip" style={{ ...paper('cream'), rotate: `${tilt}deg` }}><div className="framesay"><b className="hand" lang="pl" aria-live="polite">{pl}</b><Ear text={pl} hear={hear} /></div><p className="hand frameen">{en}</p>
    {slots.map((s, i) => <div key={i} className="slots hand" role="group" aria-label={`choice ${i + 1}`}>{s.map(([w, e], j) => <button key={w} lang="pl" title={e} aria-pressed={pick[i] === j} onClick={() => { play('paper'); setPick(pick.map((v, q) => (q === i ? j : v))) }}>{w}</button>)}</div>)}
    {has(pl) ? <span className="hand kept">this one is in my words</span> : <button className="hand kept under" onClick={() => keep([{ pl, en }])}>keep this sentence</button>}</div>
}
const Mine = ({ n, hear }: { n: number; hear: Hear }) => <><div className="frames">{story[n].frames.map((f, i) => <FrameSlip key={i} f={f} hear={hear} tilt={i ? 0.7 : -0.6} />)}</div><div className="slip storytip hand" style={paper('label')}>{story[n].tip}</div></>

/* ---------- my turn: they talk, I work out what they want, then I answer out loud ---------- */
type Round = { ask: Ask; say: [string, string]; options: string[] }
const mix = <X,>(l: X[]) => l.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1])
function deal(n: number): Round[] {
  const now = mix(story[n].asks), old = mix(story.slice(0, n).flatMap((c) => c.asks)), picked = mix([...now.slice(0, n ? 4 : 5), ...old.slice(0, n ? 2 : 0)])
  return picked.map((ask) => { const home = story.find((c) => c.asks.includes(ask))!; return { ask, say: ask.says[Math.floor(Math.random() * ask.says.length)], options: mix([ask.gist, ...mix(home.asks.filter((a) => a !== ask)).slice(0, 2).map((a) => a.gist)]) } })
}
function Turn({ n, hear }: { n: number; hear: Hear }) {
  const { snap, take } = useDesk(), [rounds, setRounds] = useState<Round[]>(), [i, setI] = useState(0), [read, setRead] = useState(false), [guess, setGuess] = useState<string>(), [answer, setAnswer] = useState(false), r = rounds?.[i], card = active(snap).find((c) => c.series === 'polish')
  const show = (k: number, l: Round[]) => { play('paper'); setI(k); setRead(!hear.ready); setGuess(undefined); setAnswer(false); if (hear.ready && l[k]) hear(l[k].say[0]) }
  const start = () => { const l = deal(n); setRounds(l); show(0, l) }
  if (!rounds) return <div className="turnstart hand"><p>Someone says something to you, the way they would in real life. Work out what they want, then answer out loud.</p><p>{hear.ready ? 'First you only hear it. You can look at the words whenever you like.' : 'You will read it. With a Polish voice in Windows you could hear it first; click an ear to find out how.'}</p>{n > 0 && <p>People from earlier chapters drop in too.</p>}<button className="slip practise" style={paper('label')} onClick={start}><b className="title">START TALKING</b><span className="hand">a few minutes</span></button></div>
  if (!r) return <div className="turnstart hand"><p>That was a whole conversation.</p>{card && <><p>Does it count for today? You decide.</p><button className="under" onClick={() => take(card.id)}>take out my Polish card</button></>}<button className="under" onClick={start}>once more, a bit different</button><button className="under" onClick={() => setRounds(undefined)}>stop here</button></div>
  return <div className="turn"><div className="slip theysay" key={i} style={paper('strip')}><span className="type mini">they say</span>{read || guess ? <b className="hand" lang="pl">{guess ? <Marked text={r.say[0]} /> : plain(r.say[0])}</b> : <button className="hand under" onClick={() => setRead(true)}>show me the words</button>}<Ear text={r.say[0]} hear={hear} />{guess && <i className="hand">{r.say[1]}</i>}</div>
    <span className="type mini">what do they want?</span><div className="options hand">{r.options.map((o) => <button key={o} disabled={!!guess} className={guess ? (o === r.ask.gist ? 'right' : o === guess ? 'other' : 'rest') : ''} onClick={() => { play(o === r.ask.gist ? 'stamp' : 'paper'); setGuess(o) }}>{o}</button>)}</div>
    {guess && <>{guess !== r.ask.gist && <p className="hand listen">This time it was the marked one. {r.ask.listen}</p>}{!answer ? <button autoFocus className="hand under bigask" onClick={() => { play('paper'); setAnswer(true) }}>I said something. Show me what works</button> : <><span className="type mini">for example</span><ul className="answers">{r.ask.answers.map(([pl, en]) => <li key={pl}><Ear text={pl} hear={hear} /><b className="hand" lang="pl">{pl}</b><i className="hand">{en}</i></li>)}</ul><button autoFocus className="hand under bigask" onClick={() => show(i + 1, rounds)}>{i < rounds.length - 1 ? 'and then they say…' : 'finish'}</button></>}</>}
    <button className="hand quizstop" onClick={() => { speechSynthesis.cancel(); setRounds(undefined) }}>stop here</button></div>
}

/* ---------- my own words ---------- */
function Words({ hear }: { hear: Hear }) {
  const { snap, act } = useDesk(), [pl, setPl] = useState(''), [en, setEn] = useState(''), [quiz, setQuiz] = useState<Word[]>(), box = useRef<HTMLInputElement>(null)
  function start() {
    const today = isoDay(), ready = snap.words.map((w) => ({ w, k: (w.due <= today ? 0 : 10) + w.box + Math.random() })).sort((a, b) => a.k - b.k).slice(0, 5).map((x) => x.w)
    play('paper'); setQuiz(ready)
  }
  function letter(c: string) { const el = box.current!, a = el.selectionStart ?? pl.length, b = el.selectionEnd ?? a; setPl((pl.slice(0, a) + c + pl.slice(b)).slice(0, 120)); requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + 1, a + 1) }) }
  return <>
    {quiz ? <Quiz words={quiz} hear={hear} again={start} close={() => setQuiz(undefined)} /> : <>
      <form className="addword" onSubmit={(e) => { e.preventDefault(); if (!pl.trim()) return; void act({ t: 'addWords', words: [{ pl, en }] }); setPl(''); setEn(''); box.current?.focus() }}>
        <input ref={box} className="write hand" lang="pl" placeholder="in Polish" aria-label="In Polish" value={pl} maxLength={120} spellCheck={false} onChange={(e) => setPl(e.target.value)} /><input className="write hand" placeholder="in English" aria-label="In English" value={en} maxLength={160} spellCheck={false} onChange={(e) => setEn(e.target.value)} /><button className="hand">write it in</button>
        <div className="letters type" aria-label="Polish letters">{[...'ąćęłńóśźż'].map((c) => <button type="button" key={c} onClick={() => letter(c)}>{c}</button>)}</div></form>
      {snap.words.length === 0 ? <p className="hand nowords">Your own words go here. Write one in above, or keep one from “they might say”.</p>
        : <ul className="words">{snap.words.map((w) => <WordRow key={w.id} w={w} hear={hear} />)}</ul>}
      {snap.words.length > 0 && <button className="slip practise" style={paper('label')} onClick={start}><b className="title">PRACTISE {Math.min(5, snap.words.length)}</b><span className="hand">a minute or two</span></button>}</>}
  </>
}
function WordRow({ w, hear }: { w: Word; hear: (t: string) => void }) {
  const { act } = useDesk(), [pl, setPl] = useState(w.pl), [en, setEn] = useState(w.en)
  const save = (p: string, e: string) => void act({ t: 'editWord', id: w.id, pl: p, en: e })
  return <li className={pl.length > 20 || en.length > 22 ? 'long' : ''}><input className="write hand" lang="pl" aria-label="Polish" value={pl} maxLength={120} spellCheck={false} onChange={(e) => setPl(e.target.value)} onBlur={() => { if (!pl.trim()) setPl(w.pl); else if (pl !== w.pl) save(pl, en) }} /><input className="write hand" aria-label="English" value={en} maxLength={160} spellCheck={false} onChange={(e) => { setEn(e.target.value); save(w.pl, e.target.value) }} /><Ear text={w.pl} hear={hear} />
    <button className="x" aria-label={`Remove ${w.pl}`} title="remove" onClick={() => void act({ t: 'deleteWord', id: w.id })}><svg viewBox="0 0 20 20" aria-hidden><path d="M4 5L16 16M15 4L5 16" /></svg></button></li>
}
function Quiz({ words, hear, again, close }: { words: Word[]; hear: (t: string) => void; again: () => void; close: () => void }) {
  const { act, snap, take } = useDesk(), [i, setI] = useState(0), [open, setOpen] = useState(false), w = words[i], card = active(snap).find((c) => c.series === 'polish')
  // Newer words are asked from Polish; words you know well are asked from English.
  const fromPl = useMemo(() => w && w.box < 2, [w]), flip = useRef<HTMLButtonElement>(null)
  useEffect(() => { setI(0); setOpen(false) }, [words]); useEffect(() => { if (!open) flip.current?.focus() }, [i, open])
  if (!w) return <div className="quizdone hand"><p>That was {words.length === 1 ? 'one' : words.length}.</p>{card && <p>Does it count for today? You decide.</p>}{card && <button onClick={() => { close(); take(card.id) }}>take out my Polish card</button>}<button onClick={again}>a few more</button><button onClick={close}>back to my words</button></div>
  const say = (knew: boolean) => { void act({ t: 'review', id: w.id, knew, today: isoDay() }); play('paper'); setOpen(false); setI(i + 1) }
  return <div className="quiz"><div className="slip flash" key={w.id} style={paper('label')}><span className="type">{fromPl ? 'PO POLSKU' : 'IN ENGLISH'}</span><b className="hand">{fromPl ? w.pl : w.en}</b>
    {open ? <><hr /><b className="hand answer">{fromPl ? w.en : w.pl}</b></> : <button ref={flip} className="hand" onClick={() => { play('paper'); setOpen(true) }}>turn it over</button>}{(fromPl || open) && <Ear text={w.pl} hear={hear} />}</div>
    {open && <div className="quizsay hand"><button onClick={() => say(false)}>not yet</button><button autoFocus onClick={() => say(true)}>I knew it</button></div>}<button className="hand quizstop" onClick={close}>stop here</button></div>
}
