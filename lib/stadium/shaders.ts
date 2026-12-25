// GLSL shared by the normal renderer and by the ray tracer, so both draw the same stadium.

// Material kinds the shaders tell apart
export const KIND = {
  plain: 0,
  concrete: 1,
  grass: 2,
  track: 3,
  slat: 4,
  screen: 5,
  ribbon: 6,
  boards: 7,
  lamp: 8,
  glow: 9,
  seat: 10,
  glass: 11,
  net: 12,
  paving: 13,
} as const

export type Surface = { kind: number; rough: number; metal: number }

// Look of each material named in scene.py. Colours come with the model.
export const SURFACES: Record<string, Surface> = {
  concrete: { kind: KIND.concrete, rough: 0.78, metal: 0 },
  step: { kind: KIND.concrete, rough: 0.75, metal: 0 },
  soffit: { kind: KIND.concrete, rough: 0.85, metal: 0 },
  nosing: { kind: KIND.plain, rough: 0.6, metal: 0 },
  fascia: { kind: KIND.plain, rough: 0.42, metal: 0 },
  panel: { kind: KIND.plain, rough: 0.6, metal: 0 },
  deck: { kind: KIND.plain, rough: 0.55, metal: 0 },
  steel: { kind: KIND.plain, rough: 0.4, metal: 0 },
  metal: { kind: KIND.plain, rough: 0.3, metal: 1 },
  black: { kind: KIND.plain, rough: 0.45, metal: 0 },
  dark: { kind: KIND.plain, rough: 0.8, metal: 0 },
  paving: { kind: KIND.paving, rough: 0.7, metal: 0 },
  slat: { kind: KIND.slat, rough: 0.34, metal: 1 },
  track: { kind: KIND.track, rough: 0.7, metal: 0 },
  white: { kind: KIND.plain, rough: 0.35, metal: 0 },
  cushion: { kind: KIND.plain, rough: 0.5, metal: 0 },
  seat: { kind: KIND.seat, rough: 0.4, metal: 0 },
  grass: { kind: KIND.grass, rough: 0.8, metal: 0 },
}

// The LED ring is one loop of this many metres, cut into four equal pictures (one per side)
export const SCREEN_LOOP = 372.3
export const SCREEN_TILE = SCREEN_LOOP / 4
export const SCREEN_TALL = 11
export const SIDE_TALL = 6.5
export const BOARD_TILE = 48
export const BOARD_TALL = 0.94

export const COMMON = /* glsl */ `
  #define PI 3.14159265359
  uniform float uLightMax, uGamma, uExposure, uTime;
  uniform sampler2D uEnv, uSky, uConcrete, uScreenText, uBoardText;

  vec3 decodeLight(vec3 c) { return pow(c, vec3(uGamma)) * uLightMax; }

  // Direction to the equirectangular mapping Blender uses (middle column looks south)
  vec2 panoramaUv(vec3 d) {
    return vec2(0.5 - atan(-d.z, d.x) / (2.0 * PI), asin(clamp(d.y, -1.0, 1.0)) / PI + 0.5);
  }
  vec3 skyColour(vec3 d, float lod) { return textureLod(uSky, panoramaUv(d), lod).rgb; }
  vec3 envColour(vec3 d, float rough) { return textureLod(uEnv, panoramaUv(d), rough * 6.5).rgb; }

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  float valueNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y);
  }

  // How much of a pixel this wide is covered by a line of half width hw, d away from it
  float covered(float d, float hw, float px) {
    px = max(px, 1e-4);
    return clamp((min(d + px * 0.5, hw) - max(d - px * 0.5, -hw)) / px, 0.0, 1.0);
  }
  float within(float v, float limit, float px) { return clamp((limit - v) / max(px, 1e-4) + 0.5, 0.0, 1.0); }

  // White markings of a 105 x 68 m pitch. p = metres (x south, y west), foot = pixel size on the grass
  float pitchLines(vec2 p, vec2 foot) {
    const float H = 0.06;
    vec2 a = abs(p);
    float r = length(foot) * 0.75;
    float ink = 0.0;
    ink = max(ink, covered(a.x - 52.44, H, foot.x) * within(a.y, 34.0, foot.y));
    ink = max(ink, covered(a.y - 33.94, H, foot.y) * within(a.x, 52.5, foot.x));
    ink = max(ink, covered(a.x, H, foot.x) * within(a.y, 34.0, foot.y));
    ink = max(ink, covered(length(p) - 9.15, H, r));
    ink = max(ink, within(length(p), 0.12, r));
    ink = max(ink, covered(a.x - 36.0, H, foot.x) * within(a.y, 20.16, foot.y));
    ink = max(ink, covered(a.y - 20.16, H, foot.y) * within(abs(a.x - 44.25), 8.25, foot.x));
    ink = max(ink, covered(a.x - 47.0, H, foot.x) * within(a.y, 9.16, foot.y));
    ink = max(ink, covered(a.y - 9.16, H, foot.y) * within(abs(a.x - 49.75), 2.75, foot.x));
    float d = length(vec2(a.x - 41.5, p.y));
    ink = max(ink, within(d, 0.12, r));
    ink = max(ink, covered(d - 9.15, H, r) * within(a.x, 36.0, foot.x));
    ink = max(ink, covered(length(vec2(a.x - 52.5, a.y - 34.0)) - 1.0, H, r) * within(a.x, 52.5, foot.x) * within(a.y, 34.0, foot.y));
    return ink;
  }

  // Mown grass: bands rolled in opposite directions look light or dark depending on where you stand
  vec3 grassColour(vec2 p, vec3 view, vec2 foot) {
    float inside = within(abs(p.x), 52.5, foot.x) * within(abs(p.y), 34.0, foot.y);
    float bx = smoothstep(-0.02, 0.02, sin((p.x + 52.5) * PI / 5.25)) * 2.0 - 1.0;
    float by = smoothstep(-0.02, 0.02, sin((p.y + 34.0) * PI / 5.667)) * 2.0 - 1.0;
    float f = length(foot);
    bx *= 1.0 - smoothstep(2.0, 6.0, foot.x);
    by *= 1.0 - smoothstep(2.0, 6.0, foot.y);
    // Blades lean along the mower's path, so the sheen turns with the direction you look from
    vec2 look = normalize(view.xz + 1e-4);
    float sheen = bx * (0.55 + 0.75 * look.y * look.y) + by * 0.42 * (0.4 + 0.9 * look.x * look.x);
    sheen *= inside;
    float broad = valueNoise(p * 0.16) * 0.6 + valueNoise(p * 0.45 + 7.0) * 0.4;
    float tuft = valueNoise(p * 5.0) - 0.5;
    float blade = valueNoise(p * vec2(34.0, 27.0)) - 0.5;
    float fine = hash12(floor(p * 60.0)) - 0.5;
    tuft *= 1.0 - smoothstep(0.08, 0.5, f);
    blade *= 1.0 - smoothstep(0.015, 0.09, f);
    fine *= 1.0 - smoothstep(0.008, 0.04, f);
    vec3 col = mix(vec3(0.046, 0.112, 0.021), vec3(0.070, 0.158, 0.033), 0.5 + 0.36 * sheen);
    col *= 0.86 + 0.28 * broad;
    col *= 1.0 + 0.30 * tuft + 0.75 * blade + 0.5 * fine;
    // Worn, drier turf in the goal mouths and round the penalty spots
    vec2 a = abs(p);
    float worn = exp(-dot(vec2(a.x - 50.6, p.y) / vec2(1.6, 3.2), vec2(a.x - 50.6, p.y) / vec2(1.6, 3.2)))
      + 0.5 * exp(-dot(vec2(a.x - 41.5, p.y), vec2(a.x - 41.5, p.y)) * 0.9);
    col = mix(col, vec3(0.115, 0.135, 0.050), clamp(worn * (0.25 + 0.35 * broad), 0.0, 0.45));
    return mix(col, vec3(0.66, 0.68, 0.64) * (1.0 + 0.5 * blade), pitchLines(p, foot) * 0.93);
  }

  // The strip between the grass and the stands: turf edge, then blue
  vec3 trackColour(vec2 p, vec3 blue, vec2 foot) {
    float grain = valueNoise(p * 6.0) * 0.25 + valueNoise(p * 0.7) * 0.2;
    return blue * (0.8 + grain);
  }

  vec3 screenColour(vec2 uv) {
    const float T = ${SCREEN_TILE.toFixed(3)};
    float x = fract(uv.x / T + 0.5);
    float y = uv.y;
    float w = x * 2.0 * PI;
    // Slow silk: a few folded waves of light over deep blue
    float a = sin(w * 1.0 + uTime * 0.22 + y * 0.32) + 0.6 * sin(w * 2.0 - uTime * 0.31 + y * 0.55 + 1.7);
    float b = sin(w * 3.0 + uTime * 0.17 - y * 0.42 + a * 0.9);
    float fold = pow(0.5 + 0.5 * b, 3.0);
    vec3 col = mix(vec3(0.012, 0.030, 0.17), vec3(0.055, 0.13, 0.72), 0.5 + 0.35 * a);
    col += vec3(0.30, 0.52, 1.05) * fold * 0.6;
    col += vec3(0.62, 0.70, 0.95) * pow(0.5 + 0.5 * sin(w * 2.0 + y * 0.8 - uTime * 0.2), 9.0) * 0.4;
    // The two sides show a 6.5 m tall picture, the two ends an 11 m one; both sit in one texture
    float end = mod(floor(uv.x / T + 0.5), 2.0);
    vec2 at = vec2(x, 1.0 - (y + end * ${SIDE_TALL.toFixed(1)}) / ${(SIDE_TALL + SCREEN_TALL).toFixed(1)});
    #ifdef HAS_DERIVATIVES
      vec2 m = vec2(uv.x / T, -y / ${(SIDE_TALL + SCREEN_TALL).toFixed(1)});
      vec4 ink = texture2DGradEXT(uScreenText, at, dFdx(m), dFdy(m));
    #else
      vec4 ink = textureLod(uScreenText, at, 0.0);
    #endif
    if (end < 0.5 && y > ${SIDE_TALL.toFixed(1)}) ink = vec4(0.0);
    col *= 1.0 - 0.55 * ink.g;
    return mix(col, vec3(3.0, 3.1, 3.4), ink.r);
  }
  vec3 boardColour(vec2 uv, vec3 low, vec3 high) {
    float x = uv.x / ${BOARD_TILE.toFixed(1)} + uTime * 0.012;
    float wave = 0.5 + 0.5 * sin(x * 6.2831853 * 2.0 - uv.y * 2.0);
    vec2 at = vec2(fract(x), 1.0 - uv.y / ${BOARD_TALL.toFixed(2)});
    #ifdef HAS_DERIVATIVES
      float ink = texture2DGradEXT(uBoardText, at, vec2(dFdx(x), dFdx(at.y)), vec2(dFdy(x), dFdy(at.y))).r;
    #else
      float ink = textureLod(uBoardText, at, 0.0).r;
    #endif
    return mix(mix(low, high, wave), vec3(2.5, 2.6, 2.8), ink);
  }

  vec3 ledColour(int kind, vec2 uv) {
    vec3 colour;
    if (kind == ${KIND.screen}) colour = screenColour(uv);
    else {
      bool ribbon = kind == ${KIND.ribbon};
      colour = boardColour(uv, ribbon ? vec3(0.015, 0.05, 0.42) : vec3(0.015, 0.04, 0.26), ribbon ? vec3(0.10, 0.30, 1.30) : vec3(0.08, 0.22, 0.95));
    }
    return colour;
  }

  // Grazing reflections, and how much a rough surface returns of the light around it
  vec3 fresnel(float c, vec3 f0, float rough) {
    return f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(clamp(1.0 - c, 0.0, 1.0), 5.0);
  }
  vec3 envBrdf(vec3 f0, float rough, float c) {
    vec4 r = rough * vec4(-1, -0.0275, -0.572, 0.022) + vec4(1, 0.0425, 1.04, -0.04);
    float a = min(r.x * r.x, exp2(-9.28 * c)) * r.x + r.y;
    vec2 ab = vec2(-1.04, 1.04) * a + r.zw;
    return f0 * ab.x + ab.y;
  }

  // A trace of air between the camera and the far stand (hardly any in the view from above)
  vec3 withHaze(vec3 col, float dist) {
    return mix(col, vec3(0.105, 0.125, 0.170), 1.0 - exp(-max(0.0, dist - 6.0) * 0.00085));
  }
`

// Filmic curve (AgX) with a little extra contrast, straight to display values
export const TONE = /* glsl */ `
  vec3 toDisplay(vec3 c) {
    const mat3 IN = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051,
      0.0784335999999992, 0.878468636469772, 0.0784336,
      0.0792237451477643, 0.0791661274605434, 0.879142973793104);
    const mat3 OUT = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438,
      -0.0980208811401368, 1.15190312990417, -0.0980434501171241,
      -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
    c = IN * max(c, vec3(1e-6));
    c = (clamp(log2(c), -12.47393, 4.026069) + 12.47393) / 16.5;
    vec3 x2 = c * c, x4 = x2 * x2;
    c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + 0.4298 * x2 + 0.1191 * c - 0.00232;
    c = pow(max(c, 0.0), vec3(1.16));
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = l + 1.14 * (c - l);
    return clamp(OUT * c, 0.0, 1.0);
  }
`

const OUTPUT = /* glsl */ `
  #ifdef TO_SCREEN
    colour = toDisplay(colour * uExposure);
    colour += (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
  #endif
  gl_FragColor = vec4(colour, 1.0);
`

// ------------------------------------------------------------------ fixed geometry

export const STATIC_VERTEX = /* glsl */ `
  uniform float uGamma, uLightMax;
  attribute vec3 aLight;
  attribute vec2 aLightUv, aUv;
  varying vec3 vPos, vNormal, vLight;
  varying vec2 vLightUv, vUv2;
  void main() {
    vPos = position;
    vNormal = normal;
    #ifdef VERTEX_LIGHT
      vLight = pow(aLight, vec3(uGamma)) * uLightMax;
    #endif
    vLightUv = aLightUv;
    vUv2 = aUv;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  }
`

export const STATIC_FRAGMENT = /* glsl */ `
  #define HAS_DERIVATIVES
  ${COMMON}
  ${TONE}
  uniform vec3 uAlbedo;
  uniform float uRough, uMetal, uCut;
  uniform int uKind;
  uniform sampler2D uLightMap;
  varying vec3 vPos, vNormal, vLight;
  varying vec2 vLightUv, vUv2;

  void main() {
    #ifdef CUT
      if (vPos.y > uCut) discard;
    #endif
    vec3 toEye = cameraPosition - vPos;
    float dist = length(toEye);
    vec3 V = toEye / dist;
    vec3 colour;
    #if defined(LED)
      colour = ledColour(uKind, vUv2);
      if (!gl_FrontFacing) colour = vec3(0.006); // the back of the panels
    #elif defined(LAMP)
      colour = uAlbedo;
    #else
      vec3 N = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
      #if defined(VERTEX_LIGHT)
        vec3 light = vLight;
      #else
        vec3 light = decodeLight(texture2D(uLightMap, vLightUv).rgb);
      #endif
      vec3 albedo = uAlbedo;
      float rough = uRough;
      #if defined(GRASS)
        vec2 foot = max(fwidth(vPos.xz), 1e-4);
        albedo = grassColour(vPos.xz, V, foot);
      #elif defined(TRACK)
        albedo = trackColour(vPos.xz, uAlbedo, fwidth(vPos.xz));
      #elif defined(CONCRETE)
        #ifdef VERTEX_LIGHT
          float along = dot(vPos.xz, vec2(N.z, -N.x));
        #else
          float along = vLightUv.x * 480.0;
        #endif
        vec2 q = abs(N.y) > 0.5 ? vPos.xz : vec2(along, vPos.y);
        vec3 near = texture2D(uConcrete, q * 0.62).rgb;
        float broad = texture2D(uConcrete, q * 0.071 + 0.37).b;
        albedo *= (0.52 + 0.96 * near.b) * (0.62 + 0.76 * broad);
        light *= 1.0 + (near.r - 0.5) * 0.9 + (near.g - 0.5) * 0.5;
        rough = clamp(rough + (0.5 - near.b) * 0.5, 0.35, 1.0);
      #elif defined(PAVING)
        vec2 cell = vPos.xz / 1.2;
        vec2 g = abs(fract(cell) - 0.5);
        float px = max(fwidth(cell.x), fwidth(cell.y));
        float joint = smoothstep(0.5 - 0.02 - px, 0.5 - 0.005, max(g.x, g.y)) * (1.0 - smoothstep(0.1, 0.6, px));
        albedo *= (0.8 + 0.4 * hash12(floor(cell)) * (1.0 - smoothstep(0.3, 1.5, px))) * (1.0 - 0.5 * joint);
        albedo *= exp(-max(0.0, length(vPos.xz) - 130.0) * 0.012);
      #elif defined(SLAT)
        // Panel joints every few metres along each slat
        float seam = fract(vUv2.x / 4.2);
        float px = fwidth(vUv2.x) / 4.2;
        albedo *= 1.0 - 0.6 * covered(min(seam, 1.0 - seam), 0.006, px);
        albedo *= 0.88 + 0.24 * hash12(vec2(floor(vUv2.x / 4.2), floor(vPos.y * 0.7)));
      #endif
      float c = clamp(dot(N, V), 0.0, 1.0);
      vec3 f0 = mix(vec3(0.04), albedo, uMetal);
      vec3 R = reflect(-V, N);
      #if defined(SLAT) || defined(PAVING)
        vec3 mirror = skyColour(R, rough * 6.5);
        float open = 0.9;
      #else
        vec3 mirror = envColour(R, rough);
        // Hidden corners reflect little: the baked light says how open a place is
        float open = clamp(dot(light, vec3(0.45)) * 1.4 + 0.04, 0.0, 1.0);
        // That picture was taken over the pitch, but what lies below a railing is concrete
        #ifndef GRASS
          mirror = mix(mirror, light * 0.3, smoothstep(0.08, -0.35, R.y) * smoothstep(0.5, 3.0, vPos.y));
        #endif
      #endif
      vec3 spec = mirror * envBrdf(f0, rough, c) * open;
      #ifdef GRASS
        spec *= 0.25;
      #endif
      colour = albedo * (1.0 - uMetal) * light + spec + albedo * uMetal * light * 0.35;
    #endif
    #ifndef NO_HAZE
      colour = withHaze(colour, dist * (1.0 - 0.8 * smoothstep(40.0, 80.0, cameraPosition.y)));
    #endif
    ${OUTPUT}
  }
`

// ------------------------------------------------------------------ see-through parts

export const GLASS_FRAGMENT = /* glsl */ `
  #define HAS_DERIVATIVES
  ${COMMON}
  ${TONE}
  uniform int uKind;
  varying vec3 vPos, vNormal, vLight;
  varying vec2 vLightUv, vUv2;
  void main() {
    vec3 V = normalize(cameraPosition - vPos);
    vec3 N = normalize(vNormal);
    if (dot(N, V) < 0.0) N = -N;
    vec3 colour;
    float alpha;
    if (uKind == ${KIND.net}) {
      vec2 cell = vUv2 / 0.12;
      vec2 px = max(fwidth(cell), 1e-4);
      vec2 g = abs(fract(cell + 0.5) - 0.5);
      alpha = max(covered(g.x, 0.018, px.x), covered(g.y, 0.018, px.y));
      alpha = mix(alpha, 0.09, smoothstep(0.5, 1.4, max(px.x, px.y)));
      colour = vec3(0.85);
    } else {
      float f = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
      colour = envColour(reflect(-V, N), 0.02) * f / max(f, 0.05);
      alpha = max(f, 0.05);
    }
    #ifdef TO_SCREEN
      colour = toDisplay(colour * uExposure);
    #endif
    gl_FragColor = vec4(colour, alpha);
  }
`

// ------------------------------------------------------------------ seats

export const SEAT_VERTEX = /* glsl */ `
  uniform float uGamma, uLightMax, uHot, uPicked, uStandMark;
  attribute float aSection;
  attribute vec4 aPlace;   // position, heading away from the pitch
  attribute vec4 aLightA;  // light on the six zones, then the share of red and green
  attribute vec4 aLightB;
  attribute vec3 aZoneA, aZoneB;
  attribute float aAo, aPart;
  varying vec3 vPos, vNormal, vLight;
  varying vec2 vLocal;
  varying float vPart, vSeed, vMark;
  void main() {
    vec3 back = vec3(cos(aPlace.w), 0.0, -sin(aPlace.w));
    vec3 right = vec3(back.z, 0.0, -back.x);
    vPos = aPlace.xyz + right * position.x + vec3(0, position.y, 0) + back * position.z;
    vNormal = right * normal.x + vec3(0, normal.y, 0) + back * normal.z;
    vec3 a = pow(aLightA.xyz, vec3(uGamma)), b = pow(vec3(aLightA.w, aLightB.xy), vec3(uGamma));
    float lum = (dot(a, aZoneA) + dot(b, aZoneB)) * uLightMax * aAo * (255.0 / 127.0);
    vLight = vec3(aLightB.zw, 1.0 - aLightB.z - aLightB.w) * 3.0 * lum;
    vPart = aPart * 255.0;
    vMark = max(uStandMark, max(1.0 - min(abs(aSection - uHot), 1.0), 0.7 * (1.0 - min(abs(aSection - uPicked), 1.0))));
    vLocal = position.xy;
    vSeed = fract(sin(dot(aPlace.xz, vec2(12.9898, 78.233))) * 43758.5453);
    gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
  }
`

export const SEAT_FRAGMENT = /* glsl */ `
  ${COMMON}
  ${TONE}
  uniform vec3 uAlbedo;
  uniform float uRough, uDim;
  varying vec3 vPos, vNormal, vLight;
  varying vec2 vLocal;
  varying float vPart, vSeed, vMark;
  void main() {
    vec3 toEye = cameraPosition - vPos;
    float dist = length(toEye);
    vec3 V = toEye / dist;
    vec3 N = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 albedo = uAlbedo * (0.90 + 0.20 * vSeed);
    float rough = uRough;
    #ifdef NEAR_SEAT
      if (vPart > 1.5) albedo = vec3(0.72);
      else if (vPart > 0.5) { albedo = vec3(0.10, 0.105, 0.11); rough = 0.35; }
      else {
        // Moulded plastic: fine grain and the odd scuff
        float grain = hash12(floor(vLocal * 900.0 + vSeed * 71.0)) - 0.5;
        float scuff = valueNoise(vLocal * 22.0 + vSeed * 90.0);
        albedo *= 1.0 + grain * 0.16 * (1.0 - smoothstep(0.6, 2.4, dist)) + (scuff - 0.5) * 0.16;
        rough += (scuff - 0.5) * 0.14;
      }
    #endif
    float c = clamp(dot(N, V), 0.0, 1.0);
    float open = clamp(dot(vLight, vec3(0.45)) * 1.3 + 0.05, 0.0, 1.0);
    vec3 spec = envColour(reflect(-V, N), rough) * envBrdf(vec3(0.045), rough, c) * open;
    vec3 colour = albedo * vLight + spec;
    colour *= uDim;
    colour += vMark * (vec3(0.03, 0.30, 0.36) * (0.35 + 0.65 * max(N.y, 0.0)) + vec3(0.02, 0.09, 0.11));
    colour = withHaze(colour, dist * (1.0 - 0.8 * smoothstep(40.0, 80.0, cameraPosition.y)));
    ${OUTPUT}
  }
`

// ------------------------------------------------------------------ sky

export const SKY_VERTEX = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
    gl_Position = p.xyww;
  }
`
export const SKY_FRAGMENT = /* glsl */ `
  ${COMMON}
  ${TONE}
  varying vec3 vDir;
  void main() {
    vec3 colour = skyColour(normalize(vDir), 0.0);
    ${OUTPUT}
  }
`
