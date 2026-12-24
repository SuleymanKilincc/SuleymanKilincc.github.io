// Copied from leak-check/read.mjs in SuleymanKilincc/tools. Change it there, measure, then copy again.
// Reading an image and turning what was read into boxes. The app and the experiment share
// this file, so the measured numbers are about the code that runs.
import { detectLine } from './detect.mjs'

const PAD = 2

// The two readings the confirmation runs used: page segmentation 3 (automatic), with the
// image enlarged twice, once as it is and once in grey with dark themes flipped.
export const READINGS = [
  { scale: 2, invert: false, psm: '3' },
  { scale: 2, invert: true, psm: '3' },
]

// Returns lines of words of symbols: [text, x0, y0, x1, y1] in the image's own pixels.
export async function readImage(worker, bmp, { scale, invert, psm = '6' }) {
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bmp, 0, 0, c.width, c.height)
  if (invert) {
    // Greyscale, and flip dark themes so the text is dark on light.
    const img = ctx.getImageData(0, 0, c.width, c.height)
    const p = img.data
    let sum = 0
    for (let i = 0; i < p.length; i += 4) sum += p[i] = p[i + 1] = p[i + 2] = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000
    if (sum / (p.length / 4) < 128) for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = 255 - p[i]
    ctx.putImageData(img, 0, 0)
  }
  await worker.setParameters({ tessedit_pageseg_mode: psm })
  const { data } = await worker.recognize(c, {}, { blocks: true })
  return (data.blocks || []).flatMap(b => b.paragraphs.flatMap(par => par.lines.map(l => l.words.map(w =>
    w.symbols.map(s => [s.text, s.bbox.x0 / scale, s.bbox.y0 / scale, s.bbox.x1 / scale, s.bbox.y1 / scale])))))
}

export function boxesFrom(lines) {
  const boxes = []
  for (const words of lines) {
    let text = ''
    const at = []
    for (const symbols of words) {
      if (text) { text += ' '; at.push(null) }
      for (const [ch, ...box] of symbols) for (const c of ch) { text += c; at.push(box) }
    }
    for (const m of detectLine(text)) {
      const b = at.slice(m.start, m.end).filter(Boolean)
      if (!b.length) continue
      boxes.push({
        cat: m.cat, text: text.slice(m.start, m.end),
        x0: Math.min(...b.map(q => q[0])) - PAD, y0: Math.min(...b.map(q => q[1])) - PAD,
        x1: Math.max(...b.map(q => q[2])) + PAD, y1: Math.max(...b.map(q => q[3])) + PAD,
      })
    }
  }
  return boxes
}

// Both readings usually find the same secret: join boxes that overlap on the same row.
export function merge(boxes) {
  const mid = b => (b.y0 + b.y1) / 2
  const same = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && ((mid(a) > b.y0 && mid(a) < b.y1) || (mid(b) > a.y0 && mid(b) < a.y1))
  let out = []
  for (const box of boxes) {
    let next = { x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1, cats: [box.cat], text: box.text }
    for (let hit; (hit = out.find(o => same(o, next)));) {
      out = out.filter(o => o !== hit)
      next = {
        x0: Math.min(hit.x0, next.x0), y0: Math.min(hit.y0, next.y0), x1: Math.max(hit.x1, next.x1), y1: Math.max(hit.y1, next.y1),
        cats: [...new Set([...hit.cats, ...next.cats])], text: hit.text.length >= next.text.length ? hit.text : next.text,
      }
    }
    out.push(next)
  }
  return out.sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0)
}
