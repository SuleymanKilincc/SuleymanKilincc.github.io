import * as THREE from 'three'

// A rectangle with rounded corners, centred on the origin. The shape's y axis becomes -z
// once the plate is laid flat.
export function roundedRect(width: number, depth: number, radius: number) {
  const x = -width / 2
  const y = -depth / 2
  const r = Math.min(radius, width / 2, depth / 2)
  const shape = new THREE.Shape()
  shape.moveTo(x + r, y)
  shape.lineTo(x + width - r, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + r)
  shape.lineTo(x + width, y + depth - r)
  shape.quadraticCurveTo(x + width, y + depth, x + width - r, y + depth)
  shape.lineTo(x + r, y + depth)
  shape.quadraticCurveTo(x, y + depth, x, y + depth - r)
  shape.lineTo(x, y + r)
  shape.quadraticCurveTo(x, y, x + r, y)
  return shape
}

// A rectangle with its corners cut at 45 degrees.
export function chamferedRect(width: number, depth: number, cut: number) {
  const x = -width / 2
  const y = -depth / 2
  const shape = new THREE.Shape()
  shape.moveTo(x + cut, y)
  shape.lineTo(x + width - cut, y)
  shape.lineTo(x + width, y + cut)
  shape.lineTo(x + width, y + depth - cut)
  shape.lineTo(x + width - cut, y + depth)
  shape.lineTo(x + cut, y + depth)
  shape.lineTo(x, y + depth - cut)
  shape.lineTo(x, y + cut)
  shape.closePath()
  return shape
}

export function hole(shape: THREE.Shape, x: number, z: number, radius: number) {
  const path = new THREE.Path()
  path.absarc(x, -z, radius, 0, Math.PI * 2, true)
  shape.holes.push(path)
}

export function slotHole(shape: THREE.Shape, x: number, z: number, length: number, width: number) {
  const path = new THREE.Path()
  const r = width / 2
  const half = length / 2 - r
  path.moveTo(x - half, -z - r)
  path.lineTo(x + half, -z - r)
  path.absarc(x + half, -z, r, -Math.PI / 2, Math.PI / 2, false)
  path.lineTo(x - half, -z + r)
  path.absarc(x - half, -z, r, Math.PI / 2, (3 * Math.PI) / 2, false)
  shape.holes.push(path)
}

// Extrudes a shape into a flat plate lying in the xz plane, with its underside at y = 0
// and a texture coordinate that runs 0-1 across the top, so that the top of the drawing is at the
// back (-z) and writing reads the right way round.
export function plate(shape: THREE.Shape, thickness: number, bevel = 0.004) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(thickness - bevel * 2, 0.001),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 28,
  })
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, bevel, 0)
  geometry.computeBoundingBox()
  const box = geometry.boundingBox!
  const position = geometry.attributes.position
  const uv = geometry.attributes.uv
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, (position.getX(i) - box.min.x) / (box.max.x - box.min.x), (box.max.z - position.getZ(i)) / (box.max.z - box.min.z))
  }
  uv.needsUpdate = true
  return geometry
}

// One heatsink fin: a thin plate standing in the yz plane (z across the card, y up), with its top
// corners cut and rows of slots through it so air can pass sideways. Its thickness runs along x.
export function heatsinkFin(depth: number, height: number, thickness: number) {
  const hw = depth / 2
  const cut = 0.07
  const shape = new THREE.Shape()
  shape.moveTo(-hw, 0)
  shape.lineTo(hw, 0)
  shape.lineTo(hw, height - cut)
  shape.lineTo(hw - cut, height)
  shape.lineTo(-hw + cut, height)
  shape.lineTo(-hw, height - cut)
  shape.closePath()
  for (const y of [0.1, 0.2, 0.3]) {
    for (const z of [-0.42, 0, 0.42]) {
      const slot = new THREE.Path()
      const w = 0.24
      const h = 0.035
      slot.moveTo(z - w / 2, y - h / 2)
      slot.lineTo(z - w / 2, y + h / 2)
      slot.lineTo(z + w / 2, y + h / 2)
      slot.lineTo(z + w / 2, y - h / 2)
      slot.closePath()
      shape.holes.push(slot)
    }
  }
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false })
  geometry.rotateY(-Math.PI / 2) // shape x -> world z, extrusion -> world -x
  geometry.translate(thickness / 2, 0, 0)
  return geometry
}

// One fan blade, lying in the xz plane and pointing along +x, swept back and twisted.
export function fanBlade(inner: number, outer: number) {
  const steps = 14
  const top: [number, number][] = []
  const bottom: [number, number][] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const r = inner + (outer - inner) * t
    const width = 0.06 + 0.17 * Math.sin(Math.min(t * 1.05, 1) * Math.PI * 0.88 + 0.25)
    const sweep = 0.16 * t * t
    top.push([r, sweep + width * 0.35])
    bottom.push([r, sweep - width * 0.65])
  }
  const shape = new THREE.Shape()
  shape.moveTo(top[0][0], top[0][1])
  top.forEach(([x, y]) => shape.lineTo(x, y))
  // rounded tip
  shape.quadraticCurveTo(outer + 0.03, (top[steps][1] + bottom[steps][1]) / 2, bottom[steps][0], bottom[steps][1])
  for (let i = steps; i >= 0; i--) shape.lineTo(bottom[i][0], bottom[i][1])
  shape.closePath()
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 10 })
  geometry.rotateX(-Math.PI / 2) // blade in the xz plane
  // twist: lift the trailing edge, more towards the tip
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const z = position.getZ(i)
    const t = (x - inner) / (outer - inner)
    position.setY(i, position.getY(i) + z * (0.22 + 0.22 * t))
  }
  position.needsUpdate = true
  geometry.computeVertexNormals()
  return geometry
}
