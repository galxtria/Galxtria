import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { renderProjectCover } from '../../utils/projectCoverRenderer.js'

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smoothstep01 = (v) => v * v * (3 - 2 * v)

const cardVertexShader = `
  uniform float uCurveArc;
  uniform float uVelocity;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying float vEdge;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);

    float nx = (uv.x - 0.5) * 2.0;
    float absX = abs(nx);
    float wy = wp.y;

    // Reel-faithful IMAX vertical concave ribbon:
    // Top & bottom bow gently forward toward the camera (+Z via wy^2) so outer edges naturally form ') ('
    // while keeping horizontal lines & typography crisp and free of heavy banana bending.
    float vertBowlZ = (wy * wy) * (0.28 + abs(uVelocity) * 0.08);
    float horizCupZ = (nx * nx) * (0.14 + abs(uVelocity) * 0.14);
    float cornerCupZ = (wy * wy) * (nx * nx) * 0.04;
    float centerDepth = -0.18;

    wp.z += vertBowlZ + horizCupZ + cornerCupZ + centerDepth;

    // Subtle concave waist pinch matching the reel's sleek hourglass theater wings ')   ('
    wp.x *= 0.94 + min(wy * wy, 2.2) * 0.024;

    // Delicate pointer spatial response
    wp.x += uPointer.x * 0.025 * (1.0 - absX * 0.25);
    wp.y += uPointer.y * 0.02;

    vEdge = absX;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const cardFragmentShader = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uFocus;
  uniform float uTime;
  uniform float uCardSeed;
  uniform float uVelocity;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying float vEdge;

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 aspectUv = (vUv - 0.5) * vec2(1.777, 1.0);
    float d = roundedBoxSDF(aspectUv, vec2(0.888, 0.5), 0.018);
    float edgeAlpha = 1.0 - smoothstep(-0.005, 0.005, d);
    if (edgeAlpha <= 0.01) discard;

    float breath = 1.0 - (0.008 + 0.005 * sin(uTime * 0.65 + uCardSeed)) * uFocus;
    vec2 uvOffset = uPointer * (0.01 * uFocus);
    vec2 uv = clamp((vUv - 0.5) * breath + 0.5 + uvOffset, 0.0, 1.0);

    float chroma = (0.001 + abs(uVelocity) * 0.0055) * (0.35 + vEdge * 0.65);
    float rCh = texture2D(uMap, clamp(uv + vec2(chroma, 0.0), 0.0, 1.0)).r;
    float gCh = texture2D(uMap, uv).g;
    float bCh = texture2D(uMap, clamp(uv - vec2(chroma, 0.0), 0.0, 1.0)).b;
    float alpha = texture2D(uMap, uv).a;
    vec3 texRgb = vec3(rCh, gCh, bCh);

    // Light edge depth shading + clean hairline edge rim so dark cards still define ') (' wings on pitch #000
    float wingShadow = 1.0 - smoothstep(0.82, 1.0, vEdge) * 0.14;

    float sweepPos = mod(uTime * 0.34 + uCardSeed * 0.24, 3.4) - 0.7;
    float diag = (vUv.x * 0.8 + vUv.y * 0.4) - sweepPos;
    float sweep = exp(-diag * diag * 42.0) * 0.07 * uFocus;
    float sheen = smoothstep(0.55, 0.0, length((vUv - 0.5) - uPointer * 0.3)) * 0.06 * uFocus;
    float rim = smoothstep(0.011, 0.0, abs(d)) * 0.22;

    vec3 color = texRgb * wingShadow * mix(0.88, 1.0, uFocus) + vec3(sheen + sweep + rim);
    gl_FragColor = vec4(color, alpha * uOpacity * edgeAlpha);
  }
`

export function CurvedShowcase3D({ projects, onNavigate }) {
  const wrapRef = useRef(null)
  const canvasHostRef = useRef(null)
  const curtainRef = useRef(null)
  const hudRef = useRef(null)
  const dotsRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const activeIndexRef = useRef(0)

  const jumpToSlide = (idx) => {
    const wrap = wrapRef.current
    if (!wrap) return
    const vh = Math.max(window.innerHeight, 1)
    const wrapTop = wrap.getBoundingClientRect().top + window.scrollY
    const travel = Math.max(wrap.offsetHeight - vh, 1)
    const slideCount = Math.max(projects.length, 1)
    const frac = slideCount > 1 ? 0.09 + (idx / (slideCount - 1)) * 0.74 : 0.4
    const targetY = wrapTop + travel * frac
    if (window.__lenis) {
      window.__lenis.scrollTo(targetY, { duration: 1.05 })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }

  useEffect(() => {
    const wrap = wrapRef.current
    const host = canvasHostRef.current
    const curtain = curtainRef.current
    const hud = hudRef.current
    const dots = dotsRef.current
    if (!wrap || !host || !projects.length) return undefined

    let disposed = false
    let cleanupInner = null

    const mountShowcase = () => {
      if (disposed) return null
      const rect = host.getBoundingClientRect()
      if (!rect.width || !rect.height) return null

      let renderer
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
      } catch {
        return null
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      renderer.setPixelRatio(dpr)
      renderer.setSize(rect.width, rect.height, false)
      host.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(50, rect.width / rect.height, 0.1, 40)
      camera.position.set(0, 0, 2.85)

      const dustCount = 120
      const dustPos = new Float32Array(dustCount * 3)
      for (let i = 0; i < dustCount; i += 1) {
        dustPos[i * 3] = (Math.random() - 0.5) * 7.2
        dustPos[i * 3 + 1] = (Math.random() - 0.5) * 5.2
        dustPos[i * 3 + 2] = -0.8 - Math.random() * 4.2
      }
      const dustGeo = new THREE.BufferGeometry()
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
      const dustMat = new THREE.PointsMaterial({
        color: 0xf4f5f7,
        size: 0.016,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      })
      const dust = new THREE.Points(dustGeo, dustMat)
      scene.add(dust)

      // Cinema-strip proportions spanning vertically from top to bottom edge with crisp ') (' black side margins
      const cardW = 3.84
      const cardH = 1.96
      const verticalPitch = 2.04
      const sharedGeo = new THREE.PlaneGeometry(cardW, cardH, 60, 30)

      const cards = projects.map((proj, idx) => {
        const offCanvas = document.createElement('canvas')
        offCanvas.width = 1280
        offCanvas.height = 720
        const offCtx = offCanvas.getContext('2d')

        const texture = new THREE.CanvasTexture(offCanvas)
        texture.colorSpace = THREE.SRGBColorSpace
        texture.minFilter = THREE.LinearFilter
        texture.magFilter = THREE.LinearFilter
        texture.generateMipmaps = false

        const img = new Image()
        const bakePoster = () => {
          if (disposed || !offCtx) return
          renderProjectCover(offCtx, 1280, 720, proj, img)
          texture.needsUpdate = true
        }

        img.onload = bakePoster
        img.src = proj.shot
        bakePoster()
        document.fonts?.ready?.then(bakePoster)

        const material = new THREE.ShaderMaterial({
          vertexShader: cardVertexShader,
          fragmentShader: cardFragmentShader,
          transparent: true,
          uniforms: {
            uMap: { value: texture },
            uOpacity: { value: 1 },
            uFocus: { value: 1 },
            uCurveArc: { value: 0.78 },
            uVelocity: { value: 0 },
            uTime: { value: 0 },
            uCardSeed: { value: idx * 1.15 },
            uPointer: { value: new THREE.Vector2(0, 0) },
          },
        })

        const mesh = new THREE.Mesh(sharedGeo, material)
        scene.add(mesh)
        return { proj, mesh, material, texture }
      })

      let inView = true
      const pointerTarget = new THREE.Vector2(0, 0)
      const pointerSmooth = new THREE.Vector2(0, 0)
      const raycaster = new THREE.Raycaster()

      const onPointerMove = (e) => {
        if (!inView) return
        const r = host.getBoundingClientRect()
        if (!r.width || !r.height) return
        pointerTarget.set(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          -(((e.clientY - r.top) / r.height) * 2 - 1)
        )
      }

      const onCanvasClick = (e) => {
        const r = host.getBoundingClientRect()
        if (!r.width || !r.height) return
        const ndc = new THREE.Vector2(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          -(((e.clientY - r.top) / r.height) * 2 - 1)
        )
        raycaster.setFromCamera(ndc, camera)
        const hits = raycaster.intersectObjects(cards.map((c) => c.mesh), false)
        if (hits.length > 0) {
          const hitCard = cards.find((c) => c.mesh === hits[0].object)
          if (hitCard) {
            onNavigate(`/projects/${hitCard.proj.slug}`)
            return
          }
        }
        const fallback = projects[activeIndexRef.current] || projects[0]
        if (fallback) onNavigate(`/projects/${fallback.slug}`)
      }

      let baseFov = 50
      let baseCamZ = 2.85

      const onResize = () => {
        const r = host.getBoundingClientRect()
        if (!r.width || !r.height) return
        const isNarrow = r.width < 760
        baseFov = isNarrow ? 62 : 50
        baseCamZ = isNarrow ? 4.4 : 2.85
        camera.fov = baseFov
        camera.position.z = baseCamZ
        camera.aspect = r.width / r.height
        camera.updateProjectionMatrix()
        renderer.setSize(r.width, r.height, false)
      }
      onResize()
      window.addEventListener('resize', onResize)
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      host.addEventListener('click', onCanvasClick)

      let slideSmooth = -0.52
      let lastScrollY = window.scrollY
      let velSmooth = 0
      let raf = 0
      const startMs = performance.now()
      let prevMs = startMs

      const animate = (now) => {
        if (disposed || !inView) {
          raf = 0
          return
        }
        raf = requestAnimationFrame(animate)

        const dt = Math.min(Math.max((now - prevMs) / 1000, 0.008), 0.1)
        prevMs = now
        const tSec = (now - startMs) / 1000
        const wrapRect = wrap.getBoundingClientRect()
        const vh = Math.max(window.innerHeight, 1)
        const travel = Math.max(wrapRect.height - vh, 1)
        const rawP = clamp01(-wrapRect.top / travel)

        // Rise smoothly from lower viewport edge -> glide seamlessly along vertical 3D strip -> exit upward
        let targetSlide = 0
        if (rawP < 0.08) {
          targetSlide = -0.65 * (1 - smoothstep01(rawP / 0.08))
        } else if (rawP <= 0.85) {
          const slideNorm = clamp01((rawP - 0.08) / 0.77)
          targetSlide = slideNorm * Math.max(cards.length - 1, 0)
        } else {
          const exitSlide = smoothstep01((rawP - 0.85) / 0.15)
          targetSlide = Math.max(cards.length - 1, 0) + exitSlide * 1.15
        }
        const slideBlend = 1 - Math.exp(-12 * dt)
        slideSmooth += (targetSlide - slideSmooth) * slideBlend

        const curScrollY = window.scrollY
        const deltaY = curScrollY - lastScrollY
        lastScrollY = curScrollY
        const targetVel = THREE.MathUtils.clamp(deltaY / 40, -1, 1)
        const velBlend = 1 - Math.exp(-10 * dt)
        velSmooth += (targetVel - velSmooth) * velBlend

        pointerSmooth.lerp(pointerTarget, 1 - Math.exp(-8 * dt))

        // Concave IMAX camera perspective + scroll momentum breath
        camera.position.x = pointerSmooth.x * 0.12
        camera.position.y = pointerSmooth.y * 0.08
        camera.position.z = baseCamZ + Math.abs(velSmooth) * 0.24
        const nextFov = baseFov + Math.abs(velSmooth) * 2.8
        if (Math.abs(camera.fov - nextFov) > 0.04) {
          camera.fov = nextFov
          camera.updateProjectionMatrix()
        }
        camera.lookAt(0, 0, -0.35)

        const clampedSlide = clamp01(slideSmooth / Math.max(cards.length - 1, 1))
        const nearest = Math.round(clampedSlide * (cards.length - 1))
        if (nearest !== activeIndexRef.current) {
          activeIndexRef.current = nearest
          setActiveIndex(nearest)
        }

        cards.forEach((card, i) => {
          const diff = i - slideSmooth
          // Negative Y stacks downward cleanly along ONE continuous concave wall
          const y = -diff * verticalPitch
          card.mesh.position.set(0, y, 0)

          const dist = Math.abs(diff)
          const focus = clamp01(1 - dist * 0.65)
          card.material.uniforms.uFocus.value = focus
          card.material.uniforms.uOpacity.value = clamp01(1.65 - dist * 0.36)
          card.material.uniforms.uVelocity.value = velSmooth
          card.material.uniforms.uTime.value = tSec
          card.material.uniforms.uPointer.value.copy(pointerSmooth)
        })

        dust.rotation.y = pointerSmooth.x * 0.04
        dust.position.y = -slideSmooth * 0.18

        const exitP = smoothstep01(clamp01((rawP - 0.84) / 0.16))
        if (curtain) {
          curtain.style.transform = `translate3d(0, ${((1 - exitP) * 100).toFixed(2)}%, 0)`
        }
        const hudFade = 1 - smoothstep01(clamp01((rawP - 0.82) / 0.12))
        if (hud) hud.style.opacity = String(hudFade)
        if (dots) dots.style.opacity = String(hudFade)

        renderer.render(scene, camera)
      }

      const startLoop = () => {
        if (!raf && !disposed && inView) {
          raf = requestAnimationFrame(animate)
        }
      }

      const observer = new IntersectionObserver(
        ([entry]) => {
          inView = Boolean(entry?.isIntersecting)
          if (inView) startLoop()
        },
        { rootMargin: '250px 0px' }
      )
      observer.observe(wrap)
      startLoop()

      return () => {
        disposed = true
        observer.disconnect()
        cancelAnimationFrame(raf)
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('resize', onResize)
        host.removeEventListener('click', onCanvasClick)
        sharedGeo.dispose()
        dustGeo.dispose()
        dustMat.dispose()
        cards.forEach((c) => {
          c.material.dispose()
          c.texture.dispose()
        })
        renderer.dispose()
        renderer.domElement.remove()
      }
    }

    const delayMs = document.body.dataset.preloading === 'true' ? 1200 : 0
    const bootTimer = window.setTimeout(() => {
      cleanupInner = mountShowcase() || null
    }, delayMs)

    return () => {
      disposed = true
      clearTimeout(bootTimer)
      cleanupInner?.()
    }
  }, [projects, onNavigate])

  const activeProject = projects[activeIndex] || projects[0]

  return (
    <section id="work" ref={wrapRef} className="g-curved-wrap g-dark">
      <div className="g-curved-sticky">
        <div ref={canvasHostRef} className="g-curved-canvas-host" data-cursor="view" />
        <div className="g-curved-vignette" aria-hidden="true" />

        <div ref={hudRef} className="g-curved-hud">
          <div className="g-curved-top-bar">
            <span>Selected Works · {activeProject?.year || '2026'}</span>
            <span>
              {String(activeIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div ref={dotsRef} className="g-curved-dots" aria-label="Project slides">
          {projects.map((p, idx) => (
            <button
              key={p.slug}
              type="button"
              className={`g-curved-dot${idx === activeIndex ? ' is-active' : ''}`}
              aria-label={`Jump to ${p.short}`}
              onClick={() => jumpToSlide(idx)}
            />
          ))}
        </div>

        <div
          ref={curtainRef}
          className="g-curved-exit-curtain"
          style={{ transform: 'translate3d(0, 100%, 0)' }}
          aria-hidden="true"
        />
      </div>
    </section>
  )
}
