import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const vertexShader = `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uFormation;
  uniform float uMorph;
  uniform float uMorph2;
  uniform float uMorph3;
  uniform float uMorph4;
  uniform float uMorph5;
  uniform float uHorizonMix;
  uniform float uHorizonWidth;
  uniform float uWaveWidth;
  uniform float uWaveAmp;
  uniform float uEclipseRadius;
  uniform float uWorkSlide;
  uniform float uTurbulence;
  uniform vec2 uPointer;
  uniform float uGlow;
  uniform float uGlowRadius;
  uniform float uAspect;
  uniform float uIsPortrait;
  uniform float uGlobeScale;
  uniform float uGlobeCentreY;
  uniform float uLocationScale;
  uniform float uLocationCentreY;

  attribute vec3 aOrigin;
  attribute vec3 aGlobe;
  attribute vec3 aLocation;
  attribute vec2 aGrid;
  attribute float aJitter;
  attribute float aDelay;
  attribute float aSize;
  attribute float aPhase;
  attribute float aLuma;

  varying float vAlpha;

  float m3Fade(float a, float b) {
    return clamp(max(a, b), 0.0, 1.0);
  }

  void main() {
    // Horizon aperture preloader: ~16% of particles align into a crisp luminous horizon line
    float hHash = fract(sin(dot(aOrigin.xy, vec2(12.9898, 78.233))) * 43758.5453);
    float hSelect = step(hHash, 0.16);
    float hActive = uHorizonMix * hSelect;

    float t = clamp((uFormation - mix(aDelay, abs(aGrid.x) * 0.2, hActive)) / max(1.0 - aDelay, 0.001), 0.0, 1.0);
    t = max(t, 0.45 * hActive);
    float ease = 1.0 - pow(1.0 - t, 3.0);
    float formEase = mix(ease * (1.0 - uHorizonMix), ease, hSelect);

    float swirl = (1.0 - formEase) * 1.15;
    float c = cos(swirl);
    float s = sin(swirl);
    vec3 origin = vec3(aOrigin.x * c - aOrigin.z * s, aOrigin.y, aOrigin.x * s + aOrigin.z * c);

    // Original Shape 3: 18 Sculptural Sweeping 3D Silk Wave Ribbons
    float turb = 1.0 + uTurbulence * 1.4;
    float gx = aGrid.x * uWaveWidth;
    float gz = aGrid.y * uWaveWidth * 0.28;
    float swell1 = sin(aGrid.x * 3.1 + aGrid.y * 1.9 - uTime * 0.45 - uWorkSlide * 2.2);
    float swell2 = cos(aGrid.x * 1.6 - aGrid.y * 2.1 + uTime * 0.30 + uWorkSlide * 1.5);
    float waveH = swell1 * 0.68 + swell2 * 0.32;
    vec2 wPtr = vec2(aGrid.x - uPointer.x * 0.85, aGrid.y - uPointer.y * 0.75);
    float wPtrDist = length(wPtr);
    float ptrRipple = sin(wPtrDist * 11.0 - uTime * 2.8) * exp(-wPtrDist * 2.5) * 0.28 * (1.0 - m3Fade(uMorph4, uMorph5));
    float gy = (waveH * turb + ptrRipple) * uWaveAmp;
    vec3 waveLattice = vec3(gx, gy + aJitter * 0.0015, gz);

    // Original Shape 4 & 5: Monochrome Eclipse Halo (concentric orbital rings)
    float ringAngle = aPhase + aGrid.x * 3.14159265 + uTime * 0.16;
    float isInner = step(0.45, fract(aJitter * 13.7));
    float haloR = uEclipseRadius * mix(1.0, 0.72, isInner) + aJitter * 0.065;
    float haloZ = sin(ringAngle * 2.0 + uTime * 0.3) * 0.09 + aJitter * 0.05;
    vec3 eclipseHalo = vec3(cos(ringAngle) * haloR, sin(ringAngle) * haloR, haloZ);

    vec3 globeScaled = vec3(aGlobe.x, aGlobe.y - uGlobeCentreY, aGlobe.z) * uGlobeScale + vec3(0.0, uGlobeCentreY, 0.0);
    vec3 locScaled = vec3(aLocation.x, aLocation.y - uLocationCentreY, aLocation.z) * uLocationScale + vec3(0.0, uLocationCentreY, 0.0);

    vec3 shape = mix(
      mix(
        mix(
          mix(
            mix(position, globeScaled, uMorph),
            locScaled,
            uMorph2
          ),
          waveLattice,
          uMorph3
        ),
        eclipseHalo,
        max(uMorph4, uMorph5)
      ),
      eclipseHalo,
      uMorph5
    );

    float hPulse = 0.5 + 0.5 * sin(uTime * 2.4 - abs(aGrid.x) * 4.5);
    vec3 horizonLine = vec3(aGrid.x * uHorizonWidth, aJitter * 0.008, 0.0);
    vec3 target = mix(shape, horizonLine, hActive);

    vec3 formed = mix(origin, target, formEase);
    formed.z += sin(uTime * 0.65 + aPhase) * 0.01 * formEase;

    float bgClamp = uHorizonMix * (1.0 - hSelect);
    formed.z = mix(formed.z, min(formed.z, -0.5), bgClamp);

    vec4 mvPosition = modelViewMatrix * vec4(formed, 1.0);
    vec4 clipPosition = projectionMatrix * mvPosition;
    gl_Position = clipPosition;

    vec2 ndc = clipPosition.xy / max(clipPosition.w, 0.001);
    vec2 toPointer = ndc - uPointer;
    toPointer.x *= uAspect;
    float glow = smoothstep(uGlowRadius, 0.0, length(toPointer)) * uGlow * formEase;
    float twinkle = 0.84 + 0.16 * sin(uTime * 1.3 + aPhase * 3.0);
    float m3Active = uMorph3 * (1.0 - m3Fade(uMorph4, uMorph5));
    float waveDepth = mix(0.42, 1.12, aGrid.y * 0.5 + 0.5);
    float crestBoost = mix(1.0, clamp(0.76 + waveH * 0.64, 0.44, 1.58) * waveDepth, m3Active);
    float baseLuma = mix(0.18 + 0.82 * aLuma, 0.78 + 0.22 * aLuma, m3Active);

    vAlpha = baseLuma * (1.0 + glow) * twinkle * crestBoost * smoothstep(0.0, 0.12, t);
    vAlpha *= mix(1.0, mix(0.45, 1.85, hPulse), hActive);
    float bgCull = step(hHash, 0.48);
    vAlpha *= mix(1.0, mix(1.0, bgCull, uIsPortrait) * 0.65, bgClamp);

    float sizeBoost = (1.0 + (1.0 - formEase) * 0.55) * mix(1.0, 0.86, m3Active);
    float hSize = mix(1.0, mix(0.85, 1.9, hPulse), hActive);
    gl_PointSize = min(
      uSize * aSize * sizeBoost * hSize * uPixelRatio / max(-mvPosition.z, 0.001),
      44.0 * uPixelRatio
    );
  }
`

const fragmentShader = `
  uniform vec3 uColor;
  uniform float uExposure;

  varying float vAlpha;

  float m3Fade(float a, float b) {
    return clamp(max(a, b), 0.0, 1.0);
  }

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float shade = smoothstep(0.5, 0.06, d);
    gl_FragColor = vec4(uColor, min(shade * vAlpha * uExposure, 1.0));
  }
`

function parseBin(buffer) {
  const view = new DataView(buffer)
  const magic = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3))
  if (magic !== 'PPT1') throw new Error(`Unsupported particle format: ${magic}`)
  const count = view.getUint32(4, true)
  const scale = view.getFloat32(8, true)
  const positions = new Float32Array(count * 3)
  const luma = new Float32Array(count)
  for (let i = 0; i < count; i += 1) {
    const off = 12 + i * 8
    positions[i * 3] = view.getInt16(off, true) * scale
    positions[i * 3 + 1] = view.getInt16(off + 2, true) * scale
    positions[i * 3 + 2] = view.getInt16(off + 4, true) * scale
    luma[i] = view.getUint8(off + 6) / 255
  }
  return { count, positions, luma }
}

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smoothstep01 = (v) => v * v * (3 - 2 * v)
const softClamp = (val, limit) => limit * Math.tanh(val / limit)

export function ParticleScene({
  mode = 'home',
  src = '/galxtria-portrait.bin',
  locationSrc = '/galxtria-bali.bin',
  cameraDistance = 3,
  fill = 0.9,
  widthFill = 0.92,
  bottomOffset = -0.08,
  horizontalOffset = -0.16,
  formationDuration = 2.6,
  headTurn = 0.16,
  maxTurn = 0.22,
  idleTurn = 0.11,
  followTime = 0.35,
  settleTime = 1.1,
  exposure = 0.5,
  glow = 1.85,
  glowRadius = 1.0,
  scrollScale = 0.18,
  scrollScaleDistance = 1.0,
  scrollRotate = 0.48,
  morphStart = 1.0,
  morphDistance = 0.65,
  globeRadius = 0.38,
  globeSpin = 0.055,
  morphStart2 = 2.3,
  morphDistance2 = 0.7,
  locationOffset = -0.03,
  morphStart3 = 3.4,
  morphDistance3 = 0.65,
  workSlideDistance = 2.2,
}) {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    let disposed = false
    let cleanup = null
    const controller = new AbortController()

    const loadBin = (url) =>
      fetch(url, { signal: controller.signal }).then((res) => {
        if (!res.ok) throw new Error(`${url}: ${res.status}`)
        return res.arrayBuffer()
      })

    Promise.all([loadBin(src), loadBin(locationSrc)])
      .then(([portraitBuf, locationBuf]) => {
        if (disposed) return
        const portrait = parseBin(portraitBuf)
        const locData = parseBin(locationBuf)
        const count = portrait.count
        const positions = portrait.positions
        const luma = portrait.luma
        const locationPositions = new Float32Array(count * 3)
        const locCount = locData.count
        for (let i = 0; i < count; i += 1) {
          const si = Math.min(locCount - 1, Math.floor((i / count) * locCount))
          locationPositions[i * 3] = locData.positions[si * 3]
          locationPositions[i * 3 + 1] = locData.positions[si * 3 + 1]
          locationPositions[i * 3 + 2] = locData.positions[si * 3 + 2]
        }

        let renderer
        try {
          renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
        } catch (err) {
          console.error('WebGL init failed:', err)
          return
        }

        const rect = container.getBoundingClientRect()
        if (!rect.width || !rect.height) {
          renderer.dispose()
          return
        }

        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        const isMobile = window.innerWidth < 768
        const pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)
        renderer.setPixelRatio(pixelRatio)
        renderer.setSize(rect.width, rect.height, false)
        container.appendChild(renderer.domElement)

        let maxY = -Infinity
        let minY = Infinity
        let minX = Infinity
        let maxX = -Infinity
        for (let i = 0; i < count; i += 1) {
          const x = positions[i * 3]
          const y = positions[i * 3 + 1]
          if (y > maxY) maxY = y
          if (y < minY) minY = y
          if (x < minX) minX = x
          if (x > maxX) maxX = x
        }
        const anchorMinY = Math.max(minY, -1.12)
        const anchorHeight = Math.max(maxY - anchorMinY, 0.001)
        const portraitWidth = Math.max(maxX - minX, 0.001)
        const portraitCenterY = (anchorMinY + maxY) * 0.5

        let locMinY = Infinity
        let locMaxY = -Infinity
        for (let i = 0; i < count; i += 1) {
          const y = locationPositions[i * 3 + 1]
          if (y < locMinY) locMinY = y
          if (y > locMaxY) locMaxY = y
        }
        const locationCenterY = (locMinY + locMaxY) * 0.5

        const originAttr = new Float32Array(count * 3)
        const globeAttr = new Float32Array(count * 3)
        const gridAttr = new Float32Array(count * 2)
        const jitterAttr = new Float32Array(count)
        const delayAttr = new Float32Array(count)
        const sizeAttr = new Float32Array(count)
        const phaseAttr = new Float32Array(count)

        const scaledGlobeRadius = globeRadius * anchorHeight
        const latBands = 10
        const lonBands = 12

        const order = new Uint32Array(count)
        for (let i = 0; i < count; i += 1) order[i] = i
        for (let i = count - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1))
          const tmp = order[i]
          order[i] = order[j]
          order[j] = tmp
        }

        for (let i = 0; i < count; i += 1) {
          const i3 = i * 3
          const u = Math.random()
          const v = Math.random()
          const theta = u * Math.PI * 2
          const phi = Math.acos(2 * v - 1)
          const r = 0.85 + Math.random() * 1.45
          originAttr[i3] = r * Math.sin(phi) * Math.cos(theta)
          originAttr[i3 + 1] = r * Math.cos(phi) + portraitCenterY
          originAttr[i3 + 2] = r * Math.sin(phi) * Math.sin(theta)

          // Architectural Meridian / Parallel Orbital Sphere (distinct from Fibonacci cloud)
          if (i % 2 === 0) {
            const band = (i / 2) % latBands
            const lat = -Math.PI * 0.44 + (band / (latBands - 1)) * Math.PI * 0.88
            const lon = Math.random() * Math.PI * 2
            const sr = scaledGlobeRadius * (0.985 + (Math.random() - 0.5) * 0.03)
            globeAttr[i3] = Math.cos(lat) * Math.cos(lon) * sr
            globeAttr[i3 + 1] = Math.sin(lat) * sr + portraitCenterY
            globeAttr[i3 + 2] = Math.cos(lat) * Math.sin(lon) * sr
          } else {
            const mer = ((i - 1) / 2) % lonBands
            const lon = (mer / lonBands) * Math.PI * 2
            const lat = (Math.random() - 0.5) * Math.PI
            const sr = scaledGlobeRadius * (0.985 + (Math.random() - 0.5) * 0.03)
            globeAttr[i3] = Math.cos(lat) * Math.cos(lon) * sr
            globeAttr[i3 + 1] = Math.sin(lat) * sr + portraitCenterY
            globeAttr[i3 + 2] = Math.cos(lat) * Math.sin(lon) * sr
          }

          // Shuffled 18 razor-crisp silk wave ribbon contours
          const oi = order[i]
          const ribbonCount = 18
          const perRibbon = Math.ceil(count / ribbonCount)
          const rowIdx = Math.min(ribbonCount - 1, Math.floor(oi / perRibbon))
          const along = ((oi % perRibbon) / Math.max(perRibbon - 1, 1)) * 2 - 1
          const ribbonZ = (rowIdx / (ribbonCount - 1)) * 2 - 1
          gridAttr[i * 2] = along + (Math.random() - 0.5) * 0.004
          gridAttr[i * 2 + 1] = ribbonZ + (Math.random() - 0.5) * 0.0015

          jitterAttr[i] = Math.random() * 2 - 1
          delayAttr[i] = Math.random() * 0.6
          sizeAttr[i] = 0.72 + Math.random() * 0.88
          phaseAttr[i] = Math.random() * Math.PI * 2
        }

        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
        geometry.setAttribute('aOrigin', new THREE.BufferAttribute(originAttr, 3))
        geometry.setAttribute('aGlobe', new THREE.BufferAttribute(globeAttr, 3))
        geometry.setAttribute('aLocation', new THREE.BufferAttribute(locationPositions, 3))
        geometry.setAttribute('aGrid', new THREE.BufferAttribute(gridAttr, 2))
        geometry.setAttribute('aJitter', new THREE.BufferAttribute(jitterAttr, 1))
        geometry.setAttribute('aDelay', new THREE.BufferAttribute(delayAttr, 1))
        geometry.setAttribute('aSize', new THREE.BufferAttribute(sizeAttr, 1))
        geometry.setAttribute('aPhase', new THREE.BufferAttribute(phaseAttr, 1))
        geometry.setAttribute('aLuma', new THREE.BufferAttribute(luma, 1))

        const material = new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uTime: { value: 0 },
            uSize: { value: 0 },
            uPixelRatio: { value: pixelRatio },
            uFormation: { value: reduced || mode !== 'home' ? 1 : 0 },
            uMorph: { value: 0 },
            uMorph2: { value: 0 },
            uMorph3: { value: 0 },
            uMorph4: { value: 0 },
            uMorph5: { value: 0 },
            uHorizonMix: { value: 0 },
            uHorizonWidth: { value: 1.2 },
            uWaveWidth: { value: 2.2 },
            uWaveAmp: { value: 0.28 },
            uEclipseRadius: { value: 0.75 },
            uWorkSlide: { value: 0 },
            uTurbulence: { value: 0 },
            uColor: { value: new THREE.Color('#f4f4f4') },
            uExposure: { value: mode === 'home' ? exposure : 0.16 },
            uPointer: { value: new THREE.Vector2(0, 0) },
            uGlow: { value: 0 },
            uGlowRadius: { value: glowRadius },
            uAspect: { value: rect.width / rect.height },
            uIsPortrait: { value: rect.width < rect.height ? 1 : 0 },
            uGlobeScale: { value: rect.width < rect.height ? 0.62 : 1.0 },
            uGlobeCentreY: { value: portraitCenterY },
            uLocationScale: { value: rect.width < rect.height ? 0.72 : 1.08 },
            uLocationCentreY: { value: locationCenterY },
          },
        })

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(45, rect.width / rect.height, 0.1, 100)
        camera.position.z = cameraDistance
        const points = new THREE.Points(geometry, material)
        const group = new THREE.Group()
        group.add(points)
        scene.add(group)

        let baseScale = 1
        let viewH = 2.48
        let viewW = 4.4
        const updateLayout = () => {
          const r = container.getBoundingClientRect()
          if (!r.width || !r.height) return
          const vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * cameraDistance
          const vw = vh * (r.width / r.height)
          const byHeight = (fill * vh) / anchorHeight
          const byWidth = (widthFill * vw) / portraitWidth
          const portraitMode = r.width < r.height
          baseScale = portraitMode ? byHeight : Math.min(byHeight, byWidth)
          viewH = vh
          viewW = vw
          material.uniforms.uHorizonWidth.value = (vw * 0.24) / baseScale
          material.uniforms.uWaveWidth.value = (vw * 0.56) / baseScale
          material.uniforms.uWaveAmp.value = (0.14 * vh) / baseScale
          material.uniforms.uEclipseRadius.value = ((portraitMode ? 0.44 : 0.34) * Math.min(vw, vh)) / baseScale
          material.uniforms.uSize.value = THREE.MathUtils.clamp((r.height / 900) * 5.2, 2.4, 6.8)
          material.uniforms.uAspect.value = r.width / r.height
          material.uniforms.uIsPortrait.value = portraitMode ? 1 : 0
          material.uniforms.uGlobeScale.value = portraitMode ? 0.62 : 1.0
          material.uniforms.uLocationScale.value = portraitMode ? 0.72 : 1.08
          camera.aspect = r.width / r.height
          camera.updateProjectionMatrix()
          renderer.setSize(r.width, r.height, false)
        }
        updateLayout()

        const pointerTarget = new THREE.Vector2(0, 0)
        const pointerSmooth = new THREE.Vector2(0, 0)
        let pointerWeight = 0
        let pointerGoal = 0
        const onPointerMove = (e) => {
          const r = container.getBoundingClientRect()
          const nx = (e.clientX - r.left) / r.width
          const ny = (e.clientY - r.top) / r.height
          if (nx < 0 || nx > 1 || ny < 0 || ny > 1) {
            pointerGoal = 0
            return
          }
          pointerTarget.set(2 * nx - 1, -(2 * ny - 1))
          pointerGoal = 1
        }
        const onPointerLeave = () => {
          pointerGoal = 0
        }
        if (!reduced) {
          window.addEventListener('pointermove', onPointerMove, { passive: true })
          window.addEventListener('pointerleave', onPointerLeave)
        }
        window.addEventListener('resize', updateLayout)

        let lastTime = performance.now()
        let lastScroll = mode === 'home' ? window.scrollY : window.innerHeight * (morphStart3 + morphDistance3)
        let turbSmooth = 0
        let globeAngle = 0
        let raf = 0
        let firstPainted = false
        const lookAtVec = new THREE.Vector3(0, 0, 0)

        const animate = (now) => {
          if (disposed) return
          raf = requestAnimationFrame(animate)
          const rawDt = Math.max((now - lastTime) / 1000, 0.001)
          const dt = Math.min(rawDt, 0.1)
          lastTime = now

          const sy = mode === 'home' ? window.scrollY : window.innerHeight * (morphStart3 + morphDistance3)
          const scrollDelta = Math.abs(sy - lastScroll)
          lastScroll = sy
          const isProgrammaticJump = scrollDelta > window.innerHeight * 0.9
          const scrollVel = isProgrammaticJump ? 0 : scrollDelta / Math.max(dt, 0.001)
          const velNorm = THREE.MathUtils.clamp(scrollVel / 2400, 0, 1)
          turbSmooth += (velNorm - turbSmooth) * (1 - Math.exp(-dt / 0.15))
          material.uniforms.uTurbulence.value = turbSmooth

          const tSec = (material.uniforms.uTime.value += dt)
          const followFactor = 1 - Math.exp(-dt / Math.max(followTime, 0.001))
          const settleFactor = 1 - Math.exp(-dt / Math.max(settleTime, 0.001))
          pointerSmooth.lerp(pointerTarget, followFactor)
          pointerSmooth.x = THREE.MathUtils.clamp(pointerSmooth.x, -1, 1)
          pointerSmooth.y = THREE.MathUtils.clamp(pointerSmooth.y, -1, 1)
          pointerWeight += (pointerGoal - pointerWeight) * (reduced ? 1 : pointerGoal > pointerWeight ? followFactor : settleFactor)

          if (mode !== 'home') {
            material.uniforms.uFormation.value = 0.2
            material.uniforms.uMorph.value = 0
            material.uniforms.uMorph2.value = 0
            material.uniforms.uMorph3.value = 0
            material.uniforms.uMorph4.value = 0
            material.uniforms.uMorph5.value = 0
            group.position.set(0, -portraitCenterY * baseScale, 0)
            group.scale.setScalar(baseScale)
            group.rotation.set(0, tSec * 0.025, 0)
            renderer.render(scene, camera)
            if (!firstPainted) {
              firstPainted = true
              container.style.opacity = '1'
            }
            return
          }

          const totalScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
          document.documentElement.style.setProperty('--scroll-progress', clamp01(sy / totalScroll).toFixed(4))

          const vh = Math.max(window.innerHeight, 1)
          const svh = sy / vh
          const form = material.uniforms.uFormation.value
          const idleY = Math.sin(0.16 * tSec) * idleTurn
          const idleX = -(Math.sin(0.11 * tSec + 1.4) * idleTurn * 0.4)

          const heroT = clamp01(sy / (vh * scrollScaleDistance))
          const m1 = smoothstep01(clamp01((svh - morphStart) / Math.max(morphDistance, 0.001)))
          const invM1 = 1 - m1
          const m2 = smoothstep01(clamp01((svh - morphStart2) / Math.max(morphDistance2, 0.001)))
          const m3 = smoothstep01(clamp01((svh - morphStart3) / Math.max(morphDistance3, 0.001)))

          material.uniforms.uMorph.value = m1
          material.uniforms.uMorph2.value = m2
          material.uniforms.uMorph3.value = m3

          const globeReady = clamp01((m1 - 0.85) / 0.15) * (1 - clamp01(m2 / 0.15))
          const locationReady = clamp01((m2 - 0.99) / 0.01) * (1 - clamp01((m3 - 0.85) / 0.15))
          const workOffset = Math.max(0, svh - (morphStart3 + morphDistance3))
          const workSlide = clamp01(workOffset / Math.max(workSlideDistance, 0.001))
          material.uniforms.uWorkSlide.value = workSlide
          const workReady = clamp01((m3 - 0.85) / 0.15) * (1 - clamp01((svh - 4.55) / 0.35))

          document.documentElement.style.setProperty('--globe-ready', globeReady.toFixed(4))
          document.documentElement.style.setProperty('--location-ready', locationReady.toFixed(4))
          document.documentElement.style.setProperty('--work-ready', workReady.toFixed(4))

          const m4 = window.__playgroundClosing ?? 0
          material.uniforms.uMorph4.value = m4
          const horizonMix = window.__preloaderHorizonMix ?? 0
          material.uniforms.uHorizonMix.value = horizonMix
          const m5 = window.__contactFocus ?? 0
          material.uniforms.uMorph5.value = m5

          const flatLock = Math.max(m4, m5)
          const globeSpinGate = m1 * (1 - m2)
          globeAngle = (globeAngle + dt * globeSpin * Math.PI * 2 * globeSpinGate) % (Math.PI * 2)

          group.rotation.y = (
            softClamp(THREE.MathUtils.lerp(idleY, pointerSmooth.x * headTurn, pointerWeight) * form, maxTurn) +
            scrollRotate * heroT * invM1 +
            globeAngle * globeSpinGate
          ) * (1 - flatLock)
          group.rotation.x = softClamp(
            THREE.MathUtils.lerp(idleX, -pointerSmooth.y * headTurn * 0.6, pointerWeight) * form,
            0.6 * maxTurn
          ) * (1 - flatLock) + (m3 * (1 - flatLock) * 0.42)
          group.rotation.z = (-0.10 * m3) * (1 - flatLock)

          material.uniforms.uPointer.value.copy(pointerSmooth)
          material.uniforms.uGlow.value = (glow * pointerWeight * invM1 + 0.65 * pointerWeight * m3 * (1 - flatLock)) * (1 - horizonMix)
          if (form < 1) {
            material.uniforms.uFormation.value = Math.min(1, form + dt / formationDuration)
          }

          const curScale = baseScale * (1 + heroT * scrollScale * invM1) * (1 + 0.25 * workSlide * (1 - flatLock))
          group.scale.set(curScale, curScale, curScale)

          const portraitBaseY = -viewH / 2 - anchorMinY * curScale + bottomOffset * viewH * heroT * invM1
          const morphedY =
            -THREE.MathUtils.lerp(THREE.MathUtils.lerp(portraitCenterY, locationCenterY, m2), 0, m3) * curScale +
            locationOffset * m2 * (1 - m3) * viewH

          group.position.y = THREE.MathUtils.lerp(portraitBaseY, morphedY, m1)
          group.position.x = (horizontalOffset * viewW * heroT * invM1) + (0.12 * m3 * (1 - flatLock) * viewW)
          group.position.x = THREE.MathUtils.lerp(group.position.x, 0, Math.max(horizonMix, flatLock))
          group.position.y = THREE.MathUtils.lerp(group.position.y, 0, Math.max(horizonMix, flatLock))

          camera.position.set(0, 0, cameraDistance)
          lookAtVec.set(0, 0, 0)
          camera.lookAt(lookAtVec)

          renderer.render(scene, camera)
          if (!firstPainted) {
            firstPainted = true
            container.style.opacity = '1'
          }
        }

        raf = requestAnimationFrame(animate)

        cleanup = () => {
          cancelAnimationFrame(raf)
          window.removeEventListener('pointermove', onPointerMove)
          window.removeEventListener('pointerleave', onPointerLeave)
          window.removeEventListener('resize', updateLayout)
          geometry.dispose()
          material.dispose()
          renderer.dispose()
          if (container.contains(renderer.domElement)) {
            container.removeChild(renderer.domElement)
          }
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err)
      })

    return () => {
      disposed = true
      controller.abort()
      cleanup?.()
    }
  }, [
    mode, src, locationSrc, cameraDistance, fill, widthFill, bottomOffset, horizontalOffset,
    formationDuration, headTurn, maxTurn, idleTurn, followTime, settleTime, exposure,
    glow, glowRadius, scrollScale, scrollScaleDistance, scrollRotate, morphStart, morphDistance,
    globeRadius, globeSpin, morphStart2, morphDistance2, locationOffset, morphStart3,
    morphDistance3, workSlideDistance,
  ])

  return <div ref={containerRef} className="particle-scene" aria-hidden="true" style={{ opacity: 0 }} />
}
