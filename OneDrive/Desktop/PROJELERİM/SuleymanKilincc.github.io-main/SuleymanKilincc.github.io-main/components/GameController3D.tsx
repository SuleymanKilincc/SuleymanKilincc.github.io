'use client'

import { useRef, useEffect } from 'react'
import * as THREE from 'three'

export default function GameController3D() {
  const containerRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    if (!containerRef.current) return
    
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000)
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    containerRef.current.appendChild(renderer.domElement)
    
    camera.position.z = 20
    
    // Function to create a controller
    const createController = (x: number, y: number, z: number, scale: number) => {
      const group = new THREE.Group()
      
      // Main body - more rounded
      const bodyGeometry = new THREE.BoxGeometry(4, 2, 1)
      bodyGeometry.translate(0, 0, 0)
      
      // Round the edges
      for (let i = 0; i < bodyGeometry.attributes.position.count; i++) {
        const x = bodyGeometry.attributes.position.getX(i)
        const y = bodyGeometry.attributes.position.getY(i)
        const z = bodyGeometry.attributes.position.getZ(i)
        
        // Smooth corners
        if (Math.abs(x) > 1.5 && Math.abs(y) > 0.8) {
          bodyGeometry.attributes.position.setZ(i, z * 0.7)
        }
      }
      
      const bodyMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x2a2a3e,
        metalness: 0.6,
        roughness: 0.4
      })
      const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
      group.add(body)
      
      // Left grip
      const gripGeometry = new THREE.CylinderGeometry(0.4, 0.5, 1.5, 16)
      const gripMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x1a1a2e,
        metalness: 0.5,
        roughness: 0.5
      })
      
      const leftGrip = new THREE.Mesh(gripGeometry, gripMaterial)
      leftGrip.position.set(-1.8, -1.2, 0)
      leftGrip.rotation.z = 0.4
      group.add(leftGrip)
      
      const rightGrip = new THREE.Mesh(gripGeometry, gripMaterial)
      rightGrip.position.set(1.8, -1.2, 0)
      rightGrip.rotation.z = -0.4
      group.add(rightGrip)
      
      // D-pad
      const dpadMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x00ffff,
        emissive: 0x00ffff,
        emissiveIntensity: 0.5,
        metalness: 0.8,
        roughness: 0.2
      })
      
      // D-pad cross
      const dpadH = new THREE.BoxGeometry(1, 0.25, 0.15)
      const dpadV = new THREE.BoxGeometry(0.25, 1, 0.15)
      
      const crossH = new THREE.Mesh(dpadH, dpadMaterial)
      crossH.position.set(-1.2, 0.3, 0.6)
      group.add(crossH)
      
      const crossV = new THREE.Mesh(dpadV, dpadMaterial)
      crossV.position.set(-1.2, 0.3, 0.6)
      group.add(crossV)
      
      // Buttons (A, B, X, Y)
      const buttonGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16)
      const buttonColors = [
        { color: 0xff0080, emissive: 0xff0080 }, // A - Pink
        { color: 0x00ffff, emissive: 0x00ffff }, // B - Cyan
        { color: 0xffff00, emissive: 0xffff00 }, // X - Yellow
        { color: 0x9d00ff, emissive: 0x9d00ff }  // Y - Purple
      ]
      
      const buttonPositions = [
        [1.2, 0.5, 0.6],   // A - Top
        [1.5, 0.2, 0.6],   // B - Right
        [1.2, -0.1, 0.6],  // X - Bottom
        [0.9, 0.2, 0.6]    // Y - Left
      ]
      
      buttonPositions.forEach((pos, i) => {
        const buttonMaterial = new THREE.MeshStandardMaterial({ 
          color: buttonColors[i].color,
          emissive: buttonColors[i].emissive,
          emissiveIntensity: 0.6,
          metalness: 0.7,
          roughness: 0.3
        })
        const button = new THREE.Mesh(buttonGeometry, buttonMaterial)
        button.position.set(pos[0], pos[1], pos[2])
        button.rotation.x = Math.PI / 2
        group.add(button)
      })
      
      // Analog sticks
      const stickGeometry = new THREE.CylinderGeometry(0.3, 0.35, 0.4, 16)
      const stickMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x3a3a4e,
        metalness: 0.6,
        roughness: 0.4
      })
      
      const leftStick = new THREE.Mesh(stickGeometry, stickMaterial)
      leftStick.position.set(-0.4, -0.2, 0.6)
      group.add(leftStick)
      
      const rightStick = new THREE.Mesh(stickGeometry, stickMaterial)
      rightStick.position.set(0.4, -0.6, 0.6)
      group.add(rightStick)
      
      // Shoulder buttons
      const shoulderGeometry = new THREE.BoxGeometry(1.2, 0.25, 0.4)
      const shoulderMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x2a2a3e,
        emissive: 0x00ffff,
        emissiveIntensity: 0.2,
        metalness: 0.7,
        roughness: 0.3
      })
      
      const leftShoulder = new THREE.Mesh(shoulderGeometry, shoulderMaterial)
      leftShoulder.position.set(-1.2, 1.2, 0)
      leftShoulder.rotation.x = -0.3
      group.add(leftShoulder)
      
      const rightShoulder = new THREE.Mesh(shoulderGeometry, shoulderMaterial)
      rightShoulder.position.set(1.2, 1.2, 0)
      rightShoulder.rotation.x = -0.3
      group.add(rightShoulder)
      
      // Position and scale the group
      group.position.set(x, y, z)
      group.scale.set(scale, scale, scale)
      
      return group
    }
    
    // Create multiple controllers floating in space - further back and diagonal
    const controllers = [
      createController(-12, 5, -15, 1.3),   // Sol üst, çok arkada
      createController(10, -6, -18, 1.1),   // Sağ alt, daha da arkada
      createController(0, 8, -20, 1.4),     // Üst orta, en arkada
      createController(15, 2, -12, 0.9)     // Sağ orta, arkada
    ]
    
    // Add random rotations for diagonal effect
    controllers[0].rotation.set(0.5, -0.8, 0.3)
    controllers[1].rotation.set(-0.4, 1.2, -0.5)
    controllers[2].rotation.set(0.7, 0.3, -0.6)
    controllers[3].rotation.set(-0.3, -1.5, 0.4)
    
    controllers.forEach(controller => scene.add(controller))
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
    scene.add(ambientLight)
    
    const pointLight1 = new THREE.PointLight(0x00ffff, 2, 50)
    pointLight1.position.set(-10, 10, 10)
    scene.add(pointLight1)
    
    const pointLight2 = new THREE.PointLight(0xff00ff, 2, 50)
    pointLight2.position.set(10, -10, 10)
    scene.add(pointLight2)
    
    const pointLight3 = new THREE.PointLight(0x9d00ff, 1.5, 50)
    pointLight3.position.set(0, 0, 20)
    scene.add(pointLight3)
    
    // Add stars in background
    const starGeometry = new THREE.BufferGeometry()
    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.1,
      transparent: true,
      opacity: 0.8
    })
    
    const starVertices = []
    for (let i = 0; i < 1000; i++) {
      const x = (Math.random() - 0.5) * 100
      const y = (Math.random() - 0.5) * 100
      const z = (Math.random() - 0.5) * 100
      starVertices.push(x, y, z)
    }
    
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3))
    const stars = new THREE.Points(starGeometry, starMaterial)
    scene.add(stars)
    
    // Mouse interaction
    let mouseX = 0
    let mouseY = 0
    
    const handleMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1
    }
    
    window.addEventListener('mousemove', handleMouseMove)
    
    // Animation
    const animate = () => {
      requestAnimationFrame(animate)
      
      // Rotate controllers slowly in different directions
      controllers[0].rotation.x += 0.002
      controllers[0].rotation.y += 0.003
      controllers[0].rotation.z += 0.001
      controllers[0].position.y += Math.sin(Date.now() * 0.0005) * 0.01
      
      controllers[1].rotation.x -= 0.001
      controllers[1].rotation.y += 0.002
      controllers[1].rotation.z -= 0.0015
      controllers[1].position.y += Math.cos(Date.now() * 0.0007) * 0.01
      
      controllers[2].rotation.x += 0.0015
      controllers[2].rotation.y -= 0.0025
      controllers[2].rotation.z += 0.002
      controllers[2].position.y += Math.sin(Date.now() * 0.0006) * 0.01
      
      controllers[3].rotation.x += 0.0018
      controllers[3].rotation.y += 0.0015
      controllers[3].rotation.z -= 0.001
      controllers[3].position.y += Math.cos(Date.now() * 0.0008) * 0.01
      
      // Rotate stars slowly
      stars.rotation.y += 0.0002
      
      // Camera follows mouse slightly
      camera.position.x += (mouseX * 2 - camera.position.x) * 0.02
      camera.position.y += (mouseY * 2 - camera.position.y) * 0.02
      camera.lookAt(0, 0, 0)
      
      // Animate lights
      pointLight1.position.x = Math.sin(Date.now() * 0.001) * 15
      pointLight2.position.x = Math.cos(Date.now() * 0.001) * 15
      
      renderer.render(scene, camera)
    }
    
    animate()
    
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    
    window.addEventListener('resize', handleResize)
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', handleResize)
      containerRef.current?.removeChild(renderer.domElement)
      renderer.dispose()
    }
  }, [])
  
  return <div ref={containerRef} className="absolute inset-0 w-full h-full opacity-50" />
}
