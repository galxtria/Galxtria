import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * Lightweight 60fps Three.js stage displaying the Sculta-modeled rangefinder
 * optical lens assembly inside Capabilities Card 03.
 */
export function CapabilityOpticCanvas() {
  const hostRef = useRef(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined

    const rect = host.getBoundingClientRect()
    if (!rect.width || !rect.height) return undefined

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
    } catch {
      return undefined
    }

    let disposed = false
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(rect.width, rect.height, false)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envRT = pmrem.fromScene(roomEnv, 0.04)
    scene.environment = envRT.texture
    scene.environmentIntensity = 0.92
    roomEnv.dispose()
    pmrem.dispose()

    const camera = new THREE.PerspectiveCamera(32, rect.width / rect.height, 0.1, 20)
    camera.position.set(1.45, 0.88, 1.95)
    camera.lookAt(0, 0.02, 0)

    const ambient = new THREE.AmbientLight(0xffffff, 0.65)
    scene.add(ambient)
    const key = new THREE.DirectionalLight(0xffffff, 2.2)
    key.position.set(2.4, 3.6, 2.8)
    scene.add(key)
    const rim = new THREE.DirectionalLight(0xd4dce8, 1.4)
    rim.position.set(-2.8, 0.8, -2.2)
    scene.add(rim)

    const pivot = new THREE.Group()
    pivot.rotation.set(0.32, -0.45, -0.14)
    scene.add(pivot)

    let loadedRoot = null
    const loader = new GLTFLoader()
    loader.load('/models/capabilities-optic.glb', (gltf) => {
      if (disposed) return
      loadedRoot = gltf.scene
      loadedRoot.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          obj.material.envMapIntensity = 1.25
        }
      })
      const box = new THREE.Box3().setFromObject(loadedRoot)
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      const maxDim = Math.max(size.x, size.y, size.z, 0.01)
      loadedRoot.position.sub(center)
      const normScale = 1.16 / maxDim
      loadedRoot.scale.setScalar(normScale)
      pivot.add(loadedRoot)
    })

    let pointerX = 0
    let pointerY = 0
    const onPointerMove = (e) => {
      const vw = Math.max(window.innerWidth, 1)
      const vh = Math.max(window.innerHeight, 1)
      pointerX = Math.max(-1, Math.min(1, (e.clientX / vw) * 2 - 1))
      pointerY = Math.max(-1, Math.min(1, -((e.clientY / vh) * 2 - 1)))
    }

    const onResize = () => {
      const r = host.getBoundingClientRect()
      if (!r.width || !r.height) return
      camera.aspect = r.width / r.height
      camera.updateProjectionMatrix()
      renderer.setSize(r.width, r.height, false)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('resize', onResize)

    let inView = true
    let raf = 0
    let prevMs = performance.now()
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    const animate = (now) => {
      if (disposed || !inView) {
        raf = 0
        return
      }
      raf = requestAnimationFrame(animate)

      const dt = Math.min(Math.max((now - prevMs) / 1000, 0.008), 0.1)
      prevMs = now
      const t = now * 0.001
      const blend = 1 - Math.exp(-6 * dt)

      const targetX = (reduced ? 0.34 : 0.34 - pointerY * 0.14)
      const targetY = (reduced ? -0.45 : t * 0.38 + pointerX * 0.28)
      pivot.rotation.x += (targetX - pivot.rotation.x) * blend
      pivot.rotation.y += (targetY - pivot.rotation.y) * blend

      renderer.render(scene, camera)
    }

    const startLoop = () => {
      if (!raf && !disposed && inView) {
        prevMs = performance.now()
        raf = requestAnimationFrame(animate)
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting)
        if (inView) startLoop()
      },
      { rootMargin: '160px 0px' }
    )
    observer.observe(host)
    startLoop()

    return () => {
      disposed = true
      observer.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      if (loadedRoot) {
        loadedRoot.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose()
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
            else obj.material.dispose()
          }
        })
      }
      envRT.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={hostRef} className="g-cap-optic-stage" aria-hidden="true" />
}
