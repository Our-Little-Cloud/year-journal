// Paints every paper, cloth and photo texture from noise. Deterministic: same seed, same paper.
// Usage: node tools/textures.mjs [name ...]
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import sharp from 'sharp'

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/renderer/src/assets/tex')
sharp.concurrency(2)

const rng = (a) => () => {
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const mix = (a, b, t) => a + (b - a) * t

// Smooth value noise, roughly -1..1, cell sizes in px (cx != cy gives streaks)
function noise(w, h, cx, cy, seed) {
  const r = rng(seed), gw = Math.ceil(w / cx) + 3, gh = Math.ceil(h / cy) + 3
  const g = new Float32Array(gw * gh).map(() => r() * 2 - 1)
  const out = new Float32Array(w * h)
  const xi = new Int32Array(w), xf = new Float32Array(w)
  for (let x = 0; x < w; x++) { const u = x / cx; xi[x] = u | 0; const f = u - xi[x]; xf[x] = f * f * (3 - 2 * f) }
  for (let y = 0; y < h; y++) {
    const v = y / cy, j = v | 0; let f = v - j; f = f * f * (3 - 2 * f)
    const a = j * gw, b = a + gw
    for (let x = 0; x < w; x++) {
      const i = xi[x], t = xf[x]
      const p = g[a + i] + (g[a + i + 1] - g[a + i]) * t
      const q = g[b + i] + (g[b + i + 1] - g[b + i]) * t
      out[y * w + x] = p + (q - p) * f
    }
  }
  return out
}
function fbm(w, h, cell, oct, seed, ax = 1, ay = 1) {
  const out = new Float32Array(w * h); let amp = 1, tot = 0
  for (let o = 0; o < oct; o++) {
    const c = cell / 2 ** o, n = noise(w, h, Math.max(1, c * ax), Math.max(1, c * ay), seed + o * 101)
    for (let i = 0; i < n.length; i++) out[i] += n[i] * amp
    tot += amp; amp *= 0.55
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot * 0.6
  return out
}
// Fibres drawn as real curved hairs, returned as a 0..1 map
async function fibres(w, h, count, len, seed, width = 1) {
  const r = rng(seed); let d = ''
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h, a = r() * 6.28, l = len * (0.3 + r()), b = a + (r() - 0.5) * 2
    d += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)} ${(Math.cos(b) * l * 1.6).toFixed(1)} ${(Math.sin(b) * l * 1.6).toFixed(1)}" stroke-opacity="${(0.25 + r() * 0.75).toFixed(2)}"/>`
  }
  const buf = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%"/><g fill="none" stroke="#fff" stroke-width="${width}">${d}</g></svg>`)).greyscale().raw().toBuffer()
  const out = new Float32Array(w * h), ch = buf.length / (w * h)
  for (let i = 0; i < out.length; i++) out[i] = buf[i * ch] / 255
  return out
}
const save = (rgba, w, h, name, q = 90) =>
  sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: q, alphaQuality: 95 }).toFile(path.join(OUT, name + '.webp'))

// Generic sheet. torn: {t,r,b,l} depth in px; 0 = clean, slightly worn cut
async function sheet(name, o) {
  const { w, h, color, seed = 1, mottle = 0.05, grain = 0.035, fibre = 0.05, bump = 0.6, torn = {}, wear = 0, light = 0.03, paint } = o
  const c = hex(color), N = w * h, out = Buffer.alloc(N * 4)
  const big = fbm(w, h, Math.max(w, h) / 3, 4, seed), fine = noise(w, h, 1.3, 1.3, seed + 7), mid = fbm(w, h, 9, 3, seed + 9)
  const dark = await fibres(w, h, (N / 1500) | 0, 9, seed + 11), pale = await fibres(w, h, (N / 1500) | 0, 9, seed + 12)
  const T = { t: 0, r: 0, b: 0, l: 0, ...torn }, any = T.t + T.r + T.b + T.l > 0
  const e1 = fbm(w, h, 70, 5, seed + 20), e2 = fbm(w, h, 22, 4, seed + 21)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x
    const right = x < w - 1 ? mid[i + 1] : mid[i], down = y < h - 1 ? mid[i + w] : mid[i]
    const relief = (2 * mid[i] - right - down) * bump * 0.12
    let l = 1 + big[i] * mottle + fine[i] * grain + relief - dark[i] * fibre * 1.5 + pale[i] * fibre + light * (0.5 - (x / w + y / h) / 2)
    let col = [c[0] * l, c[1] * l, c[2] * mix(l, 1, 0.1)], a = 1
    if (paint) { const p = paint(x, y, i, col, { big, mid, fine }); if (p) col = p }
    const ds = [[y, T.t], [w - 1 - x, T.r], [h - 1 - y, T.b], [x, T.l]]
    let edge = 1e9
    for (const [d, t] of ds) {
      if (t) {
        const cut = t * (0.55 + e1[i] * 0.45) , core = cut + t * (0.42 + e2[i] * 0.5)
        a = Math.min(a, clamp(d - cut + 0.5))
        if (d < core) { const k = clamp((core - d) / 2.5) * 0.8; const wht = 238 + fine[i] * 9 + mid[i] * 7; col = [mix(col[0], wht, k), mix(col[1], wht - 7, k), mix(col[2], wht - 20, k)] }
      } else { a = Math.min(a, clamp(d - 1.2 - e2[i] * (any || wear ? 1.1 : 0.7))); edge = Math.min(edge, d) }
    }
    if (wear && edge < wear) { const k = (1 - edge / wear) ** 2 * (0.5 + 0.5 * e2[i]) * 0.5; col = col.map((v) => mix(v, v * 0.62, clamp(k))) }
    out[i * 4] = clamp(col[0], 0, 255); out[i * 4 + 1] = clamp(col[1], 0, 255); out[i * 4 + 2] = clamp(col[2], 0, 255); out[i * 4 + 3] = a * 255
  }
  await save(out, w, h, name)
}

// px(x,y) -> [r,g,b,a?]
async function image(name, w, h, px, q) {
  const out = Buffer.alloc(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = px(x, y, y * w + x), i = (y * w + x) * 4
    out[i] = clamp(p[0], 0, 255); out[i + 1] = clamp(p[1], 0, 255); out[i + 2] = clamp(p[2], 0, 255); out[i + 3] = p[3] === undefined ? 255 : clamp(p[3]) * 255
  }
  await save(out, w, h, name, q)
}

function cupShader(R, seed) {
  // top view of a stoneware cup on a saucer; u,v in units of saucer radius. returns [r,g,b,a]
  const S = Math.ceil(R * 2.4), sp = noise(S, S, 2.2, 2.2, seed), sw = fbm(S, S, R / 4, 4, seed + 3)
  const L = [-0.6, -0.8]
  return (u, v) => {
    const X = clamp(((u + 1.2) * R) | 0, 0, S - 1), Y = clamp(((v + 1.2) * R) | 0, 0, S - 1), n = sp[Y * S + X], s = sw[Y * S + X]
    const d = Math.hypot(u, v), lx = d ? (u * L[0] + v * L[1]) / d : 0
    const glaze = (k) => { const sk = n > 0.72 ? 0.72 : 1; return [222 * k * sk, 208 * k * sk, 180 * k * sk] }
    const aa = 1.2 / R
    // handle
    const ha = 0.5, hu = u * Math.cos(ha) + v * Math.sin(ha), hv = -u * Math.sin(ha) + v * Math.cos(ha)
    if (d > 0.60 && hu > 0.5 && hu < 0.98 && Math.abs(hv) < 0.085) { const k = 0.95 - hv * 3.2; return [...glaze(k), 1] }
    if (d > 1 + aa) return [0, 0, 0, 0]
    if (d > 0.62) {
      let k = 0.86
      if (d > 0.93) k = 0.9 + lx * 0.13; else if (d > 0.88) k = 0.74 - lx * 0.12; else k = 0.84 - lx * 0.05
      const sh = Math.hypot(u - 0.09, v - 0.12); if (sh < 0.78) k *= mix(0.45, 1, smooth(0.6, 0.78, sh))
      return [...glaze(k), clamp((1 + aa - d) / aa)]
    }
    if (d > 0.545) return [...glaze(0.98 + lx * 0.1), 1]
    if (d > 0.5) return [...glaze(0.62 - lx * 0.22), 1]
    // coffee, with a milk leaf
    const w1 = u + s * 0.02, v1 = v + s * 0.02, r = Math.hypot(w1, v1 * 0.92)
    const leaf = Math.abs(w1) < 0.3 * Math.sqrt(clamp(1 - ((v1 + 0.02) / 0.38) ** 2)), band = Math.sin((v1 + Math.abs(w1) * 0.9) * 42) > -0.25 && Math.abs(w1) > 0.012
    const milk = leaf && band ? 1 : 0, rim = smooth(0.36, 0.5, r)
    const b = [118 - rim * 46 + s * 12, 72 - rim * 34 + s * 9, 38 - rim * 20 + s * 5], m = [226, 199, 158]
    const sh = Math.hypot(u + 0.06, v + 0.08) > 0.5 ? 1 : mix(0.75, 1, smooth(0, 0.3, 0.5 - d))
    return [...b.map((q, i) => mix(q, m[i], milk * 0.88) * sh), 1]
  }
}

const jobs = {
  table: async () => {
    const w = 2560, h = 1500, W = 2560
    const s1 = noise(w, h, 420, 7, 1), s2 = noise(w, h, 160, 2.2, 2), s3 = fbm(w, h, 600, 3, 3), wob = noise(w, h, 500, 160, 4), fine = noise(w, h, 14, 1.2, 5)
    const ph = 372
    await image('table', w, h, (x, y, i) => {
      const yy = y + 40, k = (yy / ph) | 0, inP = yy - k * ph, off = [0, 9, -6, 5, -3][k % 5]
      const ring = Math.sin((inP + wob[i] * 60 + k * 91) * 0.085 + s3[i] * 5) * 0.5
      let l = 0.92 + s1[i] * 0.16 + s2[i] * 0.13 + ring * 0.1 + fine[i] * 0.07 + off * 0.012 + s3[i] * 0.1
      const seam = Math.min(inP, ph - inP); if (seam < 3.4) l *= 0.3; else if (inP < 7) l *= 1.18
      const d = Math.hypot((x - W * 0.26) / W, (y - h * 0.12) / h * 0.75), lamp = 1.62 * Math.exp(-d * d * 5.5) + 0.42
      return [50 * l * lamp * 1.04, 35.5 * l * lamp, 27 * l * lamp * 0.92]
    }, 84)
  },
  cloth: async () => {
    const w = 1500, h = 1800, a = noise(w, h, 90, 3, 1), b = noise(w, h, 3, 90, 2), big = fbm(w, h, 700, 4, 3), f = noise(w, h, 1.2, 1.2, 4), sc = noise(w, h, 260, 1.4, 6)
    await image('cloth', w, h, (x, y, i) => {
      const over = (((x / 3) | 0) + ((y / 3) | 0)) & 1, t = over ? a[i] : b[i]
      let l = 1 + t * 0.17 + (over ? 0.07 : -0.09) + big[i] * 0.13 + f[i] * 0.09 + (sc[i] > 0.93 ? 0.13 : 0)
      const e = Math.min(x, y, w - x, h - y), worn = clamp(1 - e / (16 + big[i] * 16)) * 0.55 * (0.6 + f[i] * 0.4)
      const c = [36 * l, 58 * l, 46 * l]; return [mix(c[0], 122, worn), mix(c[1], 122, worn), mix(c[2], 92, worn)]
    }, 86)
  },
  pageL: () => page('pageL', 5, true),
  pageR: () => page('pageR', 27, false),
  cardL: () => page('cardL', 105, true, { color: '#672E36', bump: 1, fibre: 0.1, mottle: 0.1 }),
  cardR: () => page('cardR', 127, false, { color: '#672E36', bump: 1, fibre: 0.1, mottle: 0.1 }),
  ruledL: () => page('ruledL', 205, true, { color: '#DCD9C2', mottle: 0.04, line: 1 }),
  ruledR: () => page('ruledR', 227, false, { color: '#DCD9C2', mottle: 0.04, line: 1 }),
  passL: () => page('passL', 305, true, { color: '#B9CBAA', mottle: 0.04, fibre: 0.04, guilloche: 1 }),
  passR: () => page('passR', 327, false, { color: '#B9CBAA', mottle: 0.04, fibre: 0.04, guilloche: 1 }),
  oliveL: () => page('oliveL', 405, true, { color: '#968A5E' }),
  oliveR: () => page('oliveR', 427, false, { color: '#968A5E' }),
  gridL: () => page('gridL', 505, true, { color: '#D3D3BF', mottle: 0.04, fibre: 0.04, grid: 1 }),
  gridR: () => page('gridR', 527, false, { color: '#D3D3BF', mottle: 0.04, fibre: 0.04, grid: 1 }),
  roseL: () => page('roseL', 605, true, { color: '#C49474', dots: 1 }),
  roseR: () => page('roseR', 627, false, { color: '#C49474', dots: 1 }),
  backL: () => page('backL', 1005, true, { color: '#DCC7A0', mottle: 0.05, fibre: 0.07, bump: 0.7 }),
  backR: () => page('backR', 1027, false, { color: '#DCC7A0', mottle: 0.05, fibre: 0.07, bump: 0.7 }),
  rose: () => sheet('rose', { w: 1300, h: 868, color: '#E2C6A9', seed: 141, wear: 70, mottle: 0.05 }),
  duskL: () => page('duskL', 905, true, { color: '#A3B1B2', mottle: 0.06, fibre: 0.12, bump: 0.9 }),
  duskR: () => page('duskR', 927, false, { color: '#A3B1B2', mottle: 0.06, fibre: 0.12, bump: 0.9 }),
  noteL: () => page('noteL', 705, true, { color: '#F1EDE2', mottle: 0.03, fibre: 0.035, bump: 0.5, wear: 40, spots: 1 }), // white dotted notebook, dyed by each month
  noteR: () => page('noteR', 727, false, { color: '#F1EDE2', mottle: 0.03, fibre: 0.035, bump: 0.5, wear: 40, spots: 1 }),
  cardstockL: () => page('cardstockL', 805, true, { color: '#A8854A', bump: 1, fibre: 0.1, mottle: 0.07 }),
  cardstockR: () => page('cardstockR', 827, false, { color: '#A8854A', bump: 1, fibre: 0.1, mottle: 0.07 }),
  cork: async () => {
    const w = 1920, h = 1080, a = fbm(w, h, 13, 3, 901), b = fbm(w, h, 8, 2, 902), c = noise(w, h, 5, 4, 903), f = noise(w, h, 1.4, 1.4, 904), big = fbm(w, h, 600, 3, 905)
    await image('cork', w, h, (x, y, i) => {
      let l = 1 + a[i] * 0.09 + c[i] * 0.07 + f[i] * 0.06 + big[i] * 0.07; if (b[i] > 0.78) l *= 0.8; else if (b[i] < -0.7) l *= 1.1
      const e = Math.min(x, y, w - x, h - y); l *= 0.72 + 0.28 * smooth(0, 46, e)
      return [187 * l, 141 * l, 94 * l]
    }, 80)
  },
  cream: () => sheet('cream', { w: 900, h: 640, color: '#E3D3B0', seed: 31, wear: 60, mottle: 0.06 }),
  strip: () => sheet('strip', { w: 1060, h: 250, color: '#E8DBBD', seed: 41, torn: { t: 13, b: 16, l: 20, r: 12 }, paint: ruled }),
  graph: () => sheet('graph', { w: 640, h: 820, color: '#D6D3BB', seed: 51, torn: { r: 18, b: 14 }, paint: (x, y, i, c) => (x % 34 < 2 || y % 34 < 2 ? c.map((v, k) => mix(v, [92, 116, 120][k], x % 170 < 2 || y % 170 < 2 ? 0.55 : 0.3)) : null) }),
  burg: () => sheet('burg', { w: 700, h: 560, color: '#64253A', seed: 61, torn: { t: 16, r: 12, b: 18, l: 12 }, bump: 0.9, fibre: 0.08, paint: (x, y, i, c) => { const u = ((x + ((y / 46) | 0) % 2 * 23) % 46) - 23, v = (y % 46) - 23; return Math.abs(u) + Math.abs(v) < 5 || (Math.abs(u) + Math.abs(v) > 12 && Math.abs(u) + Math.abs(v) < 14) ? c.map((q, k) => mix(q, [196, 152, 104][k], 0.5)) : null } }),
  pocket: () => sheet('pocket', { w: 1300, h: 520, color: '#28344F', seed: 71, bump: 1, fibre: 0.1, mottle: 0.1, wear: 0, paint: (x, y, i, c, n) => { const e = Math.min(x, y, 1300 - x, 520 - y), k = clamp(1 - e / (9 + n.mid[i] * 9)) * 0.45; return c.map((q, j) => mix(q, [150, 146, 134][j], k)) } }),
  tape: () => sheet('tape', { w: 420, h: 110, color: '#E9DDC4', seed: 81, bump: 1.4, fibre: 0.12 }),
  mint: () => sheet('mint', { w: 1300, h: 868, color: '#C6D3B6', seed: 131, wear: 70, mottle: 0.05 }),
  polaroid: () => sheet('polaroid', { w: 520, h: 620, color: '#EDE6D6', seed: 91, bump: 0.25, fibre: 0.012, mottle: 0.03, wear: 26 }),
  label: () => sheet('label', { w: 900, h: 460, color: '#DCC79A', seed: 95, wear: 70, mottle: 0.09, fibre: 0.07 }),
  grain: async () => {
    // transparent card-stock grain: works over any card colour
    const w = 1100, h = 680, m = fbm(w, h, 7, 3, 3), f = noise(w, h, 1.3, 1.3, 4), big = fbm(w, h, 380, 4, 5), fd = await fibres(w, h, 900, 9, 6), fl = await fibres(w, h, 1100, 9, 7)
    await image('grain', w, h, (x, y, i) => {
      const v = f[i] * 0.07 + (2 * m[i] - m[Math.min(i + 1, w * h - 1)] - m[Math.min(i + w, w * h - 1)]) * 0.1 + big[i] * 0.07 + fl[i] * 0.16 - fd[i] * 0.2
      return v > 0 ? [255, 246, 224, v] : [38, 22, 10, -v]
    }, 92)
  },
  ring: async () => {
    const S = 560, n = fbm(S, S, 120, 5, 8), f = fbm(S, S, 12, 3, 9)
    await image('ring', S, S, (x, y, i) => {
      const u = x - S / 2, v = y - S / 2, d = Math.hypot(u, v) + n[i] * 5, an = Math.atan2(v, u)
      const gap = smooth(-0.9, 0.2, Math.sin(an + 0.7) + n[i] * 0.7), edge = Math.exp(-(((d - 236) / 3.2) ** 2)) * 0.6 + Math.exp(-(((d - 214) / 2.2) ** 2)) * 0.3, wash = smooth(210, 218, d) * (1 - smooth(230, 238, d)) * 0.17
      return [92, 52, 24, (edge + wash) * gap * (0.7 + f[i] * 0.4)]
    })
  },
  cup: async () => { const S = 760, R = 320, f = cupShader(R, 5); await image('cup', S, S, (x, y) => f((x - S / 2) / R, (y - S / 2) / R)) },
}
const ruled = (x, y, i, c) => (y > 50 && (y - 50) % 58 < 2 ? c.map((v, k) => mix(v, [70, 92, 120][k], 0.32)) : null)
function page(name, seed, left, o = {}) {
  const w = 1380, h = 1720
  return sheet(name, { w, h, color: '#C6A67C', seed, wear: 90, mottle: 0.075, fibre: 0.085, bump: 0.8, light: 0.06, ...o, paint: (x, y, i, c) => {
    if (o.line) { if (y > 170 && y % 80 < 2.5) c = c.map((v, k) => mix(v, [70, 110, 150][k], 0.45)); if (Math.abs(x - 118) < 1.6) c = c.map((v, k) => mix(v, [176, 74, 60][k], 0.6)) }
    if (o.grid && (x % 40 < 2 || y % 40 < 2)) c = c.map((v, k) => mix(v, [84, 112, 122][k], x % 200 < 2 || y % 200 < 2 ? 0.42 : 0.22))
    if (o.spots && Math.hypot((x % 44) - 22, (y % 44) - 22) < 2.3) c = c.map((v) => v * 0.8)
    if (o.dots) { // old wrapping paper with small printed crosses
      const u = ((x + ((y / 60) | 0) % 2 * 30) % 60) - 30, v = (y % 60) - 30; if ((Math.abs(u) < 1.6 && Math.abs(v) < 6) || (Math.abs(v) < 1.6 && Math.abs(u) < 6)) c = c.map((q, k) => mix(q, [150, 70, 48][k], 0.4))
    }
    if (o.guilloche) {
      // fine wavy security lines and one big rosette
      const u = x - w / 2, v = y - h / 2, r = Math.hypot(u, v), t = Math.atan2(v, u), a = Math.abs(Math.sin((y + 30 * Math.sin(x / 74) + 13 * Math.sin(x / 31)) / 11)), b = Math.abs(Math.sin((y - 30 * Math.sin(x / 74 + 1) + 40) / 11))
      let k = a < 0.13 || b < 0.13 ? 0.2 : 0
      if (r < 520) k = Math.abs(Math.sin((r + 46 * Math.sin(t * 9)) / 13)) < 0.14 || Math.abs(Math.sin((r - 46 * Math.sin(t * 9)) / 13)) < 0.14 ? 0.24 : 0
      if (k) c = c.map((q, j) => mix(q, [66, 116, 92][j], k))
    }
    const d = left ? w - x : x // distance from the gutter
    const s = 1 - 0.5 * Math.exp(-d / 34) - 0.14 * Math.exp(-d / 170) + 0.035 * Math.exp(-(((d - 260) / 120) ** 2))
    return [c[0] * s, c[1] * s * (s < 1 ? 0.985 + 0.015 * s : 1), c[2] * s]
  } })
}

if (isMainThread) {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(jobs), t0 = Date.now(), q = [...names]
  await Promise.all(Array.from({ length: Math.min(6, q.length) }, async () => {
    while (q.length) { const n = q.shift(); await new Promise((ok, no) => new Worker(fileURLToPath(import.meta.url), { workerData: n }).on('message', ok).on('error', no)) }
  }))
  console.log(names.length + ' textures in ' + ((Date.now() - t0) / 1000).toFixed(1) + 's')
} else { await jobs[workerData](); parentPort.postMessage(1) }
