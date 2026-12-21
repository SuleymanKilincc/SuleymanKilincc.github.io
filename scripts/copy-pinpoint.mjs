// Copies the pinpoint-ui overlay's script-tag build into public/ so /tools can load the real
// overlay on the page ("Try the real overlay on this page"). Runs before dev and build.
import { copyFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const site = join(dirname(fileURLToPath(import.meta.url)), '..')
const from = require.resolve('pinpoint-ui/pinpoint.global.js')
const to = join(site, 'public', 'tools', 'pinpoint.global.js')

mkdirSync(dirname(to), { recursive: true })
copyFileSync(from, to)
console.log(`copied ${from} -> public/tools/pinpoint.global.js`)
