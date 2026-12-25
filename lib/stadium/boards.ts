// Text on the LED screens and perimeter boards, drawn on canvases. Red is lit ink, green a dark plate.
import * as THREE from 'three'
import { BOARD_TALL, BOARD_TILE, SCREEN_TALL, SCREEN_TILE, SIDE_TALL } from './shaders'

export type BoardText = { venue: string; seat: string[]; ticker: string[] }

const INK = '#ff0000'
const PLATE = '#00ff00'

export class Boards {
  readonly screen: THREE.CanvasTexture
  readonly board: THREE.CanvasTexture

  constructor(
    private font: string,
    size: number,
    anisotropy: number,
  ) {
    const make = (w: number, h: number) => {
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const texture = new THREE.CanvasTexture(canvas)
      texture.wrapS = THREE.RepeatWrapping
      texture.anisotropy = anisotropy
      return texture
    }
    this.screen = make(size, Math.round((size * (SIDE_TALL + SCREEN_TALL)) / SCREEN_TILE))
    this.board = make(size, Math.round((size * BOARD_TALL) / BOARD_TILE))
  }

  draw(text: BoardText) {
    this.drawScreen(text)
    this.drawBoard(text.ticker)
  }

  private drawScreen({ venue, seat }: BoardText) {
    const canvas = this.screen.image as HTMLCanvasElement
    const c = canvas.getContext('2d')!
    const m = canvas.width / SCREEN_TILE // pixels in a metre
    c.globalCompositeOperation = 'source-over'
    c.fillStyle = '#000'
    c.fillRect(0, 0, canvas.width, canvas.height)
    c.globalCompositeOperation = 'lighter'
    c.textBaseline = 'middle'
    const mid = canvas.width / 2

    const line = (s: string, x: number, y: number, tall: number, widest: number, spacing = 0.08) => {
      c.textAlign = 'center'
      c.letterSpacing = `${tall * spacing * m}px`
      c.font = `700 ${tall * m}px ${this.font}`
      const w = c.measureText(s).width
      if (w > widest * m) c.font = `700 ${(tall * m * widest * m) / w}px ${this.font}`
      c.fillStyle = INK
      c.fillText(s, x + (tall * spacing * m) / 2, y * m)
    }
    const plate = (x: number, y: number, w: number, h: number) => {
      c.fillStyle = PLATE
      c.beginPath()
      c.roundRect(x - (w * m) / 2, (y - h / 2) * m, w * m, h * m, 0.5 * m)
      c.fill()
    }

    // The long sides: the name in the middle, the chosen seat to the left and right of it
    line(venue, mid, SIDE_TALL / 2 + 0.1, 2.5, 34)
    for (const side of [-1, 1]) {
      const x = mid + side * 32 * m
      if (seat.length) {
        plate(x, SIDE_TALL / 2, 17, 4.6)
        line(seat[0], x, SIDE_TALL / 2 - 0.95, 1.5, 15)
        line(seat[1], x, SIDE_TALL / 2 + 1.05, 1.25, 15)
      }
    }
    // The ends are taller
    const top = SIDE_TALL
    line(venue, mid, top + (seat.length ? 3.9 : SCREEN_TALL / 2), 3.6, 46)
    if (seat.length) {
      plate(mid, top + 7.8, 34, 2.8)
      line(seat.join('  ·  '), mid, top + 7.85, 1.6, 31)
    }
    this.screen.needsUpdate = true
  }

  private drawBoard(ticker: string[]) {
    const canvas = this.board.image as HTMLCanvasElement
    const c = canvas.getContext('2d')!
    c.fillStyle = '#000'
    c.fillRect(0, 0, canvas.width, canvas.height)
    c.fillStyle = INK
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    const px = canvas.height * 0.62
    c.letterSpacing = `${px * 0.12}px`
    ticker.forEach((s, i) => {
      c.font = `700 ${px}px ${this.font}`
      const room = (canvas.width / ticker.length) * 0.86
      const w = c.measureText(s).width
      if (w > room) c.font = `700 ${(px * room) / w}px ${this.font}`
      c.fillText(s, (canvas.width * (i + 0.5)) / ticker.length, canvas.height * 0.53)
    })
    this.board.needsUpdate = true
  }

  dispose() {
    this.screen.dispose()
    this.board.dispose()
  }
}
