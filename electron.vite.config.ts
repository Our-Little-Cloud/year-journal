import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

// What a new journal starts with. Put your own cards and ideas in starter.private.json: it is used when it exists and git ignores it.
const mine = resolve('src/main/starter.private.json')
export default defineConfig({ main: { resolve: { alias: { '#starter': existsSync(mine) ? mine : resolve('src/main/starter.json') } } }, preload: {}, renderer: { plugins: [react()] } })
