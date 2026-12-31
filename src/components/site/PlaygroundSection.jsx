import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const ASPECT = 16 / 9
const MARGIN_PCT = -(50 * (1.2 - 1))
const lerp = (a, b, t) => a + (b - a) * t
const damp = (a, b, t) => {
  const n = lerp(a, b, t)
  return Math.abs(n - b) < 0.0005 ? b : n
}
const smootherstep = (v) => v * v * v * (v * (6 * v - 15) + 10)

const tileVert = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const tileFrag = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uColorize;
  uniform vec2 uRepeat;
  uniform vec2 uOffset;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv * uRepeat + uOffset;
    vec4 tex = texture2D(uMap, uv);
    float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 mono = vec3(clamp((luma - 0.5) * 1.08 + 0.5, 0.0, 1.0));
    vec3 rgb = mix(mono, tex.rgb, uColorize);
    gl_FragColor = vec4(rgb, tex.a * uOpacity);
  }
`

function TileMedia({ imageSrc, energyRef }) {
  const wrapRef = useRef(null)
  const mountRef = useRef(null)
  const hoverRef = useRef(0)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return undefined
    const onEnter = () => { hoverRef.current = 1 }
    const onLeave = () => { hoverRef.current = 0 }
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return undefined

    let disposed = false
    let cleanup = null

    const init = () => {
      if (disposed || cleanup) return
      const scene = new THREE.Scene()
      const w = ASPECT
      const camera = new THREE.OrthographicCamera((-w / 2) * 1.2, (w / 2) * 1.2, 0.6, -0.6, 0.1, 10)
      camera.position.z = 1

      let renderer
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
      } catch {
        return
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      mount.appendChild(renderer.domElement)

      const geometry = new THREE.PlaneGeometry(w, 1, 32, 18)
      const basePositions = geometry.attributes.position.array.slice()
      const material = new THREE.ShaderMaterial({
        vertexShader: tileVert,
        fragmentShader: tileFrag,
        transparent: true,
        uniforms: {
          uMap: { value: null },
          uOpacity: { value: 0 },
          uColorize: { value: 0 },
          uRepeat: { value: new THREE.Vector2(1, 1) },
          uOffset: { value: new THREE.Vector2(0, 0) },
        },
      })
      const mesh = new THREE.Mesh(geometry, material)
      scene.add(mesh)

      let texture = null
      const loader = new THREE.TextureLoader()
      loader.load(imageSrc, (tex) => {
        if (disposed) {
          tex.dispose()
          return
        }
        tex.colorSpace = THREE.SRGBColorSpace
        const imgAspect = tex.image.width / tex.image.height
        if (imgAspect > ASPECT) {
          const rep = ASPECT / imgAspect
          material.uniforms.uRepeat.value.set(rep, 1)
          material.uniforms.uOffset.value.set((1 - rep) / 2, 0)
        } else {
          const rep = imgAspect / ASPECT
          material.uniforms.uRepeat.value.set(1, rep)
          material.uniforms.uOffset.value.set(0, (1 - rep) / 2)
        }
        texture = tex
        material.uniforms.uMap.value = tex
        material.uniforms.uOpacity.value = 1
      })

      const resize = () => {
        const { clientWidth, clientHeight } = mount
        if (clientWidth && clientHeight) renderer.setSize(clientWidth, clientHeight, false)
      }
      resize()
      const ro = new ResizeObserver(resize)
      ro.observe(mount)

      let visible = true
      const visObs = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting
        },
        { threshold: 0, rootMargin: '50% 0px' }
      )
      visObs.observe(mount)

      let smoothEnergy = 0
      let smoothHover = 0
      const startTime = performance.now()
      let raf = 0

      const render = () => {
        raf = requestAnimationFrame(render)
        if (!visible) return
        const t = (performance.now() - startTime) / 1000
        smoothEnergy = damp(smoothEnergy, energyRef.current, 0.08)
        smoothHover = damp(smoothHover, hoverRef.current, 0.08)
        material.uniforms.uColorize.value = smoothHover
        const amp = lerp(0.004, 0.055, smoothEnergy) + 0.022 * smoothHover
        mesh.scale.setScalar(1 + 0.022 * smoothEnergy + 0.014 * smoothHover)

        const pos = geometry.attributes.position
        for (let i = 0; i < pos.count; i += 1) {
          const bx = basePositions[i * 3]
          const by = basePositions[i * 3 + 1]
          const nx = bx / w
          const ny = by
          const edgeMask = Math.max(0, (Math.min(Math.hypot(nx, ny) / 0.7071, 1) - 0.15) / 0.85)
          const dx = edgeMask * amp * Math.sin(3.2 * ny * Math.PI + 0.6 * t)
          const dy = edgeMask * amp * Math.sin(3.2 * nx * Math.PI + 0.6 * t * 1.3 + 1.7)
          pos.setX(i, bx + dx)
          pos.setY(i, by + dy)
        }
        pos.needsUpdate = true
        renderer.render(scene, camera)
      }
      raf = requestAnimationFrame(render)

      cleanup = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        visObs.disconnect()
        texture?.dispose()
        geometry.dispose()
        material.dispose()
        renderer.dispose()
        mount.replaceChildren()
      }
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          init()
          obs.disconnect()
        }
      },
      { threshold: 0, rootMargin: '120% 0px' }
    )
    obs.observe(mount)

    return () => {
      disposed = true
      obs.disconnect()
      cleanup?.()
    }
  }, [imageSrc, energyRef])

  return (
    <div ref={wrapRef} className="mono-tile-media">
      <div ref={mountRef} style={{ position: 'absolute', inset: `${MARGIN_PCT}%` }} />
    </div>
  )
}

function computeMetrics(count) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const portrait = vw < vh
  const tileVw = portrait ? 84 : 50
  const trackVw = count * tileVw + Math.max(0, count - 1) * 11
  const trackPx = (vw * trackVw) / 100
  const overscan = 0.08 * vw + (portrait ? 0.9 * vh : 0)
  const revealSpan = 1.15 * vh
  const start = -trackPx - overscan
  const maxTravel = vw + overscan - start
  const speed = portrait ? 0.6 : 1
  const sectionHeight = Math.max(maxTravel / speed - revealSpan + vh, vh)
  return { revealSpan, sectionHeight, start, maxTravel, speed }
}

export function PlaygroundSection({ projects, onNavigate, isExiting }) {
  const sectionRef = useRef(null)
  const headerRef = useRef(null)
  const closingRef = useRef(null)
  const stageRef = useRef(null)
  const trackRef = useRef(null)
  const energyRef = useRef(0)
  const [mounted, setMounted] = useState(false)
  const [entered, setEntered] = useState(false)
  const [activeIndex, setActiveIndex] = useState(1)

  useEffect(() => {
    if (!mounted) return undefined
    const timer = window.setTimeout(() => setEntered(true), 50)
    return () => window.clearTimeout(timer)
  }, [mounted])

  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.dataset.exiting = String(Boolean(isExiting) || !entered)
    }
    if (isExiting && headerRef.current) {
      headerRef.current.dataset.active = 'false'
    }
  }, [isExiting, entered])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return undefined
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMounted(true)
          obs.disconnect()
        }
      },
      { rootMargin: '200% 0px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useLayoutEffect(() => {
    const el = sectionRef.current
    if (!el) return undefined
    const syncHeight = () => {
      el.style.height = `${computeMetrics(projects.length).sectionHeight}px`
      window.__lenis?.resize()
    }
    syncHeight()
    window.addEventListener('resize', syncHeight)
    return () => window.removeEventListener('resize', syncHeight)
  }, [projects.length])

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage) return undefined

    let rafPending = false
    let wasActive = false

    const update = () => {
      rafPending = false
      const { revealSpan, start, maxTravel, speed } = computeMetrics(projects.length)
      const rect = section.getBoundingClientRect()
      const active = rect.top < revealSpan && rect.bottom > 0

      if (active !== wasActive) {
        wasActive = active
        stage.dataset.active = String(active)
      }

      if (!active) {
        if (headerRef.current) headerRef.current.dataset.active = 'false'
        if (closingRef.current) closingRef.current.dataset.active = 'false'
        window.__playgroundClosing = rect.top <= 0 ? 1 : 0
        return
      }

      const beforeContacts = rect.bottom > window.innerHeight * 0.6
      const traveled = Math.min(Math.max(revealSpan - rect.top, 0) * speed, maxTravel)
      const ratio = traveled / maxTravel
      const easedTravel = smootherstep(ratio)
      const x = start + easedTravel * maxTravel
      if (trackRef.current) {
        trackRef.current.style.transform = `translateX(${x}px)`
      }

      const idx = Math.min(projects.length, Math.max(1, Math.ceil((1 - ratio) * projects.length)))
      setActiveIndex(idx)

      const closingStart = window.innerWidth < window.innerHeight ? 0.48 : 0.64
      const closingProgress = smootherstep(Math.min(Math.max((ratio - closingStart) / (1 - closingStart), 0), 1))
      window.__playgroundClosing = closingProgress

      const showClosing = beforeContacts && closingProgress > 0.52
      if (headerRef.current) {
        headerRef.current.dataset.active = String(beforeContacts && !showClosing)
      }
      if (closingRef.current) {
        closingRef.current.dataset.active = String(showClosing)
      }
    }

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true
        requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', update)
      window.__playgroundClosing = 0
    }
  }, [mounted, projects.length])

  useEffect(() => {
    if (!mounted) return undefined
    let prevY = window.scrollY
    let prevT = performance.now()
    let raf = 0

    const trackVel = () => {
      raf = requestAnimationFrame(trackVel)
      const now = performance.now()
      const dt = now - prevT
      if (dt > 0) {
        const vel = Math.min(Math.abs(window.scrollY - prevY) / dt / 3, 1)
        energyRef.current = energyRef.current + (vel - energyRef.current) * 0.1
      }
      prevY = window.scrollY
      prevT = now
    }
    raf = requestAnimationFrame(trackVel)
    return () => cancelAnimationFrame(raf)
  }, [mounted])

  const openProject = (slug) => (e) => {
    e.preventDefault()
    onNavigate(`/projects/${slug}`)
  }

  return (
    <section ref={sectionRef} className="mono-works" id="work">
      <div ref={headerRef} className="mono-works-header" data-active="false">
        <p className="mono-meta mono-works-kicker">02 · Selected Works</p>
        <p className="mono-meta mono-works-counter">
          {String(activeIndex).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
        </p>
      </div>

      <div className="mono-closing-wrap">
        <p ref={closingRef} className="mono-closing-line t-30" data-active="false">
          More experiments and client builds in motion.
        </p>
      </div>

      {mounted && (
        <div ref={stageRef} className="mono-stage" data-active="false">
          <div className="mono-marquee" data-marquee="projects">
            <div ref={trackRef} className="mono-track" data-exiting="true">
              {projects.map((project) => (
                <div key={project.slug} className="mono-tile">
                  <a
                    href={`/projects/${project.slug}`}
                    className="mono-tile-link"
                    onClick={openProject(project.slug)}
                  >
                    <TileMedia imageSrc={project.shot} energyRef={energyRef} />
                  </a>
                  <div className="mono-caption">
                    <div className="mono-caption-left">
                      <a
                        href={`/projects/${project.slug}`}
                        className="mono-caption-title t-30"
                        onClick={openProject(project.slug)}
                      >
                        {project.short}
                      </a>
                      <span className="mono-meta mono-caption-stack">
                        {project.tech.slice(0, 3).join(' · ')}
                      </span>
                    </div>
                    <span className="mono-caption-meta">
                      {project.info && <span className="mono-meta mono-caption-info">{project.info}</span>}
                      <span className="mono-meta mono-caption-year">{project.year}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
