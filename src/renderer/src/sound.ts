// Soft sounds made on the spot from filtered noise. No audio files.
let ctx: AudioContext | undefined
export const settings = { sound: true, motion: true }
function burst(at: number, len: number, freq: number, q: number, gain: number, type: BiquadFilterType = 'bandpass') {
  const c = (ctx ??= new AudioContext()), n = Math.ceil(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
  s.buffer = b; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain
  s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime + at)
}
export function play(kind: 'punch' | 'stamp' | 'paper' | 'tear' | 'drop') {
  if (!settings.sound) return
  if (kind === 'punch') { burst(0, 0.03, 2600, 1.2, 0.5); burst(0.008, 0.09, 210, 1, 0.9, 'lowpass'); burst(0.07, 0.025, 3800, 2, 0.16) }
  if (kind === 'stamp') { burst(0, 0.12, 170, 0.8, 1, 'lowpass'); burst(0.01, 0.05, 900, 0.7, 0.14); burst(0.16, 0.05, 1500, 1, 0.05) }
  if (kind === 'paper') burst(0, 0.24, 2400, 0.5, 0.11)
  if (kind === 'drop') { burst(0, 0.05, 2900, 9, 0.5); burst(0.012, 0.07, 480, 1.2, 0.3, 'lowpass'); burst(0.09, 0.04, 3300, 9, 0.2) }
  if (kind === 'tear') for (let i = 0; i < 9; i++) burst(i * 0.028, 0.04, 2200 + i * 180, 0.8, 0.13)
}
