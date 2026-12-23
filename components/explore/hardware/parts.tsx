'use client'

// The detailed bodies of the graphics card and the processor. Every part is built so that its
// underside sits at y = 0 in its own space; the scene stacks them by giving each a resting height.

import { ReactNode, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { backplateTextures, brushed, chipLabel, dieTexture, lidTextures, pcbTextures } from './textures'
import { chamferedRect, fanBlade, heatsinkFin, hole, plate, roundedRect, slotHole } from './geometry'

export const GLOW = '#22d3ee'
// Brighter than white so the bloom picks it up
const ACCENT = new THREE.Color(GLOW).multiplyScalar(3.2)

type MaterialProps = React.ComponentProps<'meshPhysicalMaterial'>

// Every material can glow when its part is picked, so they all carry an emissive channel.
export function M(props: MaterialProps) {
  return <meshPhysicalMaterial emissive={GLOW} emissiveIntensity={0} {...props} />
}

interface Item {
  p: [number, number, number]
  r?: number
  c?: string
}

// Many copies of one small shape in a single draw call.
function Instanced({ items, children }: { items: Item[]; children: ReactNode }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const target = mesh.current
    if (!target) return
    const helper = new THREE.Object3D()
    const colour = new THREE.Color()
    items.forEach((item, i) => {
      helper.position.set(...item.p)
      helper.rotation.set(0, item.r ?? 0, 0)
      helper.updateMatrix()
      target.setMatrixAt(i, helper.matrix)
      if (item.c) target.setColorAt(i, colour.set(item.c))
    })
    target.instanceMatrix.needsUpdate = true
    if (target.instanceColor) target.instanceColor.needsUpdate = true
  }, [items])
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} frustumCulled={false}>
      {children}
    </instancedMesh>
  )
}

function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------------------------------------------------------------------------------------------
// Graphics card

const DIE_AT: [number, number] = [0.2, 0]
const VRAM_AT: [number, number][] = [
  [-0.78, -0.6], [-0.78, 0], [-0.78, 0.6],
  [0, -0.78], [0, 0.78],
  [0.78, -0.6], [0.78, 0], [0.78, 0.6],
].map(([x, z]) => [x + DIE_AT[0], z + DIE_AT[1]] as [number, number])
const SCREWS: [number, number][] = [[-1.85, -0.65], [-1.85, 0.5], [1.85, -0.65], [1.85, 0.5], [DIE_AT[0] - 0.6, -0.6], [DIE_AT[0] + 0.6, 0.6]]

export function Backplate() {
  const { geometry, textures, brush } = useMemo(() => {
    const shape = roundedRect(4.2, 1.7, 0.09)
    slotHole(shape, 1.25, 0, 1.3, 0.3)
    slotHole(shape, -0.35, 0, 1.3, 0.3)
    return { geometry: plate(shape, 0.055, 0.006), textures: backplateTextures(4.2, 1.7), brush: brushed(3) }
  }, [])
  return (
    <group>
      <mesh geometry={geometry}>
        <M attach="material-0" color="#ffffff" map={textures.map} bumpMap={textures.bumpMap} bumpScale={3} roughnessMap={brush} roughness={1} metalness={0.85} />
        <M attach="material-1" color="#30343e" roughness={0.4} metalness={0.9} />
      </mesh>
      {SCREWS.map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0.058, z]}>
          <mesh>
            <cylinderGeometry args={[0.04, 0.04, 0.02, 20]} />
            <M color="#aeb3bd" metalness={1} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.0105, 0]}>
            <boxGeometry args={[0.055, 0.003, 0.01]} />
            <M color="#3a3d45" metalness={0.8} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.0105, 0]}>
            <boxGeometry args={[0.01, 0.003, 0.055]} />
            <M color="#3a3d45" metalness={0.8} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Pcb() {
  const { geometry, textures, smd, fingers, caps, powerStages, chokes, pins } = useMemo(() => {
    const shape = roundedRect(4, 1.55, 0.05)
    SCREWS.forEach(([x, z]) => hole(shape, x, z, 0.045))
    const rand = seeded(21)
    const top = 0.068
    const smd: Item[] = []
    const palette = ['#b08d57', '#b08d57', '#6b6f78', '#17171a', '#17171a']
    for (let i = 0; i < 300; i++) {
      const x = -1.9 + rand() * 3.8
      const z = -0.72 + rand() * 1.3
      // keep clear of the connector fingers and the power connector
      if (z > 0.58 && x < -0.05) continue
      if (x > 1.5 && z < -0.4) continue
      smd.push({ p: [x, top + 0.006, z], r: rand() > 0.5 ? 0 : Math.PI / 2, c: palette[Math.floor(rand() * palette.length)] })
    }
    const fingers: Item[] = []
    for (let i = 0; i < 38; i++) {
      const x = -1.78 + i * 0.043 + (i > 19 ? 0.14 : 0)
      fingers.push({ p: [x, top + 0.002, 0.69] })
    }
    const caps: Item[] = Array.from({ length: 8 }, (_, i) => ({ p: [-1.65 + i * 0.16, top + 0.05, 0.42 - (i % 2) * 0.01] as [number, number, number] }))
    const powerStages: Item[] = Array.from({ length: 12 }, (_, i) => ({ p: [0.85 + i * 0.1, top + 0.008, -0.27] as [number, number, number] }))
    const chokes: Item[] = Array.from({ length: 5 }, (_, i) => ({ p: [0.95 + i * 0.25, top + 0.055, -0.5] as [number, number, number] }))
    const pins: Item[] = []
    for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) pins.push({ p: [1.62 + i * 0.05, top + 0.115, -0.6 + row * 0.07] })
    return { geometry: plate(shape, 0.068, 0.004), textures: pcbTextures(4, 1.55, DIE_AT, VRAM_AT), smd, fingers, caps, powerStages, chokes, pins }
  }, [])
  const top = 0.068
  return (
    <group>
      <mesh geometry={geometry}>
        <M attach="material-0" color="#ffffff" map={textures.map} bumpMap={textures.bumpMap} bumpScale={1.6} roughnessMap={textures.roughnessMap} roughness={1} metalness={0.05} clearcoat={0.7} clearcoatRoughness={0.28} />
        <M attach="material-1" color="#0d3b2e" roughness={0.6} />
      </mesh>
      {/* gold connector fingers along the front edge */}
      <Instanced items={fingers}>
        <boxGeometry args={[0.022, 0.004, 0.17]} />
        <M color="#e0b94a" metalness={1} roughness={0.25} />
      </Instanced>
      {/* power connector */}
      <mesh position={[1.82, top + 0.055, -0.55]}>
        <boxGeometry args={[0.46, 0.11, 0.22]} />
        <M color="#17181c" roughness={0.55} metalness={0.1} />
      </mesh>
      <Instanced items={pins}>
        <boxGeometry args={[0.03, 0.006, 0.04]} />
        <M color="#c79b3b" metalness={1} roughness={0.3} />
      </Instanced>
      {/* voltage regulator: chokes, power stages and capacitors */}
      <Instanced items={chokes}>
        <boxGeometry args={[0.2, 0.11, 0.17]} />
        <M color="#202228" metalness={0.65} roughness={0.42} />
      </Instanced>
      <Instanced items={powerStages}>
        <boxGeometry args={[0.07, 0.016, 0.07]} />
        <M color="#0d0d10" roughness={0.45} />
      </Instanced>
      <Instanced items={caps}>
        <cylinderGeometry args={[0.05, 0.05, 0.1, 20]} />
        <M color="#121316" metalness={0.5} roughness={0.35} />
      </Instanced>
      <Instanced items={caps.map(c => ({ ...c, p: [c.p[0], c.p[1] + 0.051, c.p[2]] as [number, number, number] }))}>
        <cylinderGeometry args={[0.042, 0.042, 0.004, 20]} />
        <M color="#b9bdc6" metalness={1} roughness={0.3} />
      </Instanced>
      {/* small surface-mount parts */}
      <Instanced items={smd}>
        <boxGeometry args={[0.034, 0.012, 0.02]} />
        <M color="#ffffff" roughness={0.5} metalness={0.3} />
      </Instanced>
      <IoBracket />
    </group>
  )
}

// The metal bracket at the end of the card, with its video outputs and a vent grille.
function IoBracket() {
  const ports: { z: number; width: number }[] = [
    { z: -0.52, width: 0.17 },
    { z: -0.27, width: 0.17 },
    { z: -0.02, width: 0.17 },
    { z: 0.25, width: 0.2 },
  ]
  return (
    <group position={[-2.145, 0, 0]}>
      <mesh position={[0, 0.27, 0]}>
        <boxGeometry args={[0.03, 0.6, 1.5]} />
        <M color="#c9cdd4" metalness={1} roughness={0.38} />
      </mesh>
      {ports.map(({ z, width }) => (
        <group key={z} position={[-0.008, 0.16, z]}>
          <mesh>
            <boxGeometry args={[0.02, 0.07, width]} />
            <M color="#060607" roughness={0.6} />
          </mesh>
          <mesh position={[0.004, 0, 0]}>
            <boxGeometry args={[0.022, 0.02, width * 0.7]} />
            <M color="#2a2c33" metalness={0.6} roughness={0.45} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 11 }, (_, i) => (
        <mesh key={i} position={[-0.008, 0.44, -0.6 + i * 0.12]}>
          <boxGeometry args={[0.02, 0.2, 0.035]} />
          <M color="#060607" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0.02, 0.6, 0]}>
        <boxGeometry args={[0.04, 0.012, 1.5]} />
        <M color="#c9cdd4" metalness={1} roughness={0.38} />
      </mesh>
    </group>
  )
}

export function Vram() {
  const label = useMemo(() => chipLabel(['GDDR', 'A1', '0000 · 7'], 256, 9), [])
  return (
    <group>
      {VRAM_AT.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.008, 0]}>
            <boxGeometry args={[0.34, 0.016, 0.34]} />
            <M color="#16352b" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.033, 0]}>
            <boxGeometry args={[0.32, 0.034, 0.32]} />
            <M attach="material-2" color="#ffffff" map={label} roughness={0.45} metalness={0.15} />
            <M attach="material-0" color="#101013" roughness={0.5} />
            <M attach="material-1" color="#101013" roughness={0.5} />
            <M attach="material-3" color="#101013" roughness={0.5} />
            <M attach="material-4" color="#101013" roughness={0.5} />
            <M attach="material-5" color="#101013" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function GpuPackage() {
  const { frame, caps, die } = useMemo(() => {
    const frame = (() => {
      const shape = roundedRect(1.04, 1.04, 0.05)
      const inner = new THREE.Path()
      const s = 0.36
      inner.moveTo(-s, -s)
      inner.lineTo(-s, s)
      inner.lineTo(s, s)
      inner.lineTo(s, -s)
      inner.closePath()
      shape.holes.push(inner)
      hole(shape, -0.47, -0.47, 0.028)
      hole(shape, 0.47, -0.47, 0.028)
      hole(shape, -0.47, 0.47, 0.028)
      hole(shape, 0.47, 0.47, 0.028)
      return plate(shape, 0.04, 0.004)
    })()
    const caps: Item[] = []
    for (let i = 0; i < 16; i++) {
      const t = -0.42 + (i / 15) * 0.84
      caps.push({ p: [t, 0.036, -0.41] }, { p: [t, 0.036, 0.41] })
    }
    return { frame, caps, die: dieTexture(4) }
  }, [])
  return (
    <group position={[DIE_AT[0], 0, DIE_AT[1]]}>
      <mesh position={[0, 0.015, 0]}>
        <boxGeometry args={[1, 0.03, 1]} />
        <M color="#173a2e" roughness={0.55} />
      </mesh>
      <Instanced items={caps}>
        <boxGeometry args={[0.045, 0.02, 0.028]} />
        <M color="#b08d57" metalness={0.4} roughness={0.45} />
      </Instanced>
      <mesh geometry={frame} position={[0, 0.03, 0]}>
        <M attach="material-0" color="#b3b9c4" metalness={1} roughness={0.34} />
        <M attach="material-1" color="#8a909c" metalness={1} roughness={0.4} />
      </mesh>
      {[[-0.47, -0.47], [0.47, -0.47], [-0.47, 0.47], [0.47, 0.47]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.075, z]}>
          <cylinderGeometry args={[0.022, 0.022, 0.012, 14]} />
          <M color="#d8b24a" metalness={1} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0, 0.036, 0]}>
        <boxGeometry args={[0.67, 0.012, 0.67]} />
        <M color="#08090c" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.0575, 0]}>
        <boxGeometry args={[0.62, 0.045, 0.62]} />
        <M attach="material-2" color="#ffffff" map={die} metalness={0.25} roughness={0.34} envMapIntensity={0.3} clearcoat={0.3} clearcoatRoughness={0.1} iridescence={0.65} iridescenceIOR={1.6} iridescenceThicknessMinimum={180} iridescenceThicknessMaximum={420} />
        {[0, 1, 3, 4, 5].map(i => (
          <M key={i} attach={`material-${i}`} color="#1a1f2b" metalness={0.8} roughness={0.35} />
        ))}
      </mesh>
    </group>
  )
}

export function Heatsink() {
  const { base, fins, pipes, finGeometry } = useMemo(() => {
    const fins: Item[] = Array.from({ length: 46 }, (_, i) => ({ p: [-1.82 + i * 0.0809, 0.05, 0] as [number, number, number] }))
    const pipes: THREE.TubeGeometry[] = []
    for (let k = 0; k < 5; k++) {
      const z0 = (k - 2) * 0.17
      for (const side of [1, -1]) {
        const point = (x: number, y: number, z: number) => new THREE.Vector3(DIE_AT[0] + side * x, y, z)
        const curve = new THREE.CatmullRomCurve3([point(0.0, 0.082, z0), point(0.45, 0.095, z0 * 1.15), point(1.0, 0.15, z0 * 1.5), point(1.55, 0.2, z0 * 1.65)])
        pipes.push(new THREE.TubeGeometry(curve, 40, 0.045, 14, false))
      }
    }
    return { base: plate(roundedRect(1.25, 1.25, 0.06), 0.05, 0.004), fins, pipes, finGeometry: heatsinkFin(1.34, 0.4, 0.012) }
  }, [])
  const brush = useMemo(() => brushed(8, [2, 1]), [])
  return (
    <group>
      <mesh geometry={base} position={[DIE_AT[0], 0, 0]}>
        <M color="#c47c48" metalness={1} roughness={1} roughnessMap={brush} />
      </mesh>
      {pipes.map((geometry, i) => (
        <mesh key={i} geometry={geometry}>
          <M color="#c67a44" metalness={1} roughness={0.27} />
        </mesh>
      ))}
      <Instanced items={fins}>
        <primitive object={finGeometry} attach="geometry" />
        <M color="#eef0f4" metalness={0.92} roughness={1} roughnessMap={brush} side={THREE.DoubleSide} />
      </Instanced>
      {[-1.87, 1.87].map(x => (
        <mesh key={x} position={[x, 0.25, 0]}>
          <boxGeometry args={[0.05, 0.4, 1.34]} />
          <M color="#2a2d36" metalness={0.9} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

const FAN_BLADES = 11
const FAN_X = [-1.35, 0, 1.35]

function Fan({ x, direction, reduced }: { x: number; direction: number; reduced: boolean }) {
  const spin = useRef<THREE.Group>(null)
  const blade = useMemo(() => fanBlade(0.17, 0.57), [])
  const blades = useMemo(() => Array.from({ length: FAN_BLADES }, (_, i) => ({ p: [0, 0, 0] as [number, number, number], r: (i / FAN_BLADES) * Math.PI * 2 })), [])
  useFrame((_, delta) => {
    if (!reduced && spin.current) spin.current.rotation.y += delta * 6 * direction
  })
  return (
    <group position={[x, 0.055, 0]}>
      <group ref={spin} scale={[1, 1, direction]}>
        <Instanced items={blades}>
          <primitive object={blade} attach="geometry" />
          <M color="#2c303a" metalness={0.35} roughness={0.3} clearcoat={0.8} clearcoatRoughness={0.2} side={THREE.DoubleSide} />
        </Instanced>
        <mesh>
          <cylinderGeometry args={[0.18, 0.18, 0.06, 36]} />
          <M color="#1d2028" metalness={0.6} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.032, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.012, 36]} />
          <M color="#0d0e12" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.039, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.085, 0.006, 8, 40]} />
          <meshBasicMaterial color={ACCENT} toneMapped={false} />
        </mesh>
      </group>
      {/* rim */}
      <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.612, 0.02, 12, 72]} />
        <M color="#9aa1ae" metalness={1} roughness={0.32} />
      </mesh>
    </group>
  )
}

export function Shroud({ reduced }: { reduced: boolean }) {
  const geometry = useMemo(() => {
    const shape = chamferedRect(4.12, 1.68, 0.18)
    FAN_X.forEach(x => hole(shape, x, 0, 0.6))
    return plate(shape, 0.095, 0.012)
  }, [])
  const brush = useMemo(() => brushed(17, [1, 3]), [])
  return (
    <group>
      <mesh geometry={geometry}>
        <M color="#242833" metalness={0.75} roughness={0.75} roughnessMap={brush} clearcoat={0.5} clearcoatRoughness={0.3} />
      </mesh>
      {[-1.92, -0.675, 0.675, 1.92].flatMap(x =>
        [-0.68, 0.68].map(z => (
          <group key={`${x}${z}`} position={[x, 0.097, z]}>
            <mesh>
              <cylinderGeometry args={[0.034, 0.038, 0.014, 20]} />
              <M color="#aeb3bd" metalness={1} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.0075, 0]}>
              <cylinderGeometry args={[0.014, 0.014, 0.002, 6]} />
              <M color="#1c1e24" metalness={0.7} roughness={0.5} />
            </mesh>
          </group>
        )),
      )}
      {FAN_X.map((x, i) => (
        <Fan key={x} x={x} direction={i % 2 ? -1 : 1} reduced={reduced} />
      ))}
      {/* the accent line along the front edge and two slashes between the fans */}
      <mesh position={[0, 0.099, 0.76]}>
        <boxGeometry args={[3.5, 0.008, 0.022]} />
        <meshBasicMaterial color={ACCENT} toneMapped={false} />
      </mesh>
      {[-0.68, 0.68].map(x => (
        <mesh key={x} position={[x, 0.099, 0]} rotation={[0, 0.5, 0]}>
          <boxGeometry args={[0.02, 0.008, 0.62]} />
          <meshBasicMaterial color={ACCENT} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

// ---------------------------------------------------------------------------------------------
// Processor

export function CpuBoard() {
  const { socket, substrate, textures, caps, loadPlate } = useMemo(() => {
    const frame = roundedRect(1.78, 1.78, 0.06)
    const opening = new THREE.Path()
    const s = 0.62
    opening.moveTo(-s, -s)
    opening.lineTo(-s, s)
    opening.lineTo(s, s)
    opening.lineTo(s, -s)
    opening.closePath()
    frame.holes.push(opening)
    const caps: Item[] = []
    for (let i = 0; i < 14; i++) {
      const t = -0.6 + (i / 13) * 1.2
      caps.push({ p: [t, 0.096, -0.64] }, { p: [t, 0.096, 0.64] }, { p: [-0.64, 0.096, t], r: Math.PI / 2 }, { p: [0.64, 0.096, t], r: Math.PI / 2 })
    }
    const retention = roundedRect(1.7, 1.76, 0.04)
    const window = new THREE.Path()
    const w = 0.68
    window.moveTo(-w, -w)
    window.lineTo(-w, w)
    window.lineTo(w, w)
    window.lineTo(w, -w)
    window.closePath()
    retention.holes.push(window)
    return { loadPlate: plate(retention, 0.018, 0.002), socket: plate(frame, 0.05, 0.005), substrate: plate(roundedRect(1.42, 1.42, 0.03), 0.04, 0.003), textures: pcbTextures(1.42, 1.42, [0, 0], [], 1024), caps }
  }, [])
  return (
    <group>
      <mesh geometry={socket}>
        <M attach="material-0" color="#2b2c32" roughness={0.6} />
        <M attach="material-1" color="#2b2c32" roughness={0.6} />
      </mesh>
      <mesh geometry={substrate} position={[0, 0.05, 0]}>
        <M attach="material-0" color="#ffffff" map={textures.map} bumpMap={textures.bumpMap} bumpScale={1.2} roughnessMap={textures.roughnessMap} roughness={1} metalness={0.05} />
        <M attach="material-1" color="#0d3b2e" roughness={0.6} />
      </mesh>
      <Instanced items={caps}>
        <boxGeometry args={[0.05, 0.022, 0.03]} />
        <M color="#b08d57" metalness={0.4} roughness={0.45} />
      </Instanced>
      {/* The retention plate, swung open on its hinge, and the lever that locks it */}
      <group position={[0, 0.098, -0.9]} rotation={[-2.45, 0, 0]}>
        <mesh geometry={loadPlate} position={[0, 0, 0.88]}>
          <M attach="material-0" color="#4a4e57" metalness={0.85} roughness={0.55} envMapIntensity={0.45} />
          <M attach="material-1" color="#3d4048" metalness={0.85} roughness={0.6} envMapIntensity={0.45} />
        </mesh>
      </group>
      <mesh position={[0.93, 0.07, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 1.5, 12]} />
        <M color="#a7adb8" metalness={1} roughness={0.35} />
      </mesh>
      <mesh position={[0.93, 0.07, 0.85]}>
        <sphereGeometry args={[0.03, 12, 12]} />
        <M color="#a7adb8" metalness={1} roughness={0.35} />
      </mesh>
    </group>
  )
}

export function CpuDie() {
  const die = useMemo(() => dieTexture(12), [])
  return (
    <mesh position={[0, 0.0175, 0]}>
      <boxGeometry args={[0.55, 0.035, 0.42]} />
      <M attach="material-2" color="#ffffff" map={die} metalness={0.25} roughness={0.34} envMapIntensity={0.3} clearcoat={0.3} clearcoatRoughness={0.1} iridescence={0.65} iridescenceIOR={1.6} iridescenceThicknessMinimum={180} iridescenceThicknessMaximum={420} />
      {[0, 1, 3, 4, 5].map(i => (
        <M key={i} attach={`material-${i}`} color="#1a1f2b" metalness={0.8} roughness={0.35} />
      ))}
    </mesh>
  )
}

export function CpuLid() {
  const { geometry, textures, rim } = useMemo(() => {
    const ring = chamferedRect(1.12, 1.12, 0.1)
    const inner = new THREE.Path()
    const s = 0.5
    inner.moveTo(-s, -s)
    inner.lineTo(-s, s)
    inner.lineTo(s, s)
    inner.lineTo(s, -s)
    inner.closePath()
    ring.holes.push(inner)
    return { geometry: plate(chamferedRect(1.12, 1.12, 0.1), 0.08, 0.012), textures: lidTextures(), rim: plate(ring, 0.012, 0.002) }
  }, [])
  const mark = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.lineTo(0.09, 0)
    shape.lineTo(0, 0.09)
    shape.closePath()
    return new THREE.ShapeGeometry(shape)
  }, [])
  return (
    <group>
      <mesh geometry={geometry}>
        <M attach="material-0" color="#ffffff" map={textures.map} bumpMap={textures.bumpMap} bumpScale={2} roughnessMap={textures.roughnessMap} roughness={1} metalness={1} />
        <M attach="material-1" color="#bfc4ce" metalness={1} roughness={0.3} />
      </mesh>
      <mesh geometry={rim} position={[0, 0.0805, 0]}>
        <M color="#d3d7df" metalness={1} roughness={0.28} />
      </mesh>
      <mesh geometry={mark} position={[-0.5, 0.0815, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <M color="#d8b24a" metalness={1} roughness={0.3} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    </group>
  )
}
