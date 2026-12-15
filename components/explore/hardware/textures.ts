// Surface textures drawn on a canvas, so the hardware needs no image files.
// Everything is seeded: the same board comes out the same every time.

import * as THREE from 'three'

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return { canvas, g: canvas.getContext('2d')! }
}

function toTexture(canvas: HTMLCanvasElement, colour: boolean, repeat?: [number, number]) {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace
  texture.anisotropy = 8
  if (repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(repeat[0], repeat[1])
  }
  texture.needsUpdate = true
  return texture
}

// A circuit board seen from above. `width`/`depth` are the board's size in scene units, so the
// traces can be aimed at the chips that sit on it.
export function pcbTextures(width: number, depth: number, die: [number, number], chips: [number, number][], w = 2048) {
  const h = Math.round((w * depth) / width)
  const colour = makeCanvas(w, h)
  const bump = makeCanvas(w, h)
  const rough = makeCanvas(w, h)
  const rand = rng(7)
  const px = (x: number) => ((x + width / 2) / width) * w
  const py = (z: number) => (1 - (z + depth / 2) / depth) * h // canvas y runs opposite to z

  colour.g.fillStyle = '#0b3a2d'
  colour.g.fillRect(0, 0, w, h)
  bump.g.fillStyle = '#2a2a2a'
  bump.g.fillRect(0, 0, w, h)
  rough.g.fillStyle = '#9a9a9a'
  rough.g.fillRect(0, 0, w, h)

  // Fine grain in the solder mask
  for (let i = 0; i < 9000; i++) {
    const shade = rand() > 0.5 ? '255,255,255' : '0,0,0'
    colour.g.fillStyle = `rgba(${shade},${0.015 + rand() * 0.03})`
    colour.g.fillRect(rand() * w, rand() * h, 2 + rand() * 6, 1 + rand() * 3)
  }

  // A trace shows through the mask as a slightly lighter, raised line.
  const trace = (points: [number, number][], lineWidth: number) => {
    for (const [target, stroke, alpha] of [
      [colour.g, '#1b6a52', 0.8],
      [bump.g, '#ffffff', 1],
      [rough.g, '#5a5a5a', 1],
    ] as const) {
      target.globalAlpha = alpha
      target.strokeStyle = stroke
      target.lineWidth = lineWidth
      target.lineJoin = 'round'
      target.lineCap = 'round'
      target.beginPath()
      points.forEach(([x, y], i) => (i === 0 ? target.moveTo(x, y) : target.lineTo(x, y)))
      target.stroke()
      target.globalAlpha = 1
    }
  }

  // Memory buses: a bundle of parallel traces from the GPU to every memory chip, bending at 45 degrees.
  const [dx, dz] = die
  for (const [cx, cz] of chips) {
    const sx = px(dx + Math.sign(cx - dx) * 0.38 * (Math.abs(cx - dx) > Math.abs(cz - dz) ? 1 : 0.4))
    const sy = py(dz + Math.sign(cz - dz) * 0.38 * (Math.abs(cz - dz) >= Math.abs(cx - dx) ? 1 : 0.4))
    const ex = px(cx)
    const ey = py(cz)
    for (let k = 0; k < 9; k++) {
      const offset = (k - 4) * 9
      const midX = sx + (ex - sx) * 0.55
      const horizontalFirst = Math.abs(ex - sx) > Math.abs(ey - sy)
      const pts: [number, number][] = horizontalFirst
        ? [[sx, sy + offset], [midX, sy + offset], [midX + Math.abs(ey - sy) * 0.4 * Math.sign(ex - sx), ey + offset * 0.6], [ex, ey + offset * 0.6]]
        : [[sx + offset, sy], [sx + offset, sy + (ey - sy) * 0.55], [ex + offset * 0.6, ey - (ey - sy) * 0.1], [ex + offset * 0.6, ey]]
      trace(pts, 4)
    }
  }
  // Power and signal traces elsewhere
  for (let i = 0; i < 110; i++) {
    const x = rand() * w
    const y = rand() * h
    const length = 60 + rand() * 260
    const pts: [number, number][] = rand() > 0.5 ? [[x, y], [x + length, y], [x + length + 40, y + 40 * (rand() > 0.5 ? 1 : -1)]] : [[x, y], [x, y + length], [x + 40 * (rand() > 0.5 ? 1 : -1), y + length + 40]]
    trace(pts, 3 + rand() * 3)
  }
  // Wide power planes near the card edge
  for (let i = 0; i < 4; i++) trace([[w * 0.62, h * (0.18 + i * 0.07)], [w * 0.96, h * (0.18 + i * 0.07)]], 16)

  // Vias: small gold-ringed holes
  for (let i = 0; i < 520; i++) {
    const x = rand() * w
    const y = rand() * h
    colour.g.fillStyle = '#c9a227'
    colour.g.beginPath()
    colour.g.arc(x, y, 4.5, 0, Math.PI * 2)
    colour.g.fill()
    colour.g.fillStyle = '#06201a'
    colour.g.beginPath()
    colour.g.arc(x, y, 1.8, 0, Math.PI * 2)
    colour.g.fill()
    bump.g.fillStyle = '#ffffff'
    bump.g.beginPath()
    bump.g.arc(x, y, 4.5, 0, Math.PI * 2)
    bump.g.fill()
  }

  // Silkscreen: component outlines and reference codes in white ink
  colour.g.strokeStyle = 'rgba(225,235,230,0.55)'
  colour.g.fillStyle = 'rgba(225,235,230,0.6)'
  colour.g.lineWidth = 3
  colour.g.font = '20px monospace'
  for (let i = 0; i < 70; i++) {
    const x = rand() * (w - 120)
    const y = rand() * (h - 60)
    if (rand() > 0.45) colour.g.strokeRect(x, y, 30 + rand() * 60, 14 + rand() * 30)
    else colour.g.fillText(`${['R', 'C', 'L', 'Q', 'U'][Math.floor(rand() * 5)]}${Math.floor(100 + rand() * 1900)}`, x, y)
  }

  return {
    map: toTexture(colour.canvas, true),
    bumpMap: toTexture(bump.canvas, false),
    roughnessMap: toTexture(rough.canvas, false),
  }
}

// Brushed metal: fine lines along one direction, used as a roughness map.
export function brushed(seed = 3, repeat: [number, number] = [1, 1]) {
  const { canvas, g } = makeCanvas(1024, 1024)
  const rand = rng(seed)
  for (let y = 0; y < 1024; y++) {
    const shade = 105 + Math.floor(rand() * 70)
    g.fillStyle = `rgb(${shade},${shade},${shade})`
    g.fillRect(0, y, 1024, 1)
  }
  return toTexture(canvas, false, repeat)
}

// Die shot: blocks of structure under a seal ring.
export function dieTexture(seed: number, width = 512, height = 384) {
  const { canvas, g } = makeCanvas(width, height)
  const rand = rng(seed)
  g.fillStyle = '#10151f'
  g.fillRect(0, 0, width, height)
  const palette = ['#1c2335', '#232b42', '#182030', '#2a3452', '#1f283d']
  const cols = 7
  const rows = 5
  const gap = 6
  const margin = 22
  const cellW = (width - margin * 2 - gap * (cols - 1)) / cols
  const cellH = (height - margin * 2 - gap * (rows - 1)) / rows
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = margin + c * (cellW + gap)
      const y = margin + r * (cellH + gap)
      g.fillStyle = palette[Math.floor(rand() * palette.length)]
      g.fillRect(x, y, cellW, cellH)
      // dense regular structure inside a block
      g.strokeStyle = `rgba(120,140,190,${0.1 + rand() * 0.18})`
      g.lineWidth = 1
      const vertical = rand() > 0.5
      for (let k = 0; k < (vertical ? cellW : cellH); k += 3) {
        g.beginPath()
        if (vertical) {
          g.moveTo(x + k, y)
          g.lineTo(x + k, y + cellH)
        } else {
          g.moveTo(x, y + k)
          g.lineTo(x + cellW, y + k)
        }
        g.stroke()
      }
    }
  }
  g.strokeStyle = '#46547a'
  g.lineWidth = 5
  g.strokeRect(6, 6, width - 12, height - 12)
  // bond pads along the edge
  g.fillStyle = '#7a86a8'
  for (let k = 14; k < width - 14; k += 12) {
    g.fillRect(k, 10, 5, 5)
    g.fillRect(k, height - 15, 5, 5)
  }
  return toTexture(canvas, true)
}

// Laser-etched text on a dark chip package.
export function chipLabel(lines: string[], size = 256, seed = 1) {
  const { canvas, g } = makeCanvas(size, size)
  const rand = rng(seed)
  g.fillStyle = '#0c0c0f'
  g.fillRect(0, 0, size, size)
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = `rgba(255,255,255,${0.01 + rand() * 0.025})`
    g.fillRect(rand() * size, rand() * size, 2, 2)
  }
  g.fillStyle = 'rgba(190,195,205,0.78)'
  g.textBaseline = 'middle'
  lines.forEach((line, i) => {
    g.font = `${i === 0 ? 34 : 22}px monospace`
    g.fillText(line, size * 0.12, size * (0.3 + i * 0.17))
  })
  // pin 1 marker
  g.beginPath()
  g.arc(size * 0.86, size * 0.14, size * 0.035, 0, Math.PI * 2)
  g.fill()
  return toTexture(canvas, true)
}

// The nickel heat spreader of a processor: brushed plating with engraved text.
export function lidTextures() {
  const size = 1024
  const colour = makeCanvas(size, size)
  const bump = makeCanvas(size, size)
  const rough = makeCanvas(size, size)
  const rand = rng(11)
  colour.g.fillStyle = '#c9ced8'
  colour.g.fillRect(0, 0, size, size)
  bump.g.fillStyle = '#808080'
  bump.g.fillRect(0, 0, size, size)
  rough.g.fillStyle = '#707070'
  rough.g.fillRect(0, 0, size, size)
  // concentric machining marks
  for (let i = 0; i < 160; i++) {
    const shade = 195 + Math.floor(rand() * 40)
    colour.g.strokeStyle = `rgba(${shade},${shade},${shade + 6},0.35)`
    colour.g.lineWidth = 1
    colour.g.beginPath()
    colour.g.arc(size / 2, size / 2, 20 + i * 4.4, 0, Math.PI * 2)
    colour.g.stroke()
    rough.g.strokeStyle = `rgba(${60 + Math.floor(rand() * 60)},0,0,0.5)`
    rough.g.beginPath()
    rough.g.arc(size / 2, size / 2, 20 + i * 4.4, 0, Math.PI * 2)
    rough.g.stroke()
  }
  // engraved text
  for (const [target, ink] of [
    [colour.g, '#6b717d'],
    [bump.g, '#202020'],
  ] as const) {
    target.fillStyle = ink
    target.textAlign = 'center'
    target.font = 'bold 86px monospace'
    target.fillText('CPU', size / 2, size * 0.44)
    target.font = '34px monospace'
    target.fillText('ILLUSTRATIVE MODEL', size / 2, size * 0.54)
    target.font = '26px monospace'
    target.fillText('0000-0000-0000 · A1', size / 2, size * 0.62)
    target.fillRect(size * 0.28, size * 0.68, size * 0.44, 3)
  }
  return {
    map: toTexture(colour.canvas, true),
    bumpMap: toTexture(bump.canvas, false),
    roughnessMap: toTexture(rough.canvas, false),
  }
}

// The backplate: dark anodised metal with an engraved name.
export function backplateTextures(width: number, depth: number) {
  const w = 2048
  const h = Math.round((w * depth) / width)
  const colour = makeCanvas(w, h)
  const bump = makeCanvas(w, h)
  const rand = rng(5)
  colour.g.fillStyle = '#272b34'
  colour.g.fillRect(0, 0, w, h)
  bump.g.fillStyle = '#808080'
  bump.g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y++) {
    const shade = rand() * 22
    colour.g.fillStyle = `rgba(255,255,255,${shade / 600})`
    colour.g.fillRect(0, y, w, 1)
  }
  for (const [target, ink] of [
    [colour.g, '#4a505e'],
    [bump.g, '#181818'],
  ] as const) {
    target.fillStyle = ink
    target.font = `bold ${Math.round(h * 0.2)}px monospace`
    target.textAlign = 'left'
    target.fillText('PERFHUB', w * 0.08, h * 0.52)
    target.font = `${Math.round(h * 0.06)}px monospace`
    target.fillText('FRAME-TIME MODEL · X-RAY', w * 0.08, h * 0.64)
  }
  return {
    map: toTexture(colour.canvas, true),
    bumpMap: toTexture(bump.canvas, false),
  }
}
