import { useEffect, useMemo, useRef, useState } from 'react'
import { isoDay, type Word } from '../../shared/types'
import { Tape } from './art'
import { lessons } from './lessons'
import { play, settings } from './sound'
import { active, Arrow, paper, useDesk } from './ui'

// Uses only a Polish voice installed in Windows, so it stays offline.
function useVoice() {
  const { tell } = useDesk(), find = () => speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('pl') && v.localService), [voice, setVoice] = useState(find)
  useEffect(() => { const f = () => setVoice(find()); speechSynthesis.addEventListener('voiceschanged', f); return () => speechSynthesis.removeEventListener('voiceschanged', f) }, [])
  return (text: string) => {
    if (!settings.sound) return tell(<span className="hand">Sounds are switched off. You can turn them on under “settings”.</span>)
    if (!voice) return tell(<><b className="title">NO POLISH VOICE YET</b><span className="hand">Windows can add one for free: Settings, Time &amp; language, Speech, Add voices, Polish. Then open the journal again.</span></>)
    const u = new SpeechSynthesisUtterance(text.replace('…', '')); u.voice = voice; u.lang = voice.lang; u.rate = 0.8; speechSynthesis.cancel(); speechSynthesis.speak(u)
  }
}
const Ear = ({ text, hear }: { text: string; hear: (t: string) => void }) => <button className="ear" aria-label={`Hear ${text}`} title="hear it" onClick={() => hear(text)}><svg viewBox="0 0 34 30" aria-hidden><path d="M3 11L10 10L18 3L19 27L10 20L3 20ZM23 10Q28 15 23 21M27 5Q36 15 27 26" /></svg></button>

export function PolishLeft() {
  const { snap, act } = useDesk(), hear = useVoice(), [i, setI] = useState(() => Math.min(lessons.length - 1, Math.max(0, Number(snap.settings['polish.lesson']) || 0))), l = lessons[i]
  const go = (n: number) => { play('paper'); setI(n); void act({ t: 'set', key: 'polish.lesson', value: String(n) }) }
  const have = new Set(snap.words.map((w) => w.pl)), missing = l.items.filter(([pl]) => !have.has(pl))
  return <div className="page left lined" style={paper('ruledL')}>
    <h1 className="title lessonhead"><svg viewBox="0 0 330 80" aria-label={`Lesson ${i + 1}`}><g filter="url(#stamp)" fill="#8E3A22"><text x="2" y="66" fontSize="74" letterSpacing="2">LEKCJA {i + 1}</text></g></svg></h1><p className="hand lessontitle">{l.title}</p>
    <ul className="items">{l.items.map(([pl, say, en]) => <li key={pl} className={pl.length + en.length > 34 ? 'long' : ''}><b className="hand" lang="pl" style={{ fontSize: pl.length > 30 ? 21 : pl.length > 24 ? 24 : pl.length > 18 ? 27 : 31 }}>{pl}</b><span className="hand">{en}</span><i className="type">{say.split(' ').map((s, k) => <bdi key={k}>{s} </bdi>)}</i><Ear text={pl} hear={hear} /></li>)}</ul>
    <div className="slip tip hand" style={paper('label')}>{l.tip}</div><Tape x={300} y={604} w={92} r={-3} color="#5E7257" pattern="stripe" />
    <div className="lessonnav hand"><button disabled={i === 0} onClick={() => go(i - 1)}><Arrow back />before</button>
      {missing.length ? <button className="keep" onClick={() => { play('stamp'); void act({ t: 'addWords', words: missing.map(([pl, , en]) => ({ pl, en })) }) }}>put these in my word box</button> : <span>these are in your word box</span>}
      <button disabled={i === lessons.length - 1} onClick={() => go(i + 1)}>next<Arrow /></button></div>
  </div>
}

export function PolishRight() {
  const { snap, act } = useDesk(), hear = useVoice(), [pl, setPl] = useState(''), [en, setEn] = useState(''), [quiz, setQuiz] = useState<Word[]>(), box = useRef<HTMLInputElement>(null)
  function start() {
    const today = isoDay(), ready = snap.words.map((w) => ({ w, k: (w.due <= today ? 0 : 10) + w.box + Math.random() })).sort((a, b) => a.k - b.k).slice(0, 5).map((x) => x.w)
    play('paper'); setQuiz(ready)
  }
  function letter(c: string) { const el = box.current!, a = el.selectionStart ?? pl.length, b = el.selectionEnd ?? a; setPl((pl.slice(0, a) + c + pl.slice(b)).slice(0, 120)); requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + 1, a + 1) }) }
  return <div className="page right lined" style={paper('ruledR')}>
    <h1 className="title lessonhead"><svg viewBox="0 0 420 80" aria-label="My word box"><g filter="url(#stamp)" fill="#25314D"><text x="2" y="66" fontSize="74" letterSpacing="2">MOJE SŁOWA</text></g></svg></h1><p className="hand lessontitle">my words and sentences</p>
    {quiz ? <Quiz words={quiz} hear={hear} again={start} close={() => setQuiz(undefined)} /> : <>
      <form className="addword" onSubmit={(e) => { e.preventDefault(); if (!pl.trim()) return; void act({ t: 'addWords', words: [{ pl, en }] }); setPl(''); setEn(''); box.current?.focus() }}>
        <input ref={box} className="write hand" lang="pl" placeholder="in Polish" aria-label="In Polish" value={pl} maxLength={120} spellCheck={false} onChange={(e) => setPl(e.target.value)} /><input className="write hand" placeholder="in English" aria-label="In English" value={en} maxLength={160} spellCheck={false} onChange={(e) => setEn(e.target.value)} /><button className="hand">write it in</button>
        <div className="letters type" aria-label="Polish letters">{[...'ąćęłńóśźż'].map((c) => <button type="button" key={c} onClick={() => letter(c)}>{c}</button>)}</div></form>
      {snap.words.length === 0 ? <p className="hand nowords">Your own words go here. Write one in above, or put a lesson from the left page into the box.</p>
        : <ul className="words">{snap.words.map((w) => <WordRow key={w.id} w={w} hear={hear} />)}</ul>}
      {snap.words.length > 0 && <button className="slip practise" style={paper('label')} onClick={start}><b className="title">PRACTISE {Math.min(5, snap.words.length)}</b><span className="hand">a minute or two</span></button>}</>}
  </div>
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
