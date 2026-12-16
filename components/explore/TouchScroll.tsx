'use client'

import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'

// OrbitControls claims every touch, so a finger on the 3D view could not scroll the page.
// This hands vertical swipes back to the browser and keeps sideways ones for turning the model.
export default function TouchScroll() {
  const connected = useThree(state => state.events.connected) as HTMLElement | undefined
  const canvas = useThree(state => state.gl.domElement)
  const controls = useThree(state => state.controls)

  useEffect(() => {
    for (const element of [connected, canvas]) if (element) element.style.touchAction = 'pan-y pinch-zoom'
  }, [connected, canvas, controls])

  return null
}
