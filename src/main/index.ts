import { app, BrowserWindow, dialog, ipcMain, Menu, net, protocol, session, shell, type IpcMainInvokeEvent } from 'electron'
import { basename, join } from 'node:path'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { drawBoard, drawYear, isPrinter } from './print'
import { Store } from './store'
import { isoDay, type Action, type FileResult, type Staged } from '../shared/types'

const devUrl = app.isPackaged ? undefined : process.env['ELECTRON_RENDERER_URL']
// While building the app, never touch the real journal.
if (!app.isPackaged && !app.commandLine.hasSwitch('user-data-dir')) app.setPath('userData', join(app.getPath('appData'), 'Journal 2027 (dev)'))
protocol.registerSchemesAsPrivileged([{ scheme: 'photo', privileges: { secure: true, standard: true, stream: true } }])
let store: Store, win: BrowserWindow | undefined

function createWindow(): void {
  win = new BrowserWindow({
    width: 1440, height: 880, minWidth: 960, minHeight: 600, show: false,
    title: 'Journal 2027', backgroundColor: '#2E211A', autoHideMenuBar: true,
    webPreferences: { preload: join(__dirname, '../preload/index.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  })
  win.once('ready-to-show', () => win?.show())
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-navigate', (e) => e.preventDefault())
  if (devUrl) void win.loadURL(devUrl)
  else void win.loadFile(join(__dirname, '../renderer/index.html'))
}

async function openStore(): Promise<boolean> {
  store = new Store(join(app.getPath('userData'), 'data'))
  try { store.open() } catch (e) {
    const { response } = await dialog.showMessageBox({ type: 'warning', title: 'Journal 2027', message: 'The journal could not be opened.', detail: `${(e as Error).message}\n\nNothing has been deleted. You can go back to the newest automatic backup; the file that does not open is kept next to it.`, buttons: ['Use the newest backup', 'Show the folder and quit', 'Quit'], cancelId: 2, noLink: true })
    if (response === 1) await shell.openPath(store.dir)
    if (response !== 0) return false
    try { await store.rescue() } catch (e2) { dialog.showErrorBox('Journal 2027', `That did not work: ${(e2 as Error).message}\nYour files are in ${store.dir}`); return false }
  }
  return true
}

function handle<T>(name: string, f: (e: IpcMainInvokeEvent, arg: never) => T) {
  ipcMain.handle(name, (e, arg) => { if (e.senderFrame !== win?.webContents.mainFrame && !(name === 'load' && isPrinter(e.sender))) throw new Error('Not allowed'); return f(e, arg as never) })
}
const filters = [{ name: 'Journal backup', extensions: ['zip'] }]
const attempt = async (f: () => Promise<string>): Promise<FileResult> => { try { return { ok: true, message: await f() } } catch (e) { return { ok: false, message: (e as Error).message } } }

if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus() } })
  void app.whenReady().then(async () => {
    Menu.setApplicationMenu(null)
    // The journal is offline: nothing may leave this computer.
    session.defaultSession.webRequest.onBeforeRequest((d, cb) => cb({ cancel: /^(https?|wss?|ftp):/.test(d.url) && !(devUrl && new URL(d.url).hostname === 'localhost') }))
    session.defaultSession.setPermissionRequestHandler((_w, _p, cb) => cb(false))
    if (!(await openStore())) return app.quit()
    // Pictures are shown through photo://j/<file>, which can only reach the journal's photo folder.
    protocol.handle('photo', (r) => { const f = basename(new URL(r.url).pathname); return /^[0-9a-f-]{36}(-s)?\.(jpg|png|webp)$/.test(f) ? net.fetch(pathToFileURL(join(store.photos, f)).href).catch(() => new Response(null, { status: 404 })) : new Response(null, { status: 404 }) })
    handle('pictures', async (_e, many: boolean): Promise<Staged[]> => {
      const r = await dialog.showOpenDialog(win!, { title: many ? 'Choose pictures' : 'Choose a picture', filters: [{ name: 'Pictures', extensions: ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'] }], properties: many ? ['openFile', 'multiSelections'] : ['openFile'] })
      const out: Staged[] = []
      for (const p of r.canceled ? [] : r.filePaths.slice(0, 30)) try { out.push(store.stage(p, await readFile(p))) } catch { out.push({ error: `“${basename(p)}” could not be read.` }) }
      return out
    })
    handle('stage', (_e, a: { name: string; bytes: Uint8Array }) => store.stage(String(a.name), a.bytes))
    handle('small', (_e, a: { file: string; bytes: Uint8Array | null }) => store.smallVersion(a.file, a.bytes))
    handle('load', () => store.snapshot())
    handle('act', (_e, a: Action) => store.act(a))
    handle('export', async () => {
      const r = await dialog.showSaveDialog(win!, { title: 'Export everything', defaultPath: join(app.getPath('documents'), `Journal 2027 ${isoDay()}.zip`), filters })
      return r.canceled || !r.filePath ? null : attempt(async () => { await store.export(r.filePath); return r.filePath })
    })
    handle('saveBoard', async () => {
      const r = await dialog.showSaveDialog(win!, { title: 'Save the board as a picture', defaultPath: join(app.getPath('pictures'), 'Vision board 2027.png'), filters: [{ name: 'Picture', extensions: ['png', 'jpg'] }] })
      return r.canceled || !r.filePath ? null : attempt(async () => { await drawBoard(r.filePath, devUrl); return r.filePath })
    })
    handle('saveYear', async () => {
      const r = await dialog.showSaveDialog(win!, { title: 'Save the twelve months', defaultPath: join(app.getPath('documents'), 'My year 2027.pdf'), filters: [{ name: 'PDF', extensions: ['pdf'] }] })
      return r.canceled || !r.filePath ? null : attempt(async () => { await drawYear(r.filePath, devUrl); return r.filePath })
    })
    handle('restore', async () => {
      const r = await dialog.showOpenDialog(win!, { title: 'Choose a backup', defaultPath: store.backups, filters, properties: ['openFile'] })
      if (r.canceled || !r.filePaths[0]) return null
      const q = await dialog.showMessageBox(win!, { type: 'question', title: 'Restore from backup', message: 'Replace the journal with this backup?', detail: 'A copy of the journal as it is now is saved in the backups folder first.', buttons: ['Restore', 'Cancel'], defaultId: 1, cancelId: 1, noLink: true })
      return q.response !== 0 ? null : attempt(async () => { await store.restore(r.filePaths[0]); return 'The journal is back as it was in that backup.' })
    })
    createWindow()
    store.daily().catch((e) => { console.error('daily backup failed', e); if (win) void dialog.showMessageBox(win, { type: 'warning', title: 'Journal 2027', message: 'Today’s automatic backup did not work.', detail: `${(e as Error).message}\n\nYour journal itself is fine. Please check that the disk is not full.` }) })
  })
  app.on('window-all-closed', () => app.quit())
}
