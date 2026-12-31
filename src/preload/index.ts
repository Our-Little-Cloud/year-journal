import { contextBridge, ipcRenderer } from 'electron'
import type { Bridge } from '../shared/types'
const bridge: Bridge = { load: () => ipcRenderer.invoke('load'), act: (a) => ipcRenderer.invoke('act', a), exportAll: () => ipcRenderer.invoke('export'), restore: () => ipcRenderer.invoke('restore'), saveBoard: () => ipcRenderer.invoke('saveBoard'), saveYear: () => ipcRenderer.invoke('saveYear'),
  pickPictures: (many) => ipcRenderer.invoke('pictures', many), stagePicture: (name, bytes) => ipcRenderer.invoke('stage', { name, bytes }), smallVersion: (file, bytes) => ipcRenderer.invoke('small', { file, bytes }) }
contextBridge.exposeInMainWorld('journal', bridge)
