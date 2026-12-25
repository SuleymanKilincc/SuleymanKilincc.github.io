// Draws the stadium and moves the camera. Plain three.js, driven by components/showcase.
import * as THREE from 'three'
import { BlendFunction, BloomEffect, Effect, EffectComposer, EffectPass, Pass, RenderPass } from 'postprocessing'
import { N8AOPostPass } from 'n8ao'
import { GpuTimer } from './gpuTimer'
import { Boards, type BoardText } from './boards'
import { asset, curvePoint, seatAt, type Section, type StadiumModel, type Stand } from './model'
import { GLASS_FRAGMENT, KIND, SEAT_FRAGMENT, SEAT_VERTEX, SKY_FRAGMENT, SKY_VERTEX, STATIC_FRAGMENT, STATIC_VERTEX, SURFACES, TONE } from './shaders'
import { Tracer } from './tracer'

export type Quality = 'low' | 'high' | 'ultra'
export type Mode = 'stand' | 'sector' | 'seat' | 'view'
export type EngineEvents = {
  hoverStand?: (stand: Stand | null) => void
  hoverSection?: (id: number | null) => void
  hoverSeat?: (index: number | null) => void
  pickStand?: (stand: Stand) => void
  pickSection?: (id: number) => void
  pickSeat?: (index: number) => void
  arrive?: () => void
  trace?: (share: number | null) => void // progress of the ray traced picture, 0..1
  look?: (bearing: number) => void
  lost?: () => void // the browser took the graphics card away; make a new engine
}

type Settings = { dpr: number; floor: number; post: boolean; near: number; middle: number; trace: boolean; idleFps: number; text: number }
const SETTINGS: Record<Quality, Settings> = {
  low: { dpr: 1.25, floor: 0.7, post: false, near: 0, middle: 4.5, trace: false, idleFps: 20, text: 2048 },
  high: { dpr: 1.75, floor: 1, post: true, near: 2.2, middle: 10, trace: false, idleFps: 30, text: 4096 },
  ultra: { dpr: 2, floor: 1, post: true, near: 3, middle: 13, trace: true, idleFps: 30, text: 4096 },
}

const EXPOSURE = 1.18
const LAMP = 0.16 // the lamps as seen by the camera; at full strength they would only bloom
const ORBIT_FOV = 40
const TAU = Math.PI * 2
const STANDS: Stand[] = ['west', 'south', 'east', 'north']
// Heading from the pitch to each stand (0 = south, a quarter turn = east)
const STAND_YAW: Record<Stand, number> = { south: 0, east: Math.PI / 2, north: Math.PI, west: -Math.PI / 2 }
// Parts that are lifted off while choosing, so the seats lie open
const ROOF = new Set(['deck', 'steel', 'lamps', 'screen', 'casing', 'soffit', 'glow', 'shell'])
const CUT = 36 // just under the screens

type Pose = { position: THREE.Vector3; yaw: number; pitch: number; fov: number; cut: number }

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
// Works in both directions: a may be larger than b
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const turn = (from: number, to: number) => from + ((((to - from + Math.PI) % TAU) + TAU) % TAU) - Math.PI
const heading = (yaw: number, pitch: number, out = new THREE.Vector3()) => out.set(Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.sin(yaw) * Math.cos(pitch))

class ToneEffect extends Effect {
  constructor(exposure: THREE.Uniform) {
    super(
      'ToneEffect',
      /* glsl */ `
        uniform float uExposure;
        ${TONE}
        float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
        void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
          vec2 q = uv - 0.5;
          vec3 c = inputColor.rgb * (1.0 - 0.32 * dot(q, q));
          outputColor = vec4(toDisplay(c * uExposure) + (grain(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
        }`,
      { blendFunction: BlendFunction.SRC, uniforms: new Map([['uExposure', exposure]]) },
    )
  }
}

// Fades the ray traced picture in over the normal one
class TracePass extends Pass {
  private material: THREE.ShaderMaterial
  constructor() {
    super('TracePass')
    this.material = new THREE.ShaderMaterial({
      uniforms: { tBase: { value: null }, tTrace: { value: null }, tOver: { value: null }, uCount: { value: 1 }, uRow: { value: 0 }, uShare: { value: 0 } },
      vertexShader: /* glsl */ `void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tBase, tOver;
        uniform highp sampler2D tTrace;
        uniform float uCount, uRow, uShare;
        void main() {
          ivec2 p = ivec2(gl_FragCoord.xy);
          vec3 base = texelFetch(tBase, p, 0).rgb;
          vec4 t = texelFetch(tTrace, p, 0) / max(uCount + (gl_FragCoord.y < uRow ? 1.0 : 0.0), 1.0);
          vec4 over = texelFetch(tOver, p, 0);
          vec3 traced = t.rgb + max(1.0 - t.a, 0.0) * base;
          traced = traced * (1.0 - over.a) + over.rgb;
          gl_FragColor = vec4(mix(base, traced, uShare), 1.0);
        }`,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    })
    this.fullscreenMaterial = this.material
    this.enabled = false
  }
  set(trace: THREE.Texture, over: THREE.Texture, count: number, row: number, share: number) {
    const u = this.material.uniforms
    u.tTrace.value = trace
    u.tOver.value = over
    u.uCount.value = count
    u.uRow.value = row
    u.uShare.value = share
  }
  render(renderer: THREE.WebGLRenderer, input: THREE.WebGLRenderTarget, output: THREE.WebGLRenderTarget) {
    this.material.uniforms.tBase.value = input.texture
    renderer.setRenderTarget(this.renderToScreen ? null : output)
    renderer.render(this.scene, this.camera)
  }
}

type SeatGroup = { mesh: THREE.Mesh; stand: Stand; ids: Uint32Array; place: THREE.InstancedBufferAttribute; mark: THREE.IUniform; dim: THREE.IUniform }

export class StadiumEngine {
  readonly canvas: HTMLCanvasElement
  readonly quality: Quality
  private settings: Settings
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private clear = new THREE.Group() // see-through parts, drawn over a ray traced picture on their own
  private solid = new THREE.Group()
  private camera = new THREE.PerspectiveCamera(50, 1, 0.12, 1600)
  private composer: EffectComposer | null = null
  private ao: N8AOPostPass | null = null
  private tracePass: TracePass | null = null
  private tracer: Tracer | null = null
  private overlay: THREE.WebGLRenderTarget | null = null
  private overlayFresh = false
  private boards: Boards
  private timer: GpuTimer
  private exposure = new THREE.Uniform(EXPOSURE)
  private shared: Record<string, THREE.IUniform>
  private groups: SeatGroup[] = []
  private slot: Int32Array // where each seat sits inside its group
  private groupOf: Uint8Array
  private near: { close: THREE.Mesh; middle: THREE.Mesh; marker: THREE.Mesh }
  private hidden: number[] = []
  private junk: { dispose: () => void }[] = []

  private mode: Mode = 'stand'
  private pose: Pose = { position: new THREE.Vector3(), yaw: 0, pitch: 0, fov: 50, cut: CUT }
  private flight: { from: Pose; to: Pose; mid: THREE.Vector3; mid2: THREE.Vector3; start: number; time: number; toView: boolean } | null = null
  private orbit = { yaw: 0.6, pitch: 0.7, distance: 190, target: new THREE.Vector3(0, 8, 0) }
  private want = { yaw: 0.6, pitch: 0.7, distance: 190, target: new THREE.Vector3(0, 8, 0) }
  private view = { yaw: 0, pitch: 0, fov: 62, speedYaw: 0, speedPitch: 0, home: { yaw: 0, pitch: 0 } }
  private eye = new THREE.Vector3()
  private section: Section | null = null
  private stand: Stand | null = null
  private pointers = new Map<number, { x: number; y: number }>()
  private drag = { moved: 0, pinch: 0, x: 0, y: 0, at: 0, id: -1 }
  private hover: { x: number; y: number } | null = null
  private hovered = -1
  private keys = new Set<string>()
  private raf = 0
  private last = 0
  private drawn = 0
  private still = 0 // seconds since the camera last moved
  private wake = 0
  private share = 0
  private scale = 1
  private slow = 0
  private paused = false
  private size = { w: 1, h: 1 }
  private home = 200 // the distance at which the current choice fills the picture
  private looked = NaN // the last heading the page was told
  private inset = { right: 0, bottom: 0 } // part of the canvas that the page covers while choosing
  private observer: ResizeObserver
  private abort = new AbortController()
  private disposed = false

  static async create(container: HTMLElement, model: StadiumModel, quality: Quality, options: { font: string; reducedMotion: boolean; events: EngineEvents }) {
    const engine = new StadiumEngine(container, model, quality, options)
    try {
      await engine.loadPictures()
    } catch (e) {
      engine.dispose()
      throw e
    }
    return engine
  }

  private constructor(
    private container: HTMLElement,
    private model: StadiumModel,
    quality: Quality,
    private options: { font: string; reducedMotion: boolean; events: EngineEvents },
  ) {
    this.quality = quality
    this.settings = SETTINGS[quality]
    this.canvas = document.createElement('canvas')
    this.canvas.className = 'absolute inset-0 h-full w-full touch-none select-none outline-none'
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: !this.settings.post, powerPreference: 'high-performance', alpha: false, stencil: false })
    // The shaders write display values themselves
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    this.renderer.toneMapping = THREE.NoToneMapping
    this.renderer.info.autoReset = false
    this.canvas.addEventListener('webglcontextlost', () => options.events.lost?.(), { signal: this.abort.signal })
    this.timer = new GpuTimer(this.renderer.getContext() as WebGL2RenderingContext)
    this.boards = new Boards(options.font, Math.min(this.settings.text, this.renderer.capabilities.maxTextureSize), Math.min(8, this.renderer.capabilities.getMaxAnisotropy()))
    this.shared = {
      uLightMax: { value: model.lightMax },
      uGamma: { value: model.gamma },
      uExposure: this.exposure,
      uTime: { value: 0 },
      uCut: { value: CUT },
      uEnv: { value: null },
      uSky: { value: null },
      uConcrete: { value: null },
      uScreenText: { value: this.boards.screen },
      uBoardText: { value: this.boards.board },
      uLightMap: { value: null },
      uPitchMap: { value: null },
      uHot: { value: -9 },
      uPicked: { value: -9 },
    }
    this.camera.rotation.order = 'YXZ'
    this.scene.add(this.solid, this.clear)
    this.slot = new Int32Array(model.seats.count)
    this.groupOf = new Uint8Array(model.seats.count)
    this.buildFixed()
    this.buildSeats()
    this.near = { close: this.nearSeats(0), middle: this.nearSeats(1), marker: this.nearSeats(this.settings.near ? 0 : 1, 1) }
    this.buildSky()
    if (this.settings.post) this.buildPost()
    container.appendChild(this.canvas)
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(container)
    this.resize()
    this.listen()
    this.orbitHome()
    Object.assign(this.orbit, { ...this.want, target: this.want.target.clone() })
  }

  // ---------------------------------------------------------------- building

  private keep<T extends { dispose: () => void }>(x: T) {
    this.junk.push(x)
    return x
  }

  private defines(extra: Record<string, number | string> = {}) {
    return this.settings.post ? extra : { ...extra, TO_SCREEN: 1 }
  }

  private buildFixed() {
    const { model } = this
    for (const m of model.meshes) {
      const g = this.keep(new THREE.BufferGeometry())
      g.setAttribute('position', new THREE.BufferAttribute(m.position, 3))
      g.setAttribute('normal', new THREE.BufferAttribute(m.normal, 3, true))
      if (m.light) g.setAttribute('aLight', new THREE.BufferAttribute(m.light, 3, true))
      if (m.lightUv) g.setAttribute('aLightUv', new THREE.BufferAttribute(m.lightUv, 2))
      if (m.uv) g.setAttribute('aUv', new THREE.BufferAttribute(m.uv, 2))
      g.setIndex(new THREE.BufferAttribute(m.index, 1))
      const seeThrough = m.material === 'glass' || m.material === 'net'
      const name = m.name === 'steps' ? 'step' : m.material
      const surface = SURFACES[name]
      const defines: Record<string, number> = {}
      let kind: number = surface?.kind ?? KIND.plain
      let colour = model.albedo[name] ?? [1, 1, 1]
      if (m.material === 'led') {
        kind = m.name === 'screen' ? KIND.screen : m.name === 'ribbon' ? KIND.ribbon : KIND.boards
        defines.LED = 1
      } else if (m.material === 'lamp' || m.material === 'glow') {
        const k = m.material === 'lamp' ? LAMP : 1
        colour = model.emit[m.material].map(v => v * k) as [number, number, number]
        defines.LAMP = 1
      } else if (m.light) defines.VERTEX_LIGHT = 1
      const flag = { [KIND.concrete]: 'CONCRETE', [KIND.grass]: 'GRASS', [KIND.track]: 'TRACK', [KIND.slat]: 'SLAT', [KIND.paving]: 'PAVING' }[kind]
      if (flag) defines[flag] = 1
      if (ROOF.has(m.name)) defines.CUT = 1
      const material = this.keep(
        new THREE.ShaderMaterial({
          vertexShader: STATIC_VERTEX,
          fragmentShader: seeThrough ? GLASS_FRAGMENT : STATIC_FRAGMENT,
          uniforms: {
            ...this.shared,
            uLightMap: m.name === 'pitch' ? this.shared.uPitchMap : this.shared.uLightMap,
            uAlbedo: { value: new THREE.Vector3(...colour) },
            uRough: { value: surface?.rough ?? 0.5 },
            uMetal: { value: surface?.metal ?? 0 },
            uKind: { value: seeThrough ? KIND[m.material as 'glass' | 'net'] : kind },
          },
          defines: this.defines(defines),
          side: THREE.DoubleSide,
          transparent: seeThrough,
          depthWrite: !seeThrough,
        }),
      )
      const mesh = new THREE.Mesh(g, material)
      mesh.name = m.name
      mesh.matrixAutoUpdate = false
      // The nearest and cheapest things first; the grass shader is the dearest, so it goes last
      mesh.renderOrder = m.name === 'pitch' ? 5 : 2
      ;(seeThrough ? this.clear : this.solid).add(mesh)
    }
  }

  private seatGeometry(level: number, count: number) {
    const m = this.model.seatMeshes[level]
    const g = this.keep(new THREE.InstancedBufferGeometry())
    g.setAttribute('position', new THREE.BufferAttribute(m.position, 3))
    g.setAttribute('normal', new THREE.BufferAttribute(m.normal, 3))
    g.setAttribute('aZoneA', new THREE.BufferAttribute(m.zoneA, 3, true))
    g.setAttribute('aZoneB', new THREE.BufferAttribute(m.zoneB, 3, true))
    g.setAttribute('aAo', new THREE.BufferAttribute(m.ao, 1, true))
    g.setAttribute('aPart', new THREE.BufferAttribute(m.part, 1, true))
    g.setIndex(new THREE.BufferAttribute(m.index, 1))
    g.setAttribute('aPlace', new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4))
    g.setAttribute('aLightA', new THREE.InstancedBufferAttribute(new Uint8Array(count * 4), 4, true))
    g.setAttribute('aLightB', new THREE.InstancedBufferAttribute(new Uint8Array(count * 4), 4, true))
    g.setAttribute('aSection', new THREE.InstancedBufferAttribute(new Float32Array(count), 1))
    g.instanceCount = count
    return g
  }

  private seatMaterial(near: boolean) {
    return this.keep(
      new THREE.ShaderMaterial({
        vertexShader: SEAT_VERTEX,
        fragmentShader: SEAT_FRAGMENT,
        uniforms: {
          ...this.shared,
          uAlbedo: { value: new THREE.Vector3(...this.model.albedo.seat) },
          uRough: { value: SURFACES.seat.rough },
          uStandMark: { value: 0 },
          uDim: { value: 1 },
        },
        defines: this.defines(near ? { NEAR_SEAT: 1 } : {}),
        side: THREE.DoubleSide,
      }),
    )
  }

  private fillSeat(g: THREE.BufferGeometry, k: number, s: number, section: number) {
    const { position, yaw, light, tint } = this.model.seats
    ;(g.attributes.aPlace.array as Float32Array).set([position[s * 3], position[s * 3 + 1], position[s * 3 + 2], yaw[s]], k * 4)
    ;(g.attributes.aLightA.array as Uint8Array).set([light[s * 6], light[s * 6 + 1], light[s * 6 + 2], light[s * 6 + 3]], k * 4)
    ;(g.attributes.aLightB.array as Uint8Array).set([light[s * 6 + 4], light[s * 6 + 5], tint[s * 3], tint[s * 3 + 1]], k * 4)
    ;(g.attributes.aSection.array as Float32Array)[k] = section
  }

  private buildSeats() {
    const { sections, seats } = this.model
    const by = new Map<string, Section[]>()
    for (const s of sections) {
      const key = `${s.stand}/${s.ring}`
      if (!by.has(key)) by.set(key, [])
      by.get(key)!.push(s)
    }
    by.forEach(list => {
      const total = list.reduce((n, s) => n + s.count, 0)
      const g = this.seatGeometry(2, total)
      const ids = new Uint32Array(total)
      const box = new THREE.Box3()
      const p = new THREE.Vector3()
      let k = 0
      for (const s of list) {
        for (let i = s.first; i < s.first + s.count; i++, k++) {
          this.fillSeat(g, k, i, s.id)
          ids[k] = i
          this.slot[i] = k
          this.groupOf[i] = this.groups.length
          box.expandByPoint(p.fromArray(seats.position, i * 3))
        }
      }
      box.expandByScalar(1)
      g.boundingSphere = box.getBoundingSphere(new THREE.Sphere())
      const material = this.seatMaterial(false)
      const mesh = new THREE.Mesh(g, material)
      mesh.matrixAutoUpdate = false
      mesh.renderOrder = 1
      this.solid.add(mesh)
      this.groups.push({ mesh, stand: list[0].stand, ids, place: g.attributes.aPlace as THREE.InstancedBufferAttribute, mark: material.uniforms.uStandMark, dim: material.uniforms.uDim })
    })
  }

  private nearSeats(level: number, count = level ? 2600 : 120) {
    const g = this.seatGeometry(level, count)
    g.instanceCount = 0
    const mesh = new THREE.Mesh(g, this.seatMaterial(true))
    mesh.matrixAutoUpdate = false
    mesh.frustumCulled = false
    mesh.visible = false
    this.solid.add(mesh)
    return mesh
  }

  private fillNear(mesh: THREE.Mesh, list: number[]) {
    const g = mesh.geometry as THREE.InstancedBufferGeometry
    const room = g.attributes.aPlace.count
    const n = Math.min(list.length, room)
    for (let k = 0; k < n; k++) this.fillSeat(g, k, list[k], this.sectionOf(list[k]).id)
    for (const name of ['aPlace', 'aLightA', 'aLightB', 'aSection']) g.attributes[name].needsUpdate = true
    g.instanceCount = n
    mesh.visible = n > 0
  }

  private sectionOf(seat: number) {
    return this.model.sections.find(s => seat >= s.first && seat < s.first + s.count)!
  }

  // Seats close to a point get a detailed model; the simple ones they replace are put out of sight
  private detail(centre: THREE.Vector3 | null, whole: Section | null) {
    const { position } = this.model.seats
    const close: number[] = []
    const middle: number[] = []
    if (centre) {
      const { near, middle: reach } = this.settings
      const found: [number, number][] = []
      for (let i = 0; i < this.model.seats.count; i++) {
        const d = Math.hypot(position[i * 3] - centre.x, position[i * 3 + 1] + 1 - centre.y, position[i * 3 + 2] - centre.z)
        if (d < reach) found.push([d, i])
      }
      found.sort((a, b) => a[0] - b[0])
      for (const [d, i] of found) (d < near && close.length < 60 ? close : middle).push(i)
      middle.length = Math.min(middle.length, 800)
    } else if (whole && this.settings.post) for (let i = whole.first; i < whole.first + whole.count; i++) middle.push(i)

    const touched = new Set<number>()
    const put = (seat: number, y: number) => {
      const group = this.groups[this.groupOf[seat]]
      ;(group.place.array as Float32Array)[this.slot[seat] * 4 + 1] = y
      touched.add(this.groupOf[seat])
    }
    for (const s of this.hidden) put(s, position[s * 3 + 1])
    this.hidden = close.concat(middle)
    for (const s of this.hidden) put(s, -9000)
    touched.forEach(g => (this.groups[g].place.needsUpdate = true))
    this.fillNear(this.near.close, close)
    this.fillNear(this.near.middle, middle)
    if (centre) this.tracer?.setNear(close, middle)
  }

  private buildSky() {
    const g = this.keep(new THREE.BoxGeometry(2, 2, 2))
    const m = this.keep(new THREE.ShaderMaterial({ vertexShader: SKY_VERTEX, fragmentShader: SKY_FRAGMENT, uniforms: { ...this.shared }, defines: this.defines(), side: THREE.BackSide, depthWrite: false }))
    const sky = new THREE.Mesh(g, m)
    sky.frustumCulled = false
    sky.renderOrder = 9
    this.solid.add(sky)
  }

  private buildPost() {
    const composer = new EffectComposer(this.renderer, { multisampling: 4, frameBufferType: THREE.HalfFloatType })
    composer.addPass(new RenderPass(this.scene, this.camera))
    const ao = new N8AOPostPass(this.scene, this.camera, 512, 512)
    Object.assign(ao.configuration, { aoSamples: this.quality === 'ultra' ? 16 : 8, denoiseSamples: 4, denoiseRadius: 8, aoRadius: 0.7, distanceFalloff: 0.6, intensity: 2.2, halfRes: true, gammaCorrection: false })
    ao.autoDetectTransparency = false
    ao.configuration.transparencyAware = false
    composer.addPass(ao)
    this.ao = ao
    if (this.settings.trace && Tracer.supported(this.renderer)) {
      this.tracePass = new TracePass()
      composer.addPass(this.tracePass)
      this.overlay = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
    }
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, mipmapBlur: true, luminanceThreshold: 1.1, luminanceSmoothing: 0.6, intensity: 0.22, radius: 0.72 })
    composer.addPass(new EffectPass(this.camera, bloom, new ToneEffect(this.exposure)))
    this.composer = composer
  }

  private async loadPictures() {
    const loader = new THREE.TextureLoader()
    const low = this.quality === 'low'
    const [light, pitch, concrete, sky, env] = await Promise.all([low ? 'light-low.webp' : 'light.webp', 'pitch.webp', 'concrete.webp', 'sky.webp', 'env.webp'].map(n => loader.loadAsync(asset(n))))
    for (const t of [light, pitch]) {
      t.generateMipmaps = false
      t.minFilter = THREE.LinearFilter
      this.keep(t)
    }
    concrete.wrapS = concrete.wrapT = THREE.RepeatWrapping
    concrete.anisotropy = low ? 2 : 8
    this.keep(concrete)
    this.shared.uLightMap.value = light
    this.shared.uPitchMap.value = pitch
    this.shared.uConcrete.value = concrete
    this.shared.uSky.value = this.decodePanorama(sky, this.model.skyMax)
    this.shared.uEnv.value = this.decodePanorama(env, this.model.envMax)
    if (this.disposed) return
    if (this.tracePass) this.tracer = new Tracer(this.renderer, this.model, this.shared, LAMP, this.timer, () => this.dropTracer())
    await this.renderer.compileAsync(this.scene, this.camera)
    if (this.disposed) return
    this.raf = requestAnimationFrame(this.frame)
  }

  private dropTracer() {
    this.tracer?.dispose()
    this.tracer = null
    if (this.tracePass) this.tracePass.enabled = false
    this.options.events.trace?.(null)
  }

  // Panoramas travel as 8 bit pictures; the shaders want real light values with blurred levels
  private decodePanorama(source: THREE.Texture, top: number) {
    source.generateMipmaps = false
    source.minFilter = THREE.LinearFilter
    const image = source.image as HTMLImageElement
    const float = Boolean(this.renderer.extensions.get('EXT_color_buffer_float') || this.renderer.extensions.get('EXT_color_buffer_half_float'))
    const target = new THREE.WebGLRenderTarget(image.width, image.height, {
      type: float ? THREE.HalfFloatType : THREE.UnsignedByteType,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      wrapS: THREE.RepeatWrapping,
      depthBuffer: false,
    })
    const material = new THREE.ShaderMaterial({
      uniforms: { t: { value: source }, top: { value: top }, g: { value: this.model.gamma } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform sampler2D t; uniform float top, g; varying vec2 vUv; void main() { gl_FragColor = vec4(pow(texture2D(t, vUv).rgb, vec3(g)) * top, 1.0); }',
      depthTest: false,
    })
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
    quad.frustumCulled = false
    const scene = new THREE.Scene()
    scene.add(quad)
    this.renderer.setRenderTarget(target)
    this.renderer.render(scene, new THREE.Camera())
    this.renderer.setRenderTarget(null)
    material.dispose()
    quad.geometry.dispose()
    source.dispose()
    this.keep(target)
    return target.texture
  }

  // ---------------------------------------------------------------- where the camera goes

  private get portrait() {
    return this.size.h > this.size.w
  }

  // Distance at which something this large (half sizes, metres) fills the free part of the canvas
  private fit(halfWidth: number, halfHeight: number) {
    const { w, h } = this.size
    const reach = Math.tan((ORBIT_FOV * Math.PI) / 360)
    const free = { w: Math.max(80, w - this.inset.right), h: Math.max(80, h - this.inset.bottom) }
    return Math.max(halfWidth / ((reach * free.w) / h), halfHeight / ((reach * free.h) / h))
  }

  // The page's panel covers this much of the canvas; what matters moves to the open part
  setInset(right: number, bottom: number) {
    if (right === this.inset.right && bottom === this.inset.bottom) return
    this.inset = { right, bottom }
    this.frameUp()
    this.stir()
  }

  private frameUp() {
    if (this.mode === 'stand') this.want.distance = this.fit(116, 78)
    else if (this.mode === 'sector') this.want.distance = this.stand === 'west' || this.stand === 'east' ? this.fit(66, 34) : this.fit(60, 34)
    else if (this.mode === 'seat' && this.section) {
      const { t, d } = this.section
      const { curve } = this.model
      const mid = (d[0] + d[1]) / 2
      const [a, b, m] = [t[0], t[1], (t[0] + t[1]) / 2].map(at => curvePoint(curve, at, mid))
      // How wide the block is, and how far a corner block bends
      const wide = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2
      const bend = Math.hypot(m[0] - (a[0] + b[0]) / 2, m[1] - (a[1] + b[1]) / 2)
      this.want.distance = this.fit(wide * 1.06 + 1.2, (d[1] - d[0]) * 0.55 + bend * 0.5 + 1.6) + bend * 0.4
    }
    this.home = this.want.distance
  }

  private orbitHome() {
    this.want.target.set(0, 6, 0)
    this.want.pitch = 0.78
    this.frameUp()
  }

  private orbitPose(o = this.orbit): Pose {
    const d = heading(o.yaw, -o.pitch)
    return { position: o.target.clone().addScaledVector(d, -o.distance), yaw: o.yaw, pitch: -o.pitch, fov: ORBIT_FOV, cut: this.mode === 'view' ? 90 : CUT }
  }

  // Step 1: the whole bowl from above
  showStands() {
    this.mode = 'stand'
    this.stand = null
    this.section = null
    this.orbitHome()
    this.want.yaw = turn(this.orbit.yaw, this.orbit.yaw)
    this.leave()
    this.paint()
  }

  // Step 2: face one stand
  showSectors(stand: Stand) {
    this.mode = 'sector'
    this.stand = stand
    this.section = null
    const yaw = STAND_YAW[stand]
    const long = stand === 'west' || stand === 'east'
    this.want.target.copy(heading(yaw, 0)).multiplyScalar(long ? 62 : 78).setY(14)
    this.want.yaw = turn(this.orbit.yaw, yaw)
    this.want.pitch = 0.56
    this.frameUp()
    this.leave()
    this.paint()
  }

  // Step 3: come close to one sector
  showSeats(id: number) {
    const s = this.model.sections[id]
    this.mode = 'seat'
    this.section = s
    this.stand = s.stand
    const [x, y] = curvePoint(this.model.curve, (s.t[0] + s.t[1]) / 2, (s.d[0] + s.d[1]) / 2)
    this.want.target.set(x, (s.z[0] + s.z[1]) / 2 + 0.6, -y)
    const [x1, y1] = curvePoint(this.model.curve, (s.t[0] + s.t[1]) / 2, s.d[1] + 1)
    this.want.yaw = turn(this.orbit.yaw, Math.atan2(y1 - y, x1 - x))
    // Look along the slope's normal, or a little lower so the seats stand up
    this.want.pitch = 0.62
    this.frameUp()
    this.leave()
    this.detail(null, s)
    this.paint()
  }

  // Back out of a seat, or glide to the new place
  private leave() {
    this.near.marker.visible = false
    this.setHot(-9)
    if (this.eye.lengthSq() > 0) {
      this.eye.set(0, 0, 0)
      this.detail(null, null)
      Object.assign(this.orbit, { yaw: turn(this.pose.yaw, this.want.yaw), pitch: this.want.pitch, distance: this.want.distance })
      this.orbit.target.copy(this.want.target)
      this.orbit.yaw = this.want.yaw
      this.fly(this.orbitPose(), 2.1, false)
    } else if (this.mode !== 'seat') this.detail(null, null)
    this.stir()
  }

  // Step 4: sit down
  enterSeat(index: number) {
    const s = seatAt(this.model, index)
    const direct = this.mode === 'view' && this.eye.lengthSq() > 0
    this.mode = 'view'
    this.section = s.section
    this.stand = s.section.stand
    this.eye.set(...s.eye)
    this.near.marker.visible = false
    this.setHot(-9)
    this.detail(this.eye, null)
    this.paint()
    const yaw = Math.atan2(s.eye[2], -s.eye[0])
    const pitch = -Math.asin(s.eye[1] / Math.hypot(...s.eye)) * 0.8
    const fov = this.portrait ? 74 : 62
    this.view = { yaw: turn(this.pose.yaw, yaw), pitch, fov, speedYaw: 0, speedPitch: 0, home: { yaw, pitch } }
    this.fly({ position: this.eye.clone(), yaw: this.view.yaw, pitch, fov, cut: 90 }, direct ? 1.3 : 3.4, true)
  }

  private fly(to: Pose, seconds: number, toView: boolean) {
    const from: Pose = { ...this.pose, position: this.pose.position.clone() }
    if (this.options.reducedMotion || !this.last) {
      this.flight = null
      this.pose = { ...to, position: to.position.clone() }
      if (toView) this.options.events.arrive?.()
      this.stir()
      return
    }
    const gap = from.position.distanceTo(to.position)
    // Swing in over the pitch and back into the seat
    const ahead = heading(toView ? to.yaw : from.yaw, 0)
    const lift = Math.min(gap * 0.28, 26)
    const mid = from.position.clone().lerp(to.position, 0.35)
    const mid2 = to.position.clone()
    if (toView) mid2.addScaledVector(ahead, Math.min(gap * 0.4, 22)).add(new THREE.Vector3(0, Math.min(gap * 0.12, 7), 0))
    else mid.copy(from.position).addScaledVector(ahead, Math.min(gap * 0.2, 25)).add(new THREE.Vector3(0, lift, 0))
    this.flight = { from, to, mid, mid2, start: performance.now(), time: seconds * 1000, toView }
    this.stir()
  }

  resetView() {
    this.view.yaw = turn(this.view.yaw, this.view.yaw)
    const home = this.view.home
    this.view.speedYaw = this.view.speedPitch = 0
    const yaw = turn(this.pose.yaw, home.yaw)
    this.view.yaw = yaw
    this.view.pitch = home.pitch
    this.view.fov = this.portrait ? 74 : 62
    this.fly({ position: this.eye.clone(), yaw, pitch: home.pitch, fov: this.view.fov, cut: 90 }, 0.7, true)
  }

  zoom(step: number) {
    this.scaleBy(1 - step * 0.2)
  }

  setText(text: BoardText) {
    this.boards.draw(text)
    this.stir()
  }

  setPaused(on: boolean) {
    this.paused = on
    this.stir()
  }

  // Highlights asked for by the flat map in the page
  hotSection(id: number | null) {
    this.setHot(id ?? -9)
  }
  hotStand(stand: Stand | null) {
    for (const g of this.groups) g.mark.value = stand && g.stand === stand ? 0.75 : 0
    this.stir()
  }
  hotSeat(index: number | null) {
    this.near.marker.visible = false
    if (index !== null) {
      this.fillNear(this.near.marker, [index])
      const m = this.near.marker.material as THREE.ShaderMaterial
      m.uniforms.uStandMark.value = 1.6
      // The real seat is still there underneath, at the same depth
      m.polygonOffset = true
      m.polygonOffsetFactor = -4
      m.polygonOffsetUnits = -40
    }
    this.stir()
  }
  private setHot(id: number) {
    if (this.shared.uHot.value === id) return
    this.shared.uHot.value = id
    this.stir()
  }
  private paint() {
    this.shared.uPicked.value = -9
    for (const g of this.groups) {
      g.mark.value = 0
      g.dim.value = this.mode === 'sector' && g.stand !== this.stand ? 0.35 : this.mode === 'seat' ? 0.45 : 1
    }
    for (const m of [this.near.close, this.near.middle]) (m.material as THREE.ShaderMaterial).uniforms.uDim.value = 1
  }

  // ---------------------------------------------------------------- picking

  private ray = new THREE.Raycaster()

  private seatUnder(x: number, y: number): number {
    const r = this.canvas.getBoundingClientRect()
    this.ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), this.camera)
    const { origin: o, direction: d } = this.ray.ray
    const { position, count } = this.model.seats
    const only = this.mode === 'seat' ? this.section : null
    const from = only ? only.first : 0
    const to = only ? only.first + only.count : count
    const reach = only ? 0.42 : 0.75
    let best = -1
    let score = Infinity
    for (let i = from; i < to; i++) {
      const px = position[i * 3] - o.x
      const py = position[i * 3 + 1] + 0.6 - o.y
      const pz = position[i * 3 + 2] - o.z
      const t = px * d.x + py * d.y + pz * d.z
      if (t <= 0) continue
      const off = px * px + py * py + pz * pz - t * t
      if (off > reach * reach) continue
      const s = only ? off + t * 0.02 : t
      if (s < score) {
        score = s
        best = i
      }
    }
    return best
  }

  private point(x: number, y: number) {
    const e = this.options.events
    if (this.mode === 'view' || this.flight) return
    const seat = this.seatUnder(x, y)
    const s = seat < 0 ? null : this.sectionOf(seat)
    this.canvas.style.cursor = seat < 0 ? 'grab' : 'pointer'
    if (this.mode === 'stand') {
      this.hotStand(s?.stand ?? null)
      e.hoverStand?.(s?.stand ?? null)
    } else if (this.mode === 'sector') {
      const id = s && s.stand === this.stand ? s.id : null
      this.setHot(id ?? -9)
      e.hoverSection?.(id)
    } else if (seat !== this.hovered) {
      this.hovered = seat
      this.hotSeat(seat < 0 ? null : seat)
      e.hoverSeat?.(seat < 0 ? null : seat)
    }
  }

  private pick(x: number, y: number) {
    if (this.mode === 'view' || this.flight) return
    const e = this.options.events
    const seat = this.seatUnder(x, y)
    if (seat < 0) return
    const s = this.sectionOf(seat)
    if (this.mode === 'stand') e.pickStand?.(s.stand)
    else if (this.mode === 'sector') e.pickSection?.(s.id)
    else e.pickSeat?.(seat)
  }

  // ---------------------------------------------------------------- input

  private listen() {
    const c = this.canvas
    const signal = this.abort.signal
    c.addEventListener('pointerdown', e => {
      c.setPointerCapture(e.pointerId)
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      this.drag = { moved: this.pointers.size > 1 ? 99 : 0, pinch: this.spread(), x: e.clientX, y: e.clientY, at: performance.now(), id: e.pointerId }
      this.view.speedYaw = this.view.speedPitch = 0
      this.stir()
    }, { signal })
    c.addEventListener('pointermove', e => {
      const p = this.pointers.get(e.pointerId)
      if (!p) {
        if (e.pointerType === 'mouse') this.hover = { x: e.clientX, y: e.clientY }
        return
      }
      const dx = e.clientX - p.x
      const dy = e.clientY - p.y
      p.x = e.clientX
      p.y = e.clientY
      if (this.pointers.size > 1) {
        const now = this.spread()
        if (this.drag.pinch > 0 && now > 0) this.scaleBy(this.drag.pinch / now)
        this.drag.pinch = now
        this.drag.moved = 99
        this.stir()
        return
      }
      this.drag.moved += Math.abs(dx) + Math.abs(dy)
      if (this.drag.moved > (e.pointerType === 'mouse' ? 4 : 9)) this.turnBy(dx, dy)
    }, { signal })
    const up = (e: PointerEvent) => {
      if (!this.pointers.delete(e.pointerId)) return
      this.drag.pinch = 0
      if (e.type === 'pointerup' && this.drag.moved <= (e.pointerType === 'mouse' ? 4 : 9) && this.pointers.size === 0) this.pick(e.clientX, e.clientY)
      if (performance.now() - this.drag.at > 90) this.view.speedYaw = this.view.speedPitch = 0
    }
    c.addEventListener('pointerup', up, { signal })
    c.addEventListener('pointercancel', up, { signal })
    c.addEventListener('pointerleave', () => {
      this.hover = null
      if (this.mode !== 'view') this.clearHover()
    }, { signal })
    c.addEventListener('wheel', e => {
      e.preventDefault()
      this.scaleBy(Math.exp(clamp(e.deltaY * (e.deltaMode ? 24 : 1), -240, 240) * 0.0011))
    }, { signal, passive: false })
    c.tabIndex = 0
    c.addEventListener('keydown', e => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        this.keys.add(e.key)
        e.preventDefault()
        this.stir()
      } else if (e.key === '+' || e.key === '=') this.zoom(1)
      else if (e.key === '-') this.zoom(-1)
      else if (e.key === 'Home' && this.mode === 'view') this.resetView()
    }, { signal })
    c.addEventListener('keyup', e => this.keys.delete(e.key), { signal })
    c.addEventListener('blur', () => this.keys.clear(), { signal })
    document.addEventListener('visibilitychange', () => {
      this.last = this.last ? performance.now() : 0
    }, { signal })
  }

  private clearHover() {
    const e = this.options.events
    this.hovered = -1
    if (this.mode === 'stand') {
      this.hotStand(null)
      e.hoverStand?.(null)
    } else if (this.mode === 'sector') {
      this.setHot(-9)
      e.hoverSection?.(null)
    } else {
      this.hotSeat(null)
      e.hoverSeat?.(null)
    }
  }

  private spread() {
    const p = Array.from(this.pointers.values())
    return p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0
  }

  private scaleBy(k: number) {
    if (this.mode === 'view') this.view.fov = clamp(this.view.fov * k, 16, 88)
    else this.want.distance = clamp(this.want.distance * k, Math.max(5, this.home * 0.14), this.home * 1.15)
    this.stir()
  }

  private turnBy(dx: number, dy: number) {
    if (this.mode === 'view') {
      if (this.flight) return
      // The point under the finger stays under it
      const k = ((this.view.fov * Math.PI) / 180 / this.size.h) * (this.portrait ? 1.15 : 1)
      const now = performance.now()
      const dt = Math.max(8, now - this.drag.at) / 1000
      this.drag.at = now
      const yaw = (dx * k) / Math.max(0.35, Math.cos(this.view.pitch))
      this.view.yaw += yaw
      this.view.pitch = clamp(this.view.pitch + dy * k, -1.45, 1.45)
      this.view.speedYaw = this.view.speedYaw * 0.5 + (yaw / dt) * 0.5
      this.view.speedPitch = this.view.speedPitch * 0.5 + ((dy * k) / dt) * 0.5
    } else {
      this.want.yaw -= dx * 0.0052
      this.want.pitch = clamp(this.want.pitch + dy * 0.004, 0.16, 1.5)
    }
    this.stir()
  }

  // Something changed: draw at full speed for a moment
  private stir() {
    this.wake = performance.now() + 350
    this.still = 0
  }

  // ---------------------------------------------------------------- every frame

  private resize() {
    const w = Math.max(1, this.container.clientWidth)
    const h = Math.max(1, this.container.clientHeight)
    this.size = { w, h }
    const dpr = Math.max(0.5, Math.min(window.devicePixelRatio || 1, this.settings.dpr) * this.scale)
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(w, h, false)
    this.composer?.setSize(w, h, false)
    this.camera.aspect = w / h
    this.frameUp()
    const buffer = this.renderer.getDrawingBufferSize(new THREE.Vector2())
    this.tracer?.setSize(buffer.x, buffer.y)
    this.overlay?.setSize(buffer.x, buffer.y)
    this.overlayFresh = false
    this.stir()
  }

  private frame = (now: number) => {
    if (this.disposed) return
    this.raf = requestAnimationFrame(this.frame)
    if (this.paused && now > this.wake) return
    const lag = this.last ? now - this.last : 16
    const dt = Math.min(0.05, lag / 1000)
    this.last = now
    const moved = this.move(now, dt)
    if (moved) this.stir()
    else this.still += dt
    const tracing = this.trace(lag)
    // Nothing moves but the LED screens: fewer frames, less heat
    const idle = now > this.wake && !tracing
    if (idle && now - this.drawn < 1000 / this.settings.idleFps) return
    this.drawn = now
    this.shared.uTime.value = this.options.reducedMotion ? 0 : (now / 1000) % 3600
    if (this.hover && !this.pointers.size && this.mode !== 'view' && !this.flight) {
      this.point(this.hover.x, this.hover.y)
      this.hover = null
    }
    this.renderer.info.reset()
    if (!tracing) this.timer.begin()
    if (this.composer) this.composer.render(dt)
    else this.renderer.render(this.scene, this.camera)
    // A card that idles at a low clock also takes long, so only frames that really came late count
    const missed = lag > 21 && lag < 200
    if (idle) this.timer.end(() => {})
    else this.timer.end(ms => this.govern(ms > 15 && missed))
    if (!this.timer.works && !idle && lag < 200) this.govern(lag > 42)
    this.timer.poll()
  }

  private move(now: number, dt: number) {
    const before = [this.pose.position.x, this.pose.position.y, this.pose.position.z, this.pose.yaw, this.pose.pitch, this.pose.fov, this.pose.cut]
    if (this.flight) {
      const f = this.flight
      const t = clamp((now - f.start) / f.time, 0, 1)
      const k = ease(t)
      const u = 1 - k
      const p = this.pose.position
      p.copy(f.from.position).multiplyScalar(u * u * u)
      p.addScaledVector(f.mid, 3 * u * u * k).addScaledVector(f.mid2, 3 * u * k * k).addScaledVector(f.to.position, k * k * k)
      const spin = f.toView ? smooth(0.05, 0.72, t) : ease(t)
      this.pose.yaw = f.from.yaw + (f.to.yaw - f.from.yaw) * spin
      this.pose.pitch = f.from.pitch + (f.to.pitch - f.from.pitch) * spin
      this.pose.fov = f.from.fov + (f.to.fov - f.from.fov) * k
      this.pose.cut = f.from.cut + (f.to.cut - f.from.cut) * (f.toView ? smooth(0.1, 0.8, t) : smooth(0, 0.6, t))
      if (t >= 1) {
        this.flight = null
        if (f.toView) this.options.events.arrive?.()
      }
    } else if (this.mode === 'view') {
      const v = this.view
      const step = ((v.fov * Math.PI) / 180) * 0.9 * dt
      if (this.keys.has('ArrowLeft')) v.yaw += step
      if (this.keys.has('ArrowRight')) v.yaw -= step
      if (this.keys.has('ArrowUp')) v.pitch = Math.min(1.45, v.pitch + step)
      if (this.keys.has('ArrowDown')) v.pitch = Math.max(-1.45, v.pitch - step)
      if (!this.pointers.size && !this.options.reducedMotion) {
        const fade = Math.exp(-dt * 4.2)
        v.yaw += v.speedYaw * dt
        v.pitch = clamp(v.pitch + v.speedPitch * dt, -1.45, 1.45)
        v.speedYaw = Math.abs(v.speedYaw) < 0.004 ? 0 : v.speedYaw * fade
        v.speedPitch = Math.abs(v.speedPitch) < 0.004 ? 0 : v.speedPitch * fade
      }
      const k = 1 - Math.exp(-dt * 22)
      this.pose.position.copy(this.eye)
      this.pose.yaw = this.snap(this.pose.yaw, v.yaw, k, 1e-5)
      this.pose.pitch = this.snap(this.pose.pitch, v.pitch, k, 1e-5)
      this.pose.fov = this.snap(this.pose.fov, v.fov, 1 - Math.exp(-dt * 10), 0.003)
      this.pose.cut = 90
    } else {
      const step = 1.1 * dt
      if (this.keys.has('ArrowLeft')) this.want.yaw += step
      if (this.keys.has('ArrowRight')) this.want.yaw -= step
      if (this.keys.has('ArrowUp')) this.want.pitch = Math.min(1.5, this.want.pitch + step)
      if (this.keys.has('ArrowDown')) this.want.pitch = Math.max(0.16, this.want.pitch - step)
      const k = this.options.reducedMotion ? 1 : 1 - Math.exp(-dt * 4.6)
      const { orbit: o, want: w } = this
      o.yaw = this.snap(o.yaw, w.yaw, k, 1e-5)
      o.pitch = this.snap(o.pitch, w.pitch, k, 1e-5)
      o.distance = this.snap(o.distance, w.distance, k, 1e-3)
      o.target.lerp(w.target, o.target.distanceTo(w.target) < 1e-3 ? 1 : k)
      Object.assign(this.pose, this.orbitPose())
    }
    const { position, yaw, pitch, fov, cut } = this.pose
    if (this.mode === 'view' && !this.flight && yaw !== this.looked) {
      this.looked = yaw
      this.options.events.look?.(yaw)
    }
    const c = this.camera
    c.position.copy(position)
    c.rotation.set(pitch, yaw - Math.PI / 2, 0)
    c.fov = fov
    c.near = this.mode === 'view' ? 0.12 : clamp(position.length() * 0.01, 0.12, 2)
    // Slide the picture out from under the panel; back to the middle on the way into a seat
    const { w, h } = this.size
    const aside = smooth(80, CUT, cut)
    if (aside > 0 && (this.inset.right || this.inset.bottom)) c.setViewOffset(w, h, (this.inset.right / 2) * aside, (this.inset.bottom / 2) * aside, w, h)
    else if (c.view) c.clearViewOffset()
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    this.shared.uCut.value = cut
    // The open bowl is shown brighter than it is from a seat
    this.exposure.value = EXPOSURE * (1 + 0.45 * smooth(80, CUT, cut))
    const after = [position.x, position.y, position.z, yaw, pitch, fov, cut]
    return after.some((v, i) => v !== before[i])
  }

  private snap(from: number, to: number, k: number, close: number) {
    return Math.abs(to - from) < close ? to : from + (to - from) * k
  }

  // Returns true while there is still ray tracing to do
  private trace(lag: number) {
    const { tracer, tracePass, overlay } = this
    if (!tracer || !tracePass || !overlay) return false
    const rest = this.mode === 'view' && !this.flight && this.still > 0.12
    if (!rest) {
      if (tracer.samples || tracer.doneRow) tracer.reset()
      if (this.share) this.options.events.trace?.(0)
      this.share = 0
      tracePass.enabled = false
      this.overlayFresh = false
      return false
    }
    if (!tracer.ready) return false
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2())
    tracer.setSize(size.x, size.y)
    if (!this.overlayFresh) this.drawOverlay(overlay)
    const more = tracer.samples < tracer.maxSamples
    if (more) tracer.step(this.camera, this.shared.uTime.value, lag)
    // Few samples are noisy, so they only tint the picture; then the traced light takes over
    const goal = smooth(1, 26, tracer.samples)
    this.share = Math.min(goal, this.share + 0.06)
    tracePass.enabled = this.share > 0
    tracePass.set(tracer.target.texture, overlay.texture, tracer.samples, tracer.doneRow, this.share)
    if (more) this.options.events.trace?.(tracer.samples / tracer.maxSamples)
    return more || this.share < goal
  }

  private drawOverlay(target: THREE.WebGLRenderTarget) {
    const r = this.renderer
    const auto = r.autoClear
    r.autoClear = false
    r.setRenderTarget(target)
    r.setClearColor(0x000000, 0)
    r.clear()
    this.clear.visible = false
    r.render(this.scene, this.camera)
    r.clear(true, false, false)
    this.clear.visible = true
    this.solid.visible = false
    r.render(this.scene, this.camera)
    this.solid.visible = true
    r.setRenderTarget(null)
    r.autoClear = auto
    this.overlayFresh = true
  }

  // Drops the resolution when the card cannot keep up. The ray tracer paces itself.
  private govern(late: boolean) {
    this.slow = clamp(this.slow + (late ? 1 : -0.7), 0, 60)
    if (this.slow < 30) return
    this.slow = 0
    const base = Math.min(window.devicePixelRatio || 1, this.settings.dpr)
    const next = Math.max(this.settings.floor / base, this.scale * 0.85)
    if (next < this.scale - 0.01) {
      this.scale = next
      this.resize()
    }
  }

  // ---------------------------------------------------------------- odds and ends

  get traces() {
    return this.tracer !== null
  }

  // One finished picture at the canvas's own size, for tests and posters
  async snapshot(samples = 0): Promise<string> {
    if (this.tracer && samples) {
      const until = performance.now() + 90_000
      while ((!this.tracer.ready || this.tracer.samples < samples) && performance.now() < until && !this.disposed) await new Promise(r => setTimeout(r, 50))
    }
    if (this.composer) this.composer.render(0)
    else this.renderer.render(this.scene, this.camera)
    return this.canvas.toDataURL('image/webp', 0.94)
  }

  stats() {
    const b = this.renderer.getDrawingBufferSize(new THREE.Vector2())
    const { calls, triangles } = this.renderer.info.render
    return { quality: this.quality, width: b.x, height: b.y, scale: this.scale, calls, triangles, samples: this.tracer?.samples ?? null, traceReady: this.tracer?.ready ?? null, mode: this.mode, pose: { ...this.pose, position: this.pose.position.toArray() }, flying: Boolean(this.flight) }
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    cancelAnimationFrame(this.raf)
    this.abort.abort()
    this.observer.disconnect()
    this.tracer?.dispose()
    this.overlay?.dispose()
    this.composer?.dispose()
    this.boards.dispose()
    for (const x of this.junk) x.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.canvas.remove()
  }
}

export { STANDS }
