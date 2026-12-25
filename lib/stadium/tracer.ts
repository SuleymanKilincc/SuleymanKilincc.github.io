// Ray tracing for the Ultra setting. While the camera rests, every pixel follows real light paths:
// one ray to the scene, a shadow ray to one of the 441 lamps, and one bounce that picks up the
// light baked in Blender. Samples pile up in a floating point picture that fades in over the
// normal rendering.
import * as THREE from 'three'
import type { GpuTimer } from './gpuTimer'
import type { StadiumModel } from './model'
import { COMMON, KIND, SURFACES } from './shaders'
import type { Pack, TraceInit, TraceMesh, TraceNear, TraceReply } from './trace.worker'

type Uniforms = Record<string, THREE.IUniform>

const WIDTH = 4096
const NEAR_TRIS = 320_000
const NEAR_VERTS = 480_000
const MAX_SAMPLES = 512
const BUDGET = 13 // milliseconds of the graphics card's time per frame

// Cells that remember which small lamps reach them
const GRID = { min: [-114, -2, -102], cell: 6, size: [38, 10, 34] }

const VERTEX = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const FRAGMENT = /* glsl */ `
  ${COMMON}
  uniform highp sampler2D uNodes, uTris, uLights;
  uniform highp usampler2D uVerts;
  uniform sampler2D uLightMap, uPitchMap;
  uniform vec4 uMatA[32], uMatB[32]; // colour and roughness; kind, metalness, where the light is
  uniform mat4 uUnproject;
  uniform vec3 uEye;
  uniform vec2 uSize;
  uniform float uSample, uPixelAngle;
  uniform int uRoot, uNearRoot, uSteps, uRays, uBig, uSmall, uCandidates;
  uniform highp usampler2D uGrid;

  ivec2 at(int i) { return ivec2(i & ${WIDTH - 1}, i >> 12); }

  uint state;
  float rnd() {
    state = state * 747796405u + 2891336453u;
    uint w = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
    return float((w >> 22u) ^ w) / 4294967296.0;
  }
  // Sample sequences that fill the range evenly, shifted differently for every pixel
  vec2 shift2(float k) {
    vec2 p = gl_FragCoord.xy + k * 37.17;
    return vec2(hash12(p), hash12(p.yx + 91.7));
  }
  vec2 even2(float k, vec2 step) { return fract(shift2(k) + uSample * step); }

  struct Hit { float t; int tri; vec2 b; };

  // Entry distance into a box, or a huge number when the ray misses it
  float enter(vec3 lo, vec3 hi, vec3 ro, vec3 inv, float limit) {
    vec3 a = (lo - ro) * inv, b = (hi - ro) * inv;
    vec3 n = min(a, b), f = max(a, b);
    float t0 = max(max(n.x, n.y), max(n.z, 0.0)), t1 = min(min(f.x, f.y), min(f.z, limit));
    return t0 <= t1 ? t0 : 1e30;
  }

  bool walk(vec3 ro, vec3 rd, inout Hit hit, bool any) {
    vec3 inv = 1.0 / (rd + vec3(equal(rd, vec3(0.0))) * 1e-9);
    int stack[40];
    int sp = 0;
    int cur = uRoot;
    if (uNearRoot != 0x7fffffff) stack[sp++] = uNearRoot;
    bool found = false;
    for (int step = 0; step < uSteps; step++) {
      bool pop = true;
      if (cur >= 0) {
        int o = cur * 4;
        vec4 a = texelFetch(uNodes, at(o), 0), b = texelFetch(uNodes, at(o + 1), 0);
        vec4 c = texelFetch(uNodes, at(o + 2), 0), d = texelFetch(uNodes, at(o + 3), 0);
        float l = enter(a.xyz, b.xyz, ro, inv, hit.t), r = enter(c.xyz, d.xyz, ro, inv, hit.t);
        int li = int(a.w), ri = int(b.w);
        if (l < 1e29 && r < 1e29) {
          bool first = l <= r;
          cur = first ? li : ri;
          if (sp < 40) stack[sp++] = first ? ri : li;
          pop = false;
        } else if (l < 1e29) { cur = li; pop = false; }
        else if (r < 1e29) { cur = ri; pop = false; }
      } else {
        int code = -cur - 1;
        int first = code >> 3, count = code & 7;
        for (int k = 0; k < count; k++) {
          int o = (first + k) * 3;
          vec3 v0 = texelFetch(uTris, at(o), 0).xyz;
          vec3 e1 = texelFetch(uTris, at(o + 1), 0).xyz - v0, e2 = texelFetch(uTris, at(o + 2), 0).xyz - v0;
          vec3 p = cross(rd, e2);
          float det = dot(e1, p);
          float q = 1.0 / det;
          vec3 s = ro - v0;
          float u = dot(s, p) * q;
          vec3 w = cross(s, e1);
          float v = dot(rd, w) * q, t = dot(e2, w) * q;
          if (abs(det) > 1e-12 && u >= 0.0 && v >= 0.0 && u + v <= 1.0 && t > 0.0 && t < hit.t) {
            hit = Hit(t, first + k, vec2(u, v));
            found = true;
          }
        }
        if (any && found) return true;
      }
      if (pop) {
        if (sp == 0) break;
        cur = stack[--sp];
      }
    }
    return found;
  }

  vec3 unpackNormal(uint x) {
    ivec3 n = ivec3(int(x << 24) >> 24, int(x << 16) >> 24, int(x << 8) >> 24);
    return vec3(n) / 127.0;
  }
  vec3 unpackBytes(uint y) { return vec3(float(y & 255u), float((y >> 8) & 255u), float((y >> 16) & 255u)) / 255.0; }
  vec2 unpackPair(uint y) { return vec2(float(y & 65535u), float(y >> 16)) / 65535.0; }

  struct Place {
    vec3 p, n, g; // position, shading normal, true normal
    vec3 albedo, light, emit;
    float rough, metal;
    int kind;
  };

  Place placeAt(Hit h, vec3 ro, vec3 rd, float away, bool first) {
    int o = h.tri * 3;
    vec4 t0 = texelFetch(uTris, at(o), 0), t1 = texelFetch(uTris, at(o + 1), 0), t2 = texelFetch(uTris, at(o + 2), 0);
    uvec4 a = texelFetch(uVerts, at(int(t0.w)), 0), b = texelFetch(uVerts, at(int(t1.w)), 0), c = texelFetch(uVerts, at(int(t2.w)), 0);
    vec3 w = vec3(1.0 - h.b.x - h.b.y, h.b);
    int id = int(a.x >> 24);
    vec4 ma = uMatA[id], mb = uMatB[id];
    Place s;
    s.kind = int(mb.x);
    s.p = t0.xyz * w.x + t1.xyz * w.y + t2.xyz * w.z;
    s.g = normalize(cross(t1.xyz - t0.xyz, t2.xyz - t0.xyz));
    bool back = dot(s.g, rd) > 0.0;
    if (back) s.g = -s.g;
    s.n = normalize(unpackNormal(a.x) * w.x + unpackNormal(b.x) * w.y + unpackNormal(c.x) * w.z + s.g * 1e-4);
    if (dot(s.n, s.g) < 0.0) s.n = -s.n;
    vec2 uv = uintBitsToFloat(a.zw) * w.x + uintBitsToFloat(b.zw) * w.y + uintBitsToFloat(c.zw) * w.z;
    s.albedo = ma.rgb;
    s.rough = ma.w;
    s.metal = mb.y;
    s.emit = vec3(0.0);
    vec2 luv = vec2(0.0);
    if (mb.z < 0.5) s.light = decodeLight(unpackBytes(a.y) * w.x + unpackBytes(b.y) * w.y + unpackBytes(c.y) * w.z);
    else {
      luv = unpackPair(a.y) * w.x + unpackPair(b.y) * w.y + unpackPair(c.y) * w.z;
      s.light = decodeLight(mb.z < 1.5 ? textureLod(uLightMap, luv, 0.0).rgb : textureLod(uPitchMap, luv, 0.0).rgb);
    }
    if (s.kind == ${KIND.screen} || s.kind == ${KIND.ribbon} || s.kind == ${KIND.boards}) {
      s.emit = back ? vec3(0.006) : ledColour(s.kind, uv);
      s.albedo = vec3(0.0);
    } else if (s.kind == ${KIND.lamp} || s.kind == ${KIND.glow}) {
      s.emit = ma.rgb;
      s.albedo = vec3(0.0);
    } else if (s.kind == ${KIND.grass}) {
      s.albedo = grassColour(s.p.xz, -rd, vec2(max(away * uPixelAngle * 0.7, first ? 0.0 : 0.3)));
    } else if (s.kind == ${KIND.track}) {
      s.albedo = trackColour(s.p.xz, ma.rgb, vec2(0.0));
    } else if (s.kind == ${KIND.concrete}) {
      if (first) {
        float along = mb.z < 0.5 ? dot(s.p.xz, vec2(s.n.z, -s.n.x)) : luv.x * 480.0;
        vec2 q = abs(s.n.y) > 0.5 ? s.p.xz : vec2(along, s.p.y);
        float lod = log2(max(away * uPixelAngle * 0.62 * 512.0, 1.0));
        vec3 near = textureLod(uConcrete, q * 0.62, lod).rgb;
        float broad = textureLod(uConcrete, q * 0.071 + 0.37, max(lod - 3.1, 0.0)).b;
        s.albedo *= (0.52 + 0.96 * near.b) * (0.62 + 0.76 * broad);
        s.rough = clamp(s.rough + (0.5 - near.b) * 0.5, 0.35, 1.0);
        // Tilt the surface by its grain
        vec3 tx = abs(s.n.y) > 0.5 ? vec3(1, 0, 0) : normalize(vec3(s.n.z, 0, -s.n.x));
        vec3 ty = cross(s.n, tx);
        s.n = normalize(s.n + (tx * (near.r - 0.5) + ty * (near.g - 0.5)) * 0.7);
      }
    } else if (s.kind == ${KIND.paving}) {
      s.albedo *= 0.96 * exp(-max(0.0, length(s.p.xz) - 130.0) * 0.012);
    } else if (s.kind == ${KIND.seat}) {
      s.albedo *= 0.90 + 0.20 * uv.x;
      if (first && away < 9.0) {
        vec2 local = (unpackPair(a.w) * w.x + unpackPair(b.w) * w.y + unpackPair(c.w) * w.z) * 2.0 - 1.0;
        float grain = hash12(floor(local * 900.0 + uv.x * 71.0)) - 0.5;
        float scuff = valueNoise(local * 22.0 + uv.x * 90.0);
        s.albedo *= 1.0 + grain * 0.16 * (1.0 - smoothstep(0.6, 2.4, away)) + (scuff - 0.5) * 0.16;
        s.rough += (scuff - 0.5) * 0.14;
      }
    }
    return s;
  }

  mat3 basis(vec3 n) {
    float s = n.z >= 0.0 ? 1.0 : -1.0;
    float a = -1.0 / (s + n.z), b = n.x * n.y * a;
    return mat3(vec3(1.0 + s * n.x * n.x * a, s * b, -s * n.x), vec3(b, s + n.y * n.y * a, -n.y), n);
  }

  float ggx(float nh, float a) { float d = nh * nh * (a * a - 1.0) + 1.0; return a * a / (PI * d * d); }
  float shade1(float c, float a) { return 2.0 * c / (c + sqrt(a * a + (1.0 - a * a) * c * c)); }

  // Light that lamp i would send to a point, before shadows. Diffuse in units of the baked light.
  float lampReach(int i, vec3 p, vec3 n, out vec3 to, out float dist, out vec3 tint) {
    vec4 a = texelFetch(uLights, ivec2(0, i), 0), b = texelFetch(uLights, ivec2(1, i), 0), c = texelFetch(uLights, ivec2(2, i), 0);
    to = a.xyz - p;
    dist = length(to);
    to /= dist;
    tint = c.rgb;
    float k = clamp((dot(-to, b.xyz) - b.w) / (1.0 - b.w), 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k);
    return a.w * k * max(dot(n, to), 0.0) / max(dist * dist, 0.05);
  }

  void main() {
    ivec2 px = ivec2(gl_FragCoord.xy);
    state = uint(px.x) * 1973u + uint(px.y) * 9277u + uint(uSample) * 26699u + 1u;
    rnd();
    vec2 jitter = even2(1.0, vec2(0.7548776662, 0.5698402910));
    vec2 ndc = (vec2(px) + jitter) / uSize * 2.0 - 1.0;
    vec4 far = uUnproject * vec4(ndc, 1.0, 1.0);
    vec3 ro = uEye, rd = normalize(far.xyz / far.w - uEye);

    vec3 sum = vec3(0.0), pending = vec3(0.0), through = vec3(1.0), nextRo = vec3(0.0), nextRd = vec3(0.0);
    float cover = 1.0, travelled = 0.0;
    bool viaMirror = false;
    Hit h = Hit(3000.0, -1, vec2(0.0));
    for (int leg = 0; leg < uRays; leg++) {
      bool shadow = leg == 1;
      bool got = walk(ro, rd, h, shadow);
      if (shadow) {
        if (!got) sum += pending;
        if (dot(through, vec3(1.0)) <= 0.0) break;
        ro = nextRo;
        rd = nextRd;
        h = Hit(3000.0, -1, vec2(0.0));
        continue;
      }
      if (!got) {
        sum += through * skyColour(rd, leg == 0 ? 0.0 : 2.0);
        travelled = 0.0;
        break;
      }
      Place s = placeAt(h, ro, rd, h.t, leg == 0);
      if (leg > 0) {
        // The end of the path: take the baked light, which already holds every further bounce.
        // Lamps are skipped because the shadow ray has counted them.
        if (s.kind == ${KIND.lamp}) break;
        // The small warm strips are capped: a rare direct hit would leave a speck
        sum += through * (min(s.emit, vec3(2.5)) + s.albedo * s.light * (s.metal > 0.5 ? 0.8 : 1.0));
        break;
      }
      travelled = h.t;
      if (s.kind == ${KIND.screen} || s.kind == ${KIND.ribbon} || s.kind == ${KIND.boards}) {
        cover = 0.0; // the live picture shows through here
        break;
      }
      if (dot(s.emit, vec3(1.0)) > 0.0) { sum = s.emit; break; }

      vec3 v = -rd;
      float nv = max(dot(s.n, v), 0.02);
      float alpha = max(s.rough * s.rough, 0.02);
      vec3 f0 = mix(vec3(0.04), s.albedo, s.metal);
      if (s.kind == ${KIND.grass}) f0 = vec3(0.008);
      vec3 f = fresnel(nv, f0, s.rough);
      vec3 base = s.albedo * (1.0 - s.metal) * (1.0 - f);
      vec3 origin = s.p + s.g * (0.0015 + h.t * 2e-5);

      // Pick one lamp, in proportion to what each would add before shadows. The big ones reach
      // everywhere, so an even spread of them stands for all. Of the small ones under the tiers, the
      // eight that matter here come from a grid and are all weighed; one random other covers the rest.
      float total = 0.0;
      int lamp = -1;
      vec3 to, tint;
      float dist;
      float start = shift2(5.0).x + uSample * 0.6180339887;
      for (int k = 0; k < uCandidates; k++) {
        int i = min(int(fract(start + (float(k) + rnd()) / float(uCandidates)) * float(uBig)), uBig - 1);
        float reach = lampReach(i, s.p, s.n, to, dist, tint) * float(uBig) / float(uCandidates);
        total += reach;
        if (rnd() * total < reach) lamp = i;
      }
      ivec3 cell = clamp(ivec3((s.p - vec3(${GRID.min.map(v => v.toFixed(1)).join(', ')})) / ${GRID.cell.toFixed(1)}), ivec3(0), ivec3(${GRID.size.map(v => v - 1).join(', ')}));
      ivec2 slot = ivec2(cell.x * 2, cell.y * ${GRID.size[2]} + cell.z);
      uvec4 g0 = texelFetch(uGrid, slot, 0), g1 = texelFetch(uGrid, slot + ivec2(1, 0), 0);
      uint other = uint(min(int(rnd() * float(uSmall)), uSmall - 1));
      for (int k = 0; k < 9; k++) {
        uint n = k < 4 ? g0[k] : k < 8 ? g1[k - 4] : other;
        if (k == 8 && (any(equal(g0, uvec4(other))) || any(equal(g1, uvec4(other))))) break;
        int i = uBig + int(n);
        float reach = lampReach(i, s.p, s.n, to, dist, tint) * (k == 8 ? float(uSmall) : 1.0);
        total += reach;
        if (rnd() * total < reach) lamp = i;
      }
      h = Hit(0.0, -1, vec2(0.0));
      if (lamp >= 0) {
        vec4 a = texelFetch(uLights, ivec2(0, lamp), 0);
        float radius = texelFetch(uLights, ivec2(2, lamp), 0).w;
        vec2 u = even2(3.0, vec2(0.8191725134, 0.6710436067));
        float z = u.x * 2.0 - 1.0, w = sqrt(1.0 - z * z) * radius;
        vec3 q = a.xyz + vec3(w * cos(u.y * 6.2831853), z * radius, w * sin(u.y * 6.2831853));
        to = q - origin;
        tint = texelFetch(uLights, ivec2(2, lamp), 0).rgb;
        dist = length(to);
        to /= dist;
        float nl = max(dot(s.n, to), 0.0);
        if (nl > 0.0 && dot(s.g, to) > 0.0) {
          vec3 hv = normalize(to + v);
          float nh = max(dot(s.n, hv), 0.0);
          vec3 fh = f0 + (1.0 - f0) * pow(1.0 - max(dot(v, hv), 0.0), 5.0);
          vec3 shine = fh * ggx(nh, alpha) * shade1(nl, alpha) * shade1(nv, alpha) / (4.0 * nl * nv) * PI;
          pending = (base + min(shine, vec3(4.0))) * tint * total;
          ro = origin;
          rd = to;
          h.t = max(dist - radius - 0.35, 0.01);
        }
      }

      // The bounce: a mirror-like ray or a diffuse one
      float fl = dot(f, vec3(0.3333)), bl = dot(base, vec3(0.3333));
      float chance = clamp(fl / max(fl + bl, 1e-4), 0.12, 0.88);
      if (s.metal > 0.5) chance = 1.0;
      vec2 u = even2(2.0, vec2(0.7548776662, 0.5698402910));
      mat3 m = basis(s.n);
      nextRo = origin;
      if (rnd() < chance) {
        float phi = u.x * 6.2831853, c2 = (1.0 - u.y) / (1.0 + (alpha * alpha - 1.0) * u.y);
        float st = sqrt(max(0.0, 1.0 - c2));
        vec3 hv = m * vec3(st * cos(phi), st * sin(phi), sqrt(c2));
        nextRd = reflect(-v, hv);
        float nl = dot(s.n, nextRd), nh = max(dot(s.n, hv), 1e-3), vh = max(dot(v, hv), 1e-3);
        vec3 fh = f0 + (1.0 - f0) * pow(1.0 - vh, 5.0);
        through = nl > 0.0 && dot(s.g, nextRd) > 0.0 ? min(fh * shade1(nl, alpha) * shade1(nv, alpha) * vh / (nh * nv) / chance, vec3(4.0)) : vec3(0.0);
      } else {
        float r = sqrt(u.x), phi = u.y * 6.2831853;
        nextRd = m * vec3(r * cos(phi), r * sin(phi), sqrt(1.0 - u.x));
        through = dot(s.g, nextRd) > 0.0 ? base / (1.0 - chance) : vec3(0.0);
      }
    }
    if (cover > 0.0 && travelled > 0.0) sum = withHaze(sum, travelled);
    if (any(isnan(sum)) || any(isinf(sum))) sum = vec3(0.0);
    gl_FragColor = vec4(min(sum, vec3(40.0)) * cover, cover);
  }
`

function dataTexture(data: Float32Array<ArrayBuffer> | Uint32Array<ArrayBuffer>, rows: number) {
  const whole = data instanceof Uint32Array
  const t = new THREE.DataTexture(data, WIDTH, rows, whole ? THREE.RGBAIntegerFormat : THREE.RGBAFormat, whole ? THREE.UnsignedIntType : THREE.FloatType)
  if (whole) t.internalFormat = 'RGBA32UI'
  t.needsUpdate = true
  return t
}

export class Tracer {
  samples = 0
  readonly target: THREE.WebGLRenderTarget
  readonly maxSamples = MAX_SAMPLES
  private worker: Worker
  private material: THREE.ShaderMaterial
  private scene = new THREE.Scene()
  private camera = new THREE.Camera()
  private quad: THREE.Mesh
  private packs: { nodes: Float32Array<ArrayBuffer>; tris: Float32Array<ArrayBuffer>; verts: Uint32Array<ArrayBuffer>; base: { node: number; tri: number; vert: number } } | null = null
  private collapsed: { slots: Uint32Array; backup: Float32Array } | null = null
  private ticket = 0
  private nearReady = true
  private compiled = false
  private row = 0
  private strip = 0.04 // share of the picture traced per frame
  private disposed = false

  static supported(renderer: THREE.WebGLRenderer) {
    return Boolean(renderer.extensions.get('EXT_color_buffer_float') && renderer.extensions.get('EXT_float_blend')) && renderer.capabilities.maxTextureSize >= WIDTH
  }

  constructor(
    private renderer: THREE.WebGLRenderer,
    model: StadiumModel,
    shared: Uniforms,
    lampScale: number,
    private timer: GpuTimer,
    private onError: () => void,
  ) {
    const a: THREE.Vector4[] = []
    const b: THREE.Vector4[] = []
    const meshes: TraceMesh[] = []
    const led: Record<string, number> = { screen: KIND.screen, ribbon: KIND.ribbon, boards: KIND.boards }
    for (const m of model.meshes) {
      if (m.material === 'glass' || m.material === 'net') continue
      const id = a.length
      const lit = m.lightUv ? (m.name === 'pitch' ? 2 : 1) : 0
      const emit = model.emit[m.material]
      if (emit) {
        const k = m.material === 'lamp' ? lampScale : 1
        a.push(new THREE.Vector4(emit[0] * k, emit[1] * k, emit[2] * k, 1))
        b.push(new THREE.Vector4(led[m.name] ?? (m.material === 'lamp' ? KIND.lamp : KIND.glow), 0, 0, 0))
      } else {
        const s = SURFACES[m.material]
        const c = model.albedo[m.name === 'steps' ? 'step' : m.material]
        a.push(new THREE.Vector4(c[0], c[1], c[2], s.rough))
        b.push(new THREE.Vector4(s.kind, s.metal, lit, 0))
      }
      meshes.push({ id, position: m.position, normal: m.normal, index: m.index, lightUv: m.lightUv, light: m.light, uv: m.uv })
    }
    const seatId = a.length
    const seat = model.albedo.seat
    a.push(new THREE.Vector4(seat[0], seat[1], seat[2], SURFACES.seat.rough), new THREE.Vector4(0.1, 0.105, 0.11, 0.35), new THREE.Vector4(0.72, 0.72, 0.72, 0.4))
    b.push(new THREE.Vector4(KIND.seat, 0, 0, 0), new THREE.Vector4(KIND.plain, 0, 0, 0), new THREE.Vector4(KIND.plain, 0, 0, 0))
    while (a.length < 32) {
      a.push(new THREE.Vector4())
      b.push(new THREE.Vector4())
    }

    const n = model.lights.length
    const lights = new Float32Array(n * 12)
    model.lights.forEach((l, i) => {
      // Blender's axes to three.js's; watts to the units of the baked light
      lights.set([l[0], l[2], -l[1], l[6] / (4 * Math.PI) / Math.PI, l[3], l[5], -l[4], Math.cos(l[7] / 2), l[9], l[10], l[11], l[8]], i * 12)
    })
    // The big lamps come first in the list, then the many small ones under the tiers
    const big = model.lights.findIndex(l => l[6] < 700)
    const small = n - big
    const [gx, gy, gz] = GRID.size
    const grid = new Uint16Array(gx * 2 * gy * gz * 4)
    const score = new Float32Array(small)
    for (let y = 0; y < gy; y++)
      for (let z = 0; z < gz; z++)
        for (let x = 0; x < gx; x++) {
          const at = [x, y, z].map((v, k) => GRID.min[k] + (v + 0.5) * GRID.cell)
          for (let i = 0; i < small; i++) {
            const o = (big + i) * 12
            const d = [lights[o] - at[0], lights[o + 1] - at[1], lights[o + 2] - at[2]]
            const far = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]
            // Lamps shine down: one that hangs below the whole cell is no use to it
            score[i] = d[1] < -GRID.cell / 2 ? -far : 1e4 / (far + 4)
          }
          const best = Array.from({ length: 8 }, () => {
            let k = 0
            for (let i = 1; i < small; i++) if (score[i] > score[k]) k = i
            score[k] = -Infinity
            return k
          })
          grid.set(best, ((y * gz + z) * gx * 2 + x * 2) * 4)
        }
    const gridTexture = new THREE.DataTexture(grid, gx * 2, gy * gz, THREE.RGBAIntegerFormat, THREE.UnsignedShortType)
    gridTexture.internalFormat = 'RGBA16UI'
    gridTexture.needsUpdate = true

    const lightTexture = new THREE.DataTexture(lights, 3, n, THREE.RGBAFormat, THREE.FloatType)
    lightTexture.needsUpdate = true

    this.material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        ...shared,
        uTime: { value: 0 },
        uNodes: { value: null },
        uTris: { value: null },
        uVerts: { value: null },
        uLights: { value: lightTexture },
        uMatA: { value: a },
        uMatB: { value: b },
        uUnproject: { value: new THREE.Matrix4() },
        uEye: { value: new THREE.Vector3() },
        uSize: { value: new THREE.Vector2(1, 1) },
        uSample: { value: 0 },
        uPixelAngle: { value: 0.001 },
        uRoot: { value: 0 },
        uNearRoot: { value: 0x7fffffff },
        uSteps: { value: 420 },
        uRays: { value: 3 },
        uGrid: { value: gridTexture },
        uBig: { value: big },
        uSmall: { value: small },
        uCandidates: { value: 10 },
      },
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneFactor,
    })
    this.target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false })
    this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), this.material)
    this.quad.frustumCulled = false
    this.scene.add(this.quad)

    this.worker = new Worker(new URL('./trace.worker.ts', import.meta.url), { type: 'module' })
    this.worker.onmessage = (e: MessageEvent<TraceReply>) => this.receive(e.data)
    this.worker.onerror = () => this.onError()
    const init: TraceInit = { type: 'init', meshes, seats: model.seats, seatMeshes: model.seatMeshes, seatId, gamma: model.gamma }
    this.worker.postMessage(init)
  }

  private receive(msg: TraceReply) {
    if (this.disposed) return
    const u = this.material.uniforms
    if (msg.type === 'world') {
      const p = msg.pack
      const rows = (texels: number) => Math.ceil(texels / WIDTH)
      const counts = { node: p.nodes.length / 16, tri: p.tris.length / 12, vert: p.verts.length / 4 }
      const grow = (count: number, extra: number, texels: number) => rows((count + extra) * texels)
      const nodeRows = grow(counts.node, NEAR_TRIS, 4)
      const triRows = grow(counts.tri, NEAR_TRIS, 3)
      const vertRows = grow(counts.vert, NEAR_VERTS, 1)
      const nodes = new Float32Array(nodeRows * WIDTH * 4)
      const tris = new Float32Array(triRows * WIDTH * 4)
      const verts = new Uint32Array(vertRows * WIDTH * 4)
      nodes.set(p.nodes)
      tris.set(p.tris)
      verts.set(p.verts)
      this.packs = { nodes, tris, verts, base: counts }
      u.uNodes.value = dataTexture(nodes, nodeRows)
      u.uTris.value = dataTexture(tris, triRows)
      u.uVerts.value = dataTexture(verts, vertRows)
      u.uRoot.value = p.root
      this.compile()
      return
    }
    if (msg.ticket !== this.ticket || !this.packs) return
    const { nodes, tris, verts, base } = this.packs
    const near: Pack = msg.pack
    // Far copies of these seats shrink to nothing; the previous ones come back
    if (this.collapsed) this.collapsed.slots.forEach((slot, i) => tris.set(this.collapsed!.backup.subarray(i * 12, i * 12 + 12), slot * 12))
    const backup = new Float32Array(msg.hidden.length * 12)
    msg.hidden.forEach((slot, i) => {
      backup.set(tris.subarray(slot * 12, slot * 12 + 12), i * 12)
      for (let c = 0; c < 3; c++) tris.fill(0, slot * 12 + c * 4, slot * 12 + c * 4 + 3)
    })
    this.collapsed = { slots: msg.hidden, backup }
    const ref = (r: number) => (r >= 0 ? r + base.node : r - base.tri * 8)
    nodes.set(near.nodes, base.node * 16)
    for (let i = 0; i < near.nodes.length; i += 16) {
      nodes[base.node * 16 + i + 3] = ref(near.nodes[i + 3])
      nodes[base.node * 16 + i + 7] = ref(near.nodes[i + 7])
    }
    tris.set(near.tris, base.tri * 12)
    for (let i = 3; i < near.tris.length; i += 4) tris[base.tri * 12 + i] = near.tris[i] + base.vert
    verts.set(near.verts, base.vert * 4)
    u.uNearRoot.value = ref(near.root)
    for (const name of ['uNodes', 'uTris', 'uVerts']) (u[name].value as THREE.Texture).needsUpdate = true
    this.nearReady = true
    this.reset()
  }

  private async compile() {
    try {
      await this.renderer.compileAsync(this.scene, this.camera)
    } catch {
      this.onError()
      return
    }
    this.compiled = true
  }

  // Call when the detailed seats around the viewer change
  setNear(close: number[], middle: number[]) {
    this.nearReady = false
    this.reset()
    const msg: TraceNear = { type: 'near', ticket: ++this.ticket, close: Uint32Array.from(close), middle: Uint32Array.from(middle) }
    this.worker.postMessage(msg)
  }

  get ready() {
    return this.compiled && this.nearReady && this.packs !== null && !this.disposed
  }

  setSize(w: number, h: number) {
    if (this.target.width === w && this.target.height === h) return
    this.target.setSize(w, h)
    this.reset()
  }

  reset() {
    this.samples = 0
    this.row = 0
  }

  // Rows below this line already hold one sample more than the others
  get doneRow() {
    return this.row
  }

  // Traces as much as fits in a frame. `lag` is how long the last frame took in milliseconds.
  step(camera: THREE.PerspectiveCamera, time: number, lag: number) {
    if (!this.ready || this.samples >= MAX_SAMPLES) return
    const { renderer, target } = this
    const u = this.material.uniforms
    if (this.samples === 0 && this.row === 0) {
      u.uTime.value = time
      u.uEye.value.copy(camera.position)
      u.uUnproject.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse)
      u.uSize.value.set(target.width, target.height)
      u.uPixelAngle.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / target.height
    }
    // Keep the page smooth: trace a taller strip while there is time to spare, a thinner one when not
    if (!this.timer.works) {
      if (lag > 45) this.strip = Math.max(0.01, this.strip * 0.7)
      else if (lag < 36) this.strip = Math.min(1, this.strip * 1.12)
    }
    const before = renderer.getRenderTarget()
    const auto = renderer.autoClear
    renderer.autoClear = false
    if (this.samples === 0 && this.row === 0) {
      target.scissorTest = false
      renderer.setRenderTarget(target)
      renderer.setClearColor(0x000000, 0)
      renderer.clear(true, false, false)
    }
    const rows = Math.max(8, Math.ceil(target.height * this.strip))
    const end = Math.min(target.height, this.row + rows)
    target.scissorTest = true
    target.scissor.set(0, this.row, target.width, end - this.row)
    renderer.setRenderTarget(target)
    u.uSample.value = this.samples
    const share = (end - this.row) / target.height
    this.timer.begin()
    renderer.render(this.scene, this.camera)
    this.timer.end(ms => (this.strip = Math.min(1, Math.max(0.01, this.strip * 0.5 + 0.5 * Math.min(this.strip * 2.5, (share * BUDGET) / Math.max(ms, 0.05))))))
    this.row = end
    if (end >= target.height) {
      this.row = 0
      this.samples++
    }
    target.scissorTest = false
    renderer.setRenderTarget(before)
    renderer.autoClear = auto
  }

  dispose() {
    this.disposed = true
    this.worker.terminate()
    for (const name of ['uNodes', 'uTris', 'uVerts', 'uLights', 'uGrid']) (this.material.uniforms[name].value as THREE.Texture | null)?.dispose()
    this.material.dispose()
    this.quad.geometry.dispose()
    this.target.dispose()
    this.packs = null
  }
}
