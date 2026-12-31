import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const TAU = Math.PI * 2

function random3D(count, radius = 1) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const u = Math.random()
    const v = Math.random()
    const theta = TAU * u
    const phi = Math.acos(2 * v - 1)
    const r = radius * Math.cbrt(Math.random())
    out[i3] = r * Math.sin(phi) * Math.cos(theta)
    out[i3 + 1] = r * Math.cos(phi)
    out[i3 + 2] = r * Math.sin(phi) * Math.sin(theta)
  }
  return out
}

function portraitTarget(count, spread = 1) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const y = Math.random() * 4.25 - 2.05
    let width
    if (y > 0.05) {
      const head = Math.max(0, 1 - ((y - 1.05) / 1.12) ** 2)
      width = 0.76 * Math.sqrt(head) + 0.04
    } else if (y > -0.65) {
      width = 0.34 + (0.05 - y) * 0.08
    } else {
      width = 0.54 + Math.min(1.62, (-y - 0.65) * 0.9)
    }
    const x = (Math.random() * 2 - 1) * width
    const depth = (0.16 + width * 0.42) * (Math.random() * 2 - 1)
    out[i3] = x * spread
    out[i3 + 1] = y * spread
    out[i3 + 2] = depth * spread
  }
  return out
}

function imageTarget(count) {
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => {
      const size = 180
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const context = canvas.getContext('2d', { willReadFrequently: true })
      const ratio = Math.min(size / image.width, size / image.height)
      const width = image.width * ratio
      const height = image.height * ratio
      context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height)
      const pixels = context.getImageData(0, 0, size, size).data
      const samples = []
      for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < size; x += 1) {
          const index = (y * size + x) * 4
          const red = pixels[index]
          const green = pixels[index + 1]
          const blue = pixels[index + 2]
          const tealBackground = red < 45 && green > 45 && blue > 50 && green - red > 25
          if (pixels[index + 3] > 26 && !tealBackground) samples.push([x, y, red, green, blue])
        }
      }
      if (!samples.length) { resolve(portraitTarget(count)); return }
      const out = new Float32Array(count * 3)
      for (let i = 0; i < count; i += 1) {
        const sample = samples[Math.floor(Math.random() * samples.length)]
        const i3 = i * 3
        out[i3] = (sample[0] / size - 0.5) * 7.4 + (Math.random() - 0.5) * 0.025
        out[i3 + 1] = (0.5 - sample[1] / size) * 6.35 + (Math.random() - 0.5) * 0.025
        const luminance = (sample[2] * 0.2126 + sample[3] * 0.7152 + sample[4] * 0.0722) / 255
        out[i3 + 2] = (luminance - 0.5) * 0.8 + (Math.random() - 0.5) * 0.16
      }
      resolve(out)
    }
    image.onerror = () => resolve(portraitTarget(count))
    image.src = '/portrait-cutout.png'
  })
}

function frameTarget(count) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    const edge = i % 4
    const perEdge = Math.ceil(count / 4)
    const along = (Math.floor(i / 4) / perEdge - 0.5) * 7.2
    const jitter = (Math.random() - 0.5) * 0.045
    const i3 = i * 3
    if (edge === 0) { out[i3] = along; out[i3 + 1] = 1.72 + jitter }
    else if (edge === 1) { out[i3] = along; out[i3 + 1] = -1.72 + jitter }
    else if (edge === 2) { out[i3] = 3.6 + jitter; out[i3 + 1] = along * 0.48 }
    else { out[i3] = -3.6 + jitter; out[i3 + 1] = along * 0.48 }
    out[i3 + 2] = 0
  }
  return out
}

function starfieldTarget(count) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const angle = Math.random() * TAU
    const radius = Math.pow(Math.random(), 0.42)
    out[i3] = Math.cos(angle) * radius * 6.8 + (Math.random() - 0.5) * 1.2
    out[i3 + 1] = Math.sin(angle) * radius * 4.4 + (Math.random() - 0.5) * 0.8
    out[i3 + 2] = (Math.random() - 0.5) * 4.5
  }
  return out
}

function diagonalRibbonTarget(count) {
  const out = new Float32Array(count * 3)
  const bandCount = 5
  const perBand = count / bandCount
  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const band = i % bandCount
    const t = Math.floor(i / bandCount) / perBand
    const x = (t - 0.5) * 10.8
    const wave = Math.sin(t * TAU * 1.25 + band * 0.85) * 0.48 + Math.sin(t * TAU * 3.2 + band) * 0.16
    out[i3] = x + (Math.random() - 0.5) * 0.12
    out[i3 + 1] = (band - 2) * 0.90 + (t - 0.5) * 2.35 + wave + (Math.random() - 0.5) * 0.38
    out[i3 + 2] = Math.cos(t * TAU * 1.05 + band * 1.2) * 0.72 + (Math.random() - 0.5) * 0.24
  }
  return out
}

function makeTargets(count) {
  const portrait = portraitTarget(count, 1)
  const cloud = random3D(count, 2.22)
  const starfield = starfieldTarget(count)
  const ribbon = new Float32Array(count * 3)
  const diagonalRibbon = diagonalRibbonTarget(count)
  const frame = frameTarget(count)
  const bandCount = 3
  const perBand = count / bandCount
  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const band = i % bandCount
    const t = Math.floor(i / bandCount) / perBand
    const x = (t - 0.5) * 9.4
    ribbon[i3] = x
    ribbon[i3 + 1] = (band - 1) * 1.22 + Math.sin(x * 1.2 + band * 1.4) * 0.28 + (Math.random() - 0.5) * 0.16
    ribbon[i3 + 2] = Math.cos(x * 0.9 + band) * 0.85 + Math.sin(t * TAU * 17) * 0.45
  }
  return [portrait, starfield, cloud, ribbon, diagonalRibbon, cloud.slice(), frame]
}

const vertexShader = `
  uniform float uTime;
  uniform float uMorph;
  uniform float uPointSize;
  uniform float uFrameLock;
  uniform vec2 uPointer;
  attribute vec3 aStart;
  attribute vec3 aEnd;
  attribute float aSeed;
  varying float vDepth;
  varying float vSeed;
  void main() {
    vec3 p = mix(aStart, aEnd, smoothstep(0.0, 1.0, uMorph));
    float drift = sin(uTime * 0.35 + aSeed * 18.0) * 0.012;
    p += vec3(cos(aSeed * 20.0 + uTime) * drift, sin(aSeed * 17.0 + uTime * 0.8) * drift, cos(aSeed * 13.0 - uTime) * drift);
    p.y += uPointer.y * 0.18;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPointSize * (1.0 + 1.8 / max(1.0, -mv.z));
    vDepth = clamp(1.0 - (-mv.z / 8.0), 0.0, 1.0);
    vSeed = aSeed;
  }
`

const fragmentShader = `
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uOpacity;
  varying float vDepth;
  varying float vSeed;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float soft = smoothstep(0.5, 0.08, d);
    if (soft < 0.02) discard;
    float sparkle = 0.86 + 0.14 * sin(vSeed * 90.0);
    vec3 color = mix(uColor, uAccent, smoothstep(0.55, 1.0, vSeed));
    gl_FragColor = vec4(color, soft * (0.30 + vDepth * 0.60) * sparkle * uOpacity);
  }
`

export function ParticleField({ progressRef }) {
  const mountRef = useRef(null)
  const pointerRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const count = window.innerWidth < 700 ? 11000 : 24000
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' })
    } catch {
      mount.classList.add('particle-fallback')
      return undefined
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.setClearColor(0x000000, 0)
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 100)
    camera.position.z = 7.4

    const geometry = new THREE.BufferGeometry()
    const targets = makeTargets(count)
    const start = targets[0].slice()
    const end = targets[1].slice()
    const seeds = new Float32Array(count)
    for (let i = 0; i < count; i += 1) seeds[i] = Math.random()
    geometry.setAttribute('position', new THREE.BufferAttribute(start, 3))
    geometry.setAttribute('aStart', new THREE.BufferAttribute(start, 3))
    geometry.setAttribute('aEnd', new THREE.BufferAttribute(end, 3))
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    let disposed = false
    imageTarget(count).then((portrait) => {
      if (disposed) return
      targets[0] = portrait
      geometry.attributes.aStart.array.set(portrait)
      geometry.attributes.aEnd.array.set(portrait)
      geometry.attributes.aStart.needsUpdate = true
      geometry.attributes.aEnd.needsUpdate = true
    })

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 0 },
        uFrameLock: { value: 0 },
        uPointSize: { value: window.innerWidth < 700 ? 1.7 : 1.75 },
        uPointer: { value: new THREE.Vector2() },
        uColor: { value: new THREE.Color('#f3f5ee') },
        uAccent: { value: new THREE.Color('#f3f5ee') },
        uOpacity: { value: 1 },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const points = new THREE.Points(geometry, material)
    scene.add(points)

    const setTarget = (fromIndex, toIndex, morph) => {
      geometry.attributes.aStart.array.set(targets[fromIndex])
      geometry.attributes.aEnd.array.set(targets[toIndex])
      geometry.attributes.aStart.needsUpdate = true
      geometry.attributes.aEnd.needsUpdate = true
      material.uniforms.uMorph.value = morph
    }
    const resize = () => {
      const width = mount.clientWidth
      const height = mount.clientHeight
      renderer.setSize(width, height)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      material.uniforms.uPointSize.value = width < 700 ? 1.7 : 1.75
    }
    const onMove = (event) => {
      pointerRef.current.x = (event.clientX / window.innerWidth - 0.5) * 2
      pointerRef.current.y = (event.clientY / window.innerHeight - 0.5) * -2
    }
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    const observer = new ResizeObserver(resize)
    observer.observe(mount)
    let frame = 0
    const clock = new THREE.Clock()
    const render = () => {
      const elapsed = clock.getElapsedTime()
      const progress = reduced ? 0 : Math.max(0, Math.min(0.999, progressRef.current || 0))
      let segment
      if (progress < 0.085) segment = 0
      else if (progress < 0.12) segment = ((progress - 0.085) / 0.035) * 2
      else if (progress < 0.17) segment = 2
      else if (progress < 0.20) segment = 2 + ((progress - 0.17) / 0.03)
      else if (progress < 0.27) segment = 3
      else if (progress < 0.30) segment = 3 + ((progress - 0.27) / 0.03)
      else if (progress < 0.80) segment = 4
      else if (progress < 0.86) segment = 4 + ((progress - 0.80) / 0.06)
      else if (progress < 0.94) segment = 5
      else if (progress < 0.96) segment = 5
      else segment = 5 + ((progress - 0.96) / 0.04)
      segment = Math.min(6.999, segment)
      const from = Math.floor(segment)
      const to = Math.min(6, from + 1)
      setTarget(from, to, segment - from)
      material.uniforms.uTime.value = elapsed
      const projectFade = progress >= 0.45 && progress <= 0.76 ? 0.50 : 1
      material.uniforms.uOpacity.value += (projectFade - material.uniforms.uOpacity.value) * 0.08
      const basePointSize = window.innerWidth < 700 ? 1.7 : 1.75
      const framePointSize = progress > 0.95 ? (window.innerWidth < 700 ? 2.1 : 2.35) : basePointSize
      material.uniforms.uPointSize.value += (framePointSize - material.uniforms.uPointSize.value) * 0.12
      material.uniforms.uPointer.value.lerp(new THREE.Vector2(pointerRef.current.x, pointerRef.current.y), 0.08)
      const endPhase = Math.max(0, Math.min(1, (progress - 0.93) / 0.07))
      material.uniforms.uFrameLock.value = progress > 0.86 ? 1 : endPhase
      points.rotation.set(0, 0, 0)
      renderer.render(scene, camera)
      frame = requestAnimationFrame(render)
    }
    render()

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [progressRef])

  return <div className="particle-field" ref={mountRef} aria-hidden="true" />
}
