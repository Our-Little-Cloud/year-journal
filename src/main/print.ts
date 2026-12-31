// Draws the vision board and the month pages in a hidden window and saves them as a picture or a PDF.
import { BrowserWindow, nativeImage, type WebContents } from 'electron'
import { rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

let printer: BrowserWindow | undefined
export const isPrinter = (w: WebContents) => w === printer?.webContents

async function shoot(jobs: Record<string, string>[], w: number, h: number, devUrl?: string): Promise<Buffer[]> {
  if (printer) throw new Error('Another picture is still being made. Please try again in a moment.')
  const p = (printer = new BrowserWindow({ width: 800, height: 500, show: false, webPreferences: { offscreen: true, preload: join(__dirname, '../preload/index.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } })), out: Buffer[] = []
  try {
    p.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    await p.loadURL('about:blank') // the size can only be set once there is a page
    p.webContents.debugger.attach('1.3')
    await p.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false })
    for (const query of jobs) {
      if (devUrl) await p.loadURL(`${devUrl}?${new URLSearchParams(query)}`); else await p.loadFile(join(__dirname, '../renderer/index.html'), { query })
      const ready = await p.webContents.executeJavaScript(`new Promise((ok) => { const t = Date.now(), f = () => document.querySelector('[data-ready]') ? ok(true) : Date.now() - t > 20000 ? ok(false) : setTimeout(f, 40); f() })`)
      if (!ready) throw new Error('The page could not be drawn.')
      const r = (await p.webContents.debugger.sendCommand('Page.captureScreenshot', { format: 'png' })) as { data: string }
      out.push(Buffer.from(r.data, 'base64'))
    }
    return out
  } finally { printer = undefined; p.destroy() }
}
// Never leaves half a file behind, and keeps an older file until the new one is complete.
async function keep(to: string, data: Buffer) { const part = to + '.part'; try { await writeFile(part, data); await rename(part, to) } finally { await rm(part, { force: true }) } }

export async function drawBoard(to: string, devUrl?: string) {
  const [png] = await shoot([{ print: 'vision' }], 2560, 1440, devUrl)
  await keep(to, /\.jpe?g$/i.test(to) ? nativeImage.createFromBuffer(png).toJPEG(92) : png)
}
export async function drawYear(to: string, devUrl?: string) {
  const w = 2206, h = 1376, shots = await shoot(Array.from({ length: 12 }, (_, m) => ({ print: 'month', m: String(m) })), w, h, devUrl)
  await keep(to, pdf(shots.map((s) => nativeImage.createFromBuffer(s).toJPEG(88)), w, h))
}
// A PDF with one full-page picture per page.
function pdf(jpegs: Buffer[], w: number, h: number): Buffer {
  const parts: Buffer[] = [], at: number[] = []; let size = 0
  const add = (b: Buffer | string) => { const q = typeof b === 'string' ? Buffer.from(b, 'latin1') : b; parts.push(q); size += q.length }, obj = (n: number, body: () => void) => { at[n] = size; add(`${n} 0 obj\n`); body(); add('\nendobj\n') }
  const W = 842, H = Math.round((842 * h) / w), count = 3 + jpegs.length * 3
  add('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n')
  obj(1, () => add('<</Type/Catalog/Pages 2 0 R>>')); obj(2, () => add(`<</Type/Pages/Count ${jpegs.length}/Kids[${jpegs.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`))
  jpegs.forEach((j, i) => {
    const n = 3 + i * 3, draw = `q ${W} 0 0 ${H} 0 0 cm /P Do Q`
    obj(n, () => add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</P ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`))
    obj(n + 1, () => { add(`<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`); add(j); add('\nendstream') })
    obj(n + 2, () => add(`<</Length ${draw.length}>>\nstream\n${draw}\nendstream`))
  })
  const xref = size
  add(`xref\n0 ${count}\n0000000000 65535 f \n${Array.from({ length: count - 1 }, (_, i) => `${String(at[i + 1]).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${count}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`)
  return Buffer.concat(parts)
}
