import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import baliShape from './bali-shape.json'

const TAU = Math.PI * 2
const ease = (value) => value * value * (3 - 2 * value)

function parseReferencePoints(buffer) {
  const view = new DataView(buffer)
  const magic = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3))
  if (magic !== 'PPT1') throw new Error(`Unsupported particle format ${magic}`)
  const sourceCount = view.getUint32(4, true)
  const scale = view.getFloat32(8, true)
  const positions = new Float32Array(sourceCount * 3)
  const luma = new Float32Array(sourceCount)
  for (let i = 0; i < sourceCount; i += 1) {
    const offset = 12 + i * 8
    positions[i * 3] = view.getInt16(offset, true) * scale
    positions[i * 3 + 1] = view.getInt16(offset + 2, true) * scale
    positions[i * 3 + 2] = view.getInt16(offset + 4, true) * scale
    luma[i] = view.getUint8(offset + 6) / 255
  }
  return { positions, luma }
}

async function loadReferencePoints(path, count) {
  const response = await fetch(path)
  if (!response.ok) throw new Error(`Particle asset failed ${path}`)
  const { positions, luma } = parseReferencePoints(await response.arrayBuffer())
  if (positions.length / 3 === count) return { positions, luma }
  const sourceCount = positions.length / 3
  const fitted = new Float32Array(count * 3)
  const fittedLuma = new Float32Array(count)
  for (let i = 0; i < count; i += 1) {
    const sourceIndex = Math.min(sourceCount - 1, Math.floor((i / count) * sourceCount))
    fitted[i * 3] = positions[sourceIndex * 3]
    fitted[i * 3 + 1] = positions[sourceIndex * 3 + 1]
    fitted[i * 3 + 2] = positions[sourceIndex * 3 + 2]
    fittedLuma[i] = luma[sourceIndex]
  }
  return { positions: fitted, luma: fittedLuma }
}

function orbitalCloud(count) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const theta = Math.random() * TAU
    const radius = Math.cbrt(Math.random()) * 0.93
    const latitude = (Math.random() - 0.5) * 1.1
    const x = Math.cos(theta) * radius * (1.0 + latitude * 0.08)
    const y = Math.sin(theta) * radius * 0.92
    const z = (Math.random() - 0.5) * radius * 0.78
    out[i3] = x * 1.12 + (Math.random() - 0.5) * 0.07
    out[i3 + 1] = y * 1.45 + (Math.random() - 0.5) * 0.07
    out[i3 + 2] = z * 1.18 + (Math.random() - 0.5) * 0.08
  }
  return out
}

function portraitFallback(count) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const y = Math.random() * 1.82 - 0.88
    const head = y > 0.05 ? 0.34 * Math.sqrt(Math.max(0, 1 - ((y - 0.42) / 0.48) ** 2)) + 0.04 : y > -0.30 ? 0.16 : 0.24 + Math.min(0.70, (-y - 0.30) * 0.4)
    out[i3] = (Math.random() * 2 - 1) * head
    out[i3 + 1] = y
    out[i3 + 2] = (Math.random() * 2 - 1) * 0.12
  }
  return out
}

function globeTarget(count) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const t = (i + 0.5) / count
    const y = 1.0 - 2.0 * t
    const radius = Math.sqrt(Math.max(0, 1.0 - y * y))
    const theta = i * 2.399963229728653
    const shell = 0.62 + (Math.random() - 0.5) * 0.045
    out[i3] = Math.cos(theta) * radius * shell
    out[i3 + 1] = y * shell
    out[i3 + 2] = Math.sin(theta) * radius * shell
  }
  return out
}

function baliTarget(count) {
  const out = new Float32Array(count * 3)
  const island = baliShape
  const inside = (polygon, x, y) => {
    let hit = false
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
      const [xi, yi] = polygon[i]
      const [xj, yj] = polygon[j]
      const crosses = (yi > y) !== (yj > y)
      if (crosses && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
    }
    return hit
  }
  for (let i = 0; i < count; i += 1) {
    let x = 0
    let y = 0
    let accepted = false
    const islandPoint = i % 11 === 0
    if (islandPoint) {
      const centerX = i % 22 === 0 ? 0.78 : 0.61
      const centerY = -0.34 + (Math.random() - 0.5) * 0.02
      x = centerX + (Math.random() - 0.5) * (i % 22 === 0 ? 0.18 : 0.12)
      y = centerY + (Math.random() - 0.5) * (i % 22 === 0 ? 0.10 : 0.07)
    } else {
      while (!accepted) {
        x = Math.random() * 2.0 - 1.0
        y = Math.random() * 0.62 - 0.31
        accepted = inside(island, x, y)
      }
    }
    const i3 = i * 3
    out[i3] = x + (Math.random() - 0.5) * 0.035
    out[i3 + 1] = y + (Math.random() - 0.5) * 0.035
    out[i3 + 2] = (Math.random() - 0.5) * 0.12
  }
  return out
}

function lateArch(count) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const t = i / Math.max(count - 1, 1)
    const x = (t - 0.5) * 6.9
    const phase = t * 7.0
    const strand = i % 2
    const angle = phase + (strand ? Math.PI : 0)
    const isRung = i % 6 === 0
    const rungMix = ((i * 17) % 1000) / 1000
    const y0 = Math.sin(phase) * 0.92
    const z0 = Math.cos(phase) * 0.92
    const y1 = -y0
    const z1 = -z0
    const y = isRung ? y0 + (y1 - y0) * rungMix : Math.sin(angle) * 0.92
    const z = isRung ? z0 + (z1 - z0) * rungMix : Math.cos(angle) * 0.92
    out[i3] = x + (Math.random() - 0.5) * 0.08
    out[i3 + 1] = y + (Math.random() - 0.5) * 0.08
    out[i3 + 2] = z + (Math.random() - 0.5) * 0.08
  }
  return out
}

function frameTarget(count) {
  const out = new Float32Array(count * 3)
  const perEdge = Math.ceil(count / 4)
  for (let i = 0; i < count; i += 1) {
    const edge = i % 4
    const along = (Math.floor(i / 4) / perEdge - 0.5) * 2.6
    const jitter = (Math.random() - 0.5) * 0.06
    const i3 = i * 3
    if (edge === 0) { out[i3] = along; out[i3 + 1] = 0.45 + jitter }
    else if (edge === 1) { out[i3] = along; out[i3 + 1] = -0.45 + jitter }
    else if (edge === 2) { out[i3] = 1.30 + jitter; out[i3 + 1] = along * 0.35 }
    else { out[i3] = -1.30 + jitter; out[i3 + 1] = along * 0.35 }
  }
  return out
}

const vertexShader = `
  uniform float uTime;
  uniform float uMorph;
  uniform float uPointSize;
  uniform float uPointerX;
  uniform float uPointerY;
  uniform float uHeroLook;
  uniform float uScroll;
  uniform float uWaveActive;
  attribute vec3 aStart;
  attribute vec3 aEnd;
  attribute float aSeed;
  attribute float aLuma;
  varying float vDepth;
  varying float vSeed;
  varying float vLuma;
  void main() {
    vec3 p = mix(aStart, aEnd, smoothstep(0.0, 1.0, uMorph));
    float waveAngle = uWaveActive * (uTime * 0.24);
    float waveCos = cos(waveAngle);
    float waveSin = sin(waveAngle);
    p = vec3(p.x, p.y * waveCos - p.z * waveSin, p.y * waveSin + p.z * waveCos);
    float heroStill = 1.0 - uHeroLook;
    float drift = sin(uTime * 0.35 + aSeed * 18.0) * 0.028 * heroStill;
    p += vec3(cos(aSeed * 20.0 + uTime) * drift, sin(aSeed * 17.0 + uTime * 0.8) * drift, cos(aSeed * 13.0 - uTime) * drift);
    float scrollDrift = sin(aSeed * 54.0 + uTime * 2.2) * uScroll * 0.16 * heroStill;
    p += vec3(cos(aSeed * 31.0 + uTime) * scrollDrift, sin(aSeed * 27.0 + uTime * 1.3) * scrollDrift, cos(aSeed * 22.0 - uTime) * scrollDrift);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPointSize * (1.0 + 1.8 / max(1.0, -mv.z));
    vDepth = clamp(1.0 - (-mv.z / 8.0), 0.0, 1.0);
    vSeed = aSeed;
    vLuma = aLuma;
  }
`

const fragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vDepth;
  varying float vSeed;
  varying float vLuma;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float soft = smoothstep(0.5, 0.08, d);
    if (soft < 0.02) discard;
    float sparkle = 0.86 + 0.14 * sin(vSeed * 90.0);
    gl_FragColor = vec4(uColor, soft * (0.24 + vDepth * 0.54) * (0.58 + vLuma * 0.72) * sparkle * uOpacity);
  }
`

export function ParticleFieldCore({ progressRef }) {
  const mountRef = useRef(null)
  const pointerX = useRef(0)
  const pointerY = useRef(0)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return undefined
    const count = window.innerWidth < 700 ? 11000 : 44000
    let renderer
    try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' }) } catch (error) { console.error('ParticleFieldCore renderer failed', error); return undefined }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.setClearColor(0x000000, 0)
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 100)
    camera.position.z = 3
    const geometry = new THREE.BufferGeometry()
    const targets = [portraitFallback(count), globeTarget(count), baliTarget(count), lateArch(count), orbitalCloud(count), frameTarget(count), frameTarget(count)]
    const seed = new Float32Array(count)
    const luma = new Float32Array(count)
    for (let i = 0; i < count; i += 1) seed[i] = Math.random()
    for (let i = 0; i < count; i += 1) luma[i] = 0.72 + Math.random() * 0.28
    geometry.setAttribute('position', new THREE.BufferAttribute(targets[0].slice(), 3))
    geometry.setAttribute('aStart', new THREE.BufferAttribute(targets[0].slice(), 3))
    geometry.setAttribute('aEnd', new THREE.BufferAttribute(targets[0].slice(), 3))
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    geometry.setAttribute('aLuma', new THREE.BufferAttribute(luma, 1))

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 0 },
        uPointSize: { value: window.innerWidth < 700 ? 1.7 : 1.75 },
        uPointerX: { value: 0 },
        uScroll: { value: 0 },
        uPointerY: { value: 0 },
        uHeroLook: { value: 1 },
        uOpacity: { value: 1 },
        uWaveActive: { value: 0 },
        uColor: { value: new THREE.Color('#f3f5ee') },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const points = new THREE.Points(geometry, material)
    scene.add(points)
    Promise.all([
      loadReferencePoints('/galxtria-portrait.bin', count),
      loadReferencePoints('/galxtria-bali.bin', count),
    ]).then(([portrait, bali]) => {
      targets[0] = portrait.positions
      targets[2] = bali.positions
      geometry.attributes.aStart.array.set(targets[0])
      geometry.attributes.aEnd.array.set(targets[0])
      geometry.attributes.aLuma.array.set(portrait.luma)
      geometry.attributes.aStart.needsUpdate = true
      geometry.attributes.aEnd.needsUpdate = true
      geometry.attributes.aLuma.needsUpdate = true
      lastFrom = -1
      lastTo = -1
    }).catch((error) => console.warn('Reference particle assets unavailable', error))

    let lastFrom = -1
    let lastTo = -1
    const setTargetPair = (from, to) => {
      if (from === lastFrom && to === lastTo) return
      geometry.attributes.aStart.array.set(targets[from])
      geometry.attributes.aEnd.array.set(targets[to])
      geometry.attributes.aStart.needsUpdate = true
      geometry.attributes.aEnd.needsUpdate = true
      lastFrom = from
      lastTo = to
    }
    const resize = () => {
      renderer.setSize(mount.clientWidth, mount.clientHeight)
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
    }
    const move = (event) => {
      pointerX.current = (event.clientX / window.innerWidth - 0.5) * 2
      pointerY.current = (event.clientY / window.innerHeight - 0.5) * -2
    }
    const observer = new ResizeObserver(resize)
    observer.observe(mount)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move, { passive: true })
    const startTime = performance.now()
    let frame = 0
    let disposed = false
    let previousProgress = 0
    const render = () => {
      if (disposed) return
      const progress = Math.max(0, Math.min(0.9999, progressRef.current || 0))
      let segment
      if (progress < 0.083) segment = 0
      else if (progress < 0.166) segment = ((progress - 0.083) / 0.083)
      else if (progress < 0.249) segment = 1 + ((progress - 0.166) / 0.083)
      else if (progress < 0.35) segment = 2 + ((progress - 0.249) / 0.101)
      else if (progress < 0.82) segment = 3
      else if (progress < 0.90) segment = 3 + ((progress - 0.82) / 0.08)
      else if (progress < 0.96) segment = 4
      else if (progress < 0.98) segment = 4 + ((progress - 0.96) / 0.02)
      else segment = 5 + ((progress - 0.98) / 0.015)
      segment = Math.min(6.999, segment)
      const from = Math.floor(segment)
      const to = Math.min(targets.length - 1, from + 1)
      setTargetPair(from, to)
      material.uniforms.uMorph.value = segment - from
      material.uniforms.uTime.value = (performance.now() - startTime) / 1000
      const sequenceFade = progress < 0.18 ? 0.52 + ease(Math.min(1, progress / 0.18)) * 0.48 : 1
      const postFade = progress >= 0.82 && progress < 0.96 ? 0.72 : 1
      const finaleFade = progress > 0.98 ? 0.78 : 1
      const fade = (progress >= 0.30 && progress <= 0.82 ? 0.42 : 1) * postFade * finaleFade * sequenceFade
      material.uniforms.uOpacity.value += (fade - material.uniforms.uOpacity.value) * 0.08
      const heroLook = Math.max(0, Math.min(1, 1 - progress / 0.14))
      material.uniforms.uPointerX.value += (pointerX.current - material.uniforms.uPointerX.value) * 0.11
      material.uniforms.uPointerY.value += (pointerY.current - material.uniforms.uPointerY.value) * 0.08
      material.uniforms.uHeroLook.value += (heroLook - material.uniforms.uHeroLook.value) * 0.12
      const scrollVelocity = Math.min(1, Math.abs(progress - previousProgress) * 90)
      previousProgress += (progress - previousProgress) * 0.45
      material.uniforms.uScroll.value += (scrollVelocity - material.uniforms.uScroll.value) * 0.2
      const waveActive = Math.min(1, Math.max(0, (progress - 0.28) / 0.07)) * (progress < 0.84 ? 1 : Math.max(0, 1 - (progress - 0.84) / 0.08))
      material.uniforms.uWaveActive.value += (waveActive - material.uniforms.uWaveActive.value) * 0.12
      const size = progress > 0.97 ? (window.innerWidth < 700 ? 1.55 : 1.7) : (window.innerWidth < 700 ? 1.7 : 1.75)
      material.uniforms.uPointSize.value += (size - material.uniforms.uPointSize.value) * 0.12
      const shiftIn = Math.min(1, Math.max(0, (progress - 0.060) / 0.026))
      const shiftOut = 1 - Math.min(1, Math.max(0, (progress - 0.092) / 0.026))
      const heroStage = shiftIn * shiftOut
      const dnaStage = Math.min(1, Math.max(0, (progress - 0.25) / 0.08)) * (progress < 0.84 ? 1 : Math.max(0, 1 - (progress - 0.84) / 0.08))
      const dnaProgress = Math.min(1, Math.max(0, (progress - 0.26) / 0.58))
      const dnaRoll = dnaStage * (Math.sin(dnaProgress * Math.PI * 2.0) * 0.08 + dnaProgress * 0.42)
      const dnaYaw = dnaStage * (Math.sin(dnaProgress * Math.PI * 1.2) * 0.08 + dnaProgress * 0.26)
      points.position.x += ((heroStage * 2.10) - points.position.x) * 0.18
      points.position.y += (0 - points.position.y) * 0.12
      points.rotation.x += ((heroLook * pointerY.current * 0.24 + dnaStage * Math.sin(dnaProgress * Math.PI * 2) * 0.12) - points.rotation.x) * 0.12
      points.rotation.y += ((heroLook * pointerX.current * 0.56 + dnaYaw) - points.rotation.y) * 0.14
      points.rotation.z += (dnaRoll - points.rotation.z) * 0.14
      renderer.render(scene, camera)
      frame = requestAnimationFrame(render)
    }
    render()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [progressRef])

  return <div className="reference-core-particles" ref={mountRef} aria-hidden="true" />
}
