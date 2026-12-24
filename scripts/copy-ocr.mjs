// Copies the OCR engine and its English data into public/ocr, so /tools/leak-check reads
// images without asking any other server. Runs before dev and build.
import { copyFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const to = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'ocr')
const from = name => dirname(require.resolve(`${name}/package.json`))

// The worker loads one of these three cores, depending on what the browser's processor can do.
const files = [
  [from('tesseract.js'), 'dist/worker.min.js'],
  ...['', '-simd', '-relaxedsimd'].map(kind => [from('tesseract.js-core'), `tesseract-core${kind}-lstm.wasm.js`]),
  [from('@tesseract.js-data/eng'), '4.0.0_best_int/eng.traineddata.gz'],
]

mkdirSync(to, { recursive: true })
for (const [dir, file] of files) copyFileSync(join(dir, file), join(to, file.split('/').pop()))
console.log(`copied ${files.length} OCR files -> public/ocr`)
