// What the backdrop looks like right now, going by the visitor's own clock: a colour for the
// month and a brightness for the hour. An idea borrowed from the PS3 menu, with our own colours.

export type Rgb = [number, number, number]

export type WaveMood = {
  hue: number // base colour, in degrees
  level: number // brightness, 1 is the reference
  ribbons: [Rgb, Rgb, Rgb]
  highlight: Rgb // folds, edges and motes
  motes: number // how strongly the motes show
  body: number // how solid a ribbon is between its folds
  sheen: number // how strongly the silk shines and shows its threads
  glowTop: string
  glowBottom: string
}

// One base hue per month, January first. December is the site's own blue and cyan.
const MONTH_HUES = [218, 252, 148, 322, 166, 268, 188, 224, 288, 34, 14, 200]

function hsl(hue: number, saturation: number, lightness: number): Rgb {
  const h = ((hue % 360) + 360) % 360
  const reach = saturation * Math.min(lightness, 1 - lightness)
  const channel = (n: number) => {
    const k = (n + h / 30) % 12
    return lightness - reach * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [channel(0), channel(8), channel(4)]
}

const rgba = ([r, g, b]: Rgb, alpha: number) =>
  `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${alpha.toFixed(3)})`

// A month keeps its own colour; only in the few days around the turn of a month does it blend
// with its neighbour, so nothing jumps overnight.
const BLEND_DAYS = 4

function hueOn(date: Date): number {
  const month = date.getMonth()
  const days = new Date(date.getFullYear(), month + 1, 0).getDate()
  const fromStart = date.getDate() - 0.5
  const fromEdge = Math.min(fromStart, days - fromStart)
  if (fromEdge >= BLEND_DAYS) return MONTH_HUES[month]

  const neighbour = MONTH_HUES[(month + (fromStart < days / 2 ? 11 : 1)) % 12]
  const turn = ((neighbour - MONTH_HUES[month] + 540) % 360) - 180 // the short way round
  return MONTH_HUES[month] + turn * 0.5 * (1 - fromEdge / BLEND_DAYS) // half and half at the edge
}

// Brightest at 13:00, dimmest at 01:00.
const levelAt = (hour: number) => 0.95 + 0.3 * Math.cos(((hour - 13) / 24) * Math.PI * 2)

// `?month=10&hour=2` in the address previews another month or hour. On a light page the same
// hues are used darker, because there the ribbons shade the white instead of lighting the black.
export function waveMood(now: Date, search: string, light = false): WaveMood {
  const params = new URLSearchParams(search)
  const month = Number(params.get('month'))
  const hourParam = params.get('hour')
  const hour = hourParam === null ? NaN : Number(hourParam)

  const hue = Number.isInteger(month) && month >= 1 && month <= 12 ? MONTH_HUES[month - 1] : hueOn(now)
  const level = levelAt(hour >= 0 && hour < 24 ? hour : now.getHours() + now.getMinutes() / 60)

  if (light) {
    const calmLevel = 1 + (level - 0.95) * 0.4 // the hour matters less on white
    return {
      hue,
      level: calmLevel * 1.15,
      ribbons: [hsl(hue + 8, 0.75, 0.48), hsl(hue - 14, 0.8, 0.4), hsl(hue + 38, 0.68, 0.56)],
      highlight: hsl(hue, 0.75, 0.42),
      motes: 0.5,
      body: 1.1,
      sheen: 0.35,
      glowTop: rgba(hsl(hue + 27, 0.8, 0.66), 0.16 * calmLevel),
      glowBottom: rgba(hsl(hue - 8, 0.8, 0.55), 0.12 * calmLevel),
    }
  }

  return {
    hue,
    level,
    ribbons: [hsl(hue + 8, 0.85, 0.57), hsl(hue - 26, 0.82, 0.52), hsl(hue + 56, 0.82, 0.66)],
    highlight: hsl(hue, 0.9, 0.86),
    motes: level,
    body: 0.6,
    sheen: 1,
    glowTop: rgba(hsl(hue + 27, 0.48, 0.42), 0.16 * level),
    glowBottom: rgba(hsl(hue - 8, 0.78, 0.31), 0.14 * level),
  }
}
