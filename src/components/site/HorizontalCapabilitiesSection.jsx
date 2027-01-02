import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CapabilityOpticCanvas } from './CapabilityOpticCanvas.jsx'

gsap.registerPlugin(ScrollTrigger)

const clamp01 = (v) => Math.max(0, Math.min(1, v))

const CAP_LABELS = ['Offline-First', 'Design Systems', '3D & Shaders']
const LOUVER_BLADES = [
  { idx: 0, dir: -1, delay: 0.22 },
  { idx: 1, dir: 1, delay: 0.14 },
  { idx: 2, dir: -1, delay: 0.07 },
  { idx: 3, dir: 1, delay: 0.0 },
  { idx: 4, dir: -1, delay: 0.0 },
  { idx: 5, dir: 1, delay: 0.07 },
  { idx: 6, dir: -1, delay: 0.14 },
  { idx: 7, dir: 1, delay: 0.22 },
]

export function HorizontalCapabilitiesSection({ projects, onNavigate }) {
  const wrapRef = useRef(null)
  const stickyRef = useRef(null)
  const stoneBgRef = useRef(null)
  const stageRef = useRef(null)
  const scrimRef = useRef(null)
  const bladeRefs = useRef([])
  const reticleRef = useRef(null)
  const trackRef = useRef(null)
  const titleRef = useRef(null)
  const progressBarRef = useRef(null)
  const [activeSlide, setActiveSlide] = useState(0)

  useLayoutEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return undefined

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.g-cap-card > *:not(.g-cap-spotlight)', {
          y: 22,
          opacity: 0,
          duration: 0.7,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 76%',
            toggleActions: 'play none none reverse',
          },
        })
      }, wrap)

      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [])

  useEffect(() => {
    const wrap = wrapRef.current
    const sticky = stickyRef.current
    const stoneBg = stoneBgRef.current
    const stage = stageRef.current
    const scrim = scrimRef.current
    const reticle = reticleRef.current
    const track = trackRef.current
    const title = titleRef.current
    if (!wrap || !sticky || !track) return undefined

    let raf = 0
    let targetX = 0
    let currentX = 0
    let running = false

    const tick = () => {
      if (window.innerWidth <= 900) {
        track.style.transform = ''
        if (title) title.style.transform = ''
        if (stoneBg) stoneBg.style.visibility = 'visible'
        if (stage) {
          stage.style.transform = ''
          stage.style.clipPath = ''
          stage.style.filter = 'none'
          stage.style.opacity = '1'
          stage.style.visibility = 'visible'
        }
        if (scrim) {
          scrim.style.visibility = 'hidden'
          scrim.style.opacity = '0'
        }
        sticky.style.pointerEvents = 'auto'
        bladeRefs.current.forEach((b) => {
          if (b) b.style.transform = ''
        })
        if (reticle) reticle.style.opacity = '0'
        running = false
        return
      }

      const dx = targetX - currentX
      currentX += dx * 0.14
      const skew = Math.max(-2.2, Math.min(2.2, dx * -0.015))
      track.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`

      if (Math.abs(dx) > 0.35 || Math.abs(skew) > 0.04) {
        raf = requestAnimationFrame(tick)
      } else {
        track.style.transform = `translate3d(${targetX.toFixed(1)}px, 0, 0)`
        running = false
      }
    }

    const updateTarget = () => {
      if (window.innerWidth <= 900) {
        targetX = 0
        currentX = 0
        track.style.transform = ''
        if (stoneBg) stoneBg.style.visibility = 'visible'
        if (stage) {
          stage.style.transform = ''
          stage.style.clipPath = ''
          stage.style.filter = 'none'
          stage.style.opacity = '1'
          stage.style.visibility = 'visible'
        }
        if (scrim) {
          scrim.style.visibility = 'hidden'
          scrim.style.opacity = '0'
        }
        sticky.style.pointerEvents = 'auto'
        bladeRefs.current.forEach((b) => {
          if (b) b.style.transform = ''
        })
        if (reticle) reticle.style.opacity = '0'
        return
      }
      const rect = wrap.getBoundingClientRect()
      const vh = Math.max(window.innerHeight, 1)
      const travel = Math.max(rect.height - vh, 1)
      const p = clamp01(-rect.top / travel)

      // 0..0.44: slide Capabilities left
      // 0.44..0.72: Phase 1 — brutalist louver blades interlock shut over tilted Capabilities
      // 0.72..0.79: Capabilities clears to hidden while Journey arrives at top:0 behind locked obsidian
      // 0.79..0.98: Phase 2 — louver vault doors part open alternately to reveal Experience & Study behind!
      const slideP = clamp01(p / 0.44)
      const closeP = clamp01((p - 0.44) / 0.28)
      const closeEase = closeP * closeP * (3 - 2 * closeP)
      const openP = clamp01((p - 0.79) / 0.19)
      const openEase = openP * openP * (3 - 2 * openP)

      const startPad = Math.min(window.innerWidth * 0.14, 180)
      const maxTranslate = Math.max(track.scrollWidth - sticky.clientWidth + 80 + startPad, 0)
      targetX = startPad - slideP * maxTranslate

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${slideP.toFixed(3)})`
      }
      const nextIdx = Math.min(2, Math.max(0, Math.round(slideP * 2)))
      setActiveSlide((prev) => (prev === nextIdx ? prev : nextIdx))

      if (title) {
        const titleScale = 1 - slideP * 0.04
        const titleShift = -slideP * 32
        title.style.transform = `translate3d(${titleShift.toFixed(1)}px, 0, 0) scale(${titleScale.toFixed(4)})`
      }

      const stageHidden = closeEase > 0.94
      if (stoneBg) {
        stoneBg.style.visibility = stageHidden ? 'hidden' : 'visible'
      }
      if (stage) {
        const tilt = closeEase * 14
        const pushZ = 1 - closeEase * 0.15
        stage.style.transform = closeEase > 0.002 && !stageHidden
          ? `perspective(1200px) rotateX(${tilt.toFixed(2)}deg) translate3d(0, ${(-closeEase * 32).toFixed(1)}px, 0) scale(${pushZ.toFixed(4)})`
          : ''
        stage.style.clipPath = ''
        stage.style.filter = 'none'
        stage.style.opacity = String(Math.max(0, 1 - Math.max(0, closeEase - 0.68) / 0.26).toFixed(3))
        stage.style.visibility = stageHidden ? 'hidden' : 'visible'
      }

      const bladesDone = openEase > 0.985
      sticky.style.pointerEvents = p > 0.72 ? 'none' : 'auto'
      if (scrim) {
        scrim.style.visibility = closeEase > 0.004 && !bladesDone ? 'visible' : 'hidden'
        scrim.style.opacity = closeEase > 0.004 && !bladesDone ? '1' : '0'
        const bladeEdgeAlpha =
          p < 0.79
            ? Math.sin(closeEase * Math.PI) * 0.34
            : Math.sin(openEase * Math.PI) * 0.38
        scrim.style.setProperty('--blade-edge', bladeEdgeAlpha.toFixed(3))
      }

      LOUVER_BLADES.forEach((meta, i) => {
        const el = bladeRefs.current[i]
        if (!el) return
        if (p < 0.79) {
          const localP = clamp01((closeEase - meta.delay) / (1 - meta.delay))
          const slidePhase = clamp01(localP / 0.48)
          const slideEase = 1 - Math.pow(1 - slidePhase, 3)
          const widenPhase = clamp01((localP - 0.34) / 0.62)
          const widenEase = widenPhase * widenPhase * (3 - 2 * widenPhase)
          const yPct = (1 - slideEase) * 102 * meta.dir
          const xScale = 0.16 + widenEase * 0.87
          el.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0) scaleX(${xScale.toFixed(4)})`
        } else {
          const localOpen = clamp01((openEase - (0.22 - meta.delay) * 0.7) / 0.78)
          const partEase = localOpen * localOpen * (3 - 2 * localOpen)
          const yPct = partEase * -104 * meta.dir
          const xScale = 1.03 - partEase * 0.64
          el.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0) scaleX(${xScale.toFixed(4)})`
        }
      })

      if (reticle) {
        const rAlpha = p < 0.79 ? Math.sin(closeEase * Math.PI) * 0.7 : Math.sin(openEase * Math.PI) * 0.55
        const rScale = p < 0.79 ? 1.5 - closeEase * 0.92 : 0.58 + openEase * 1.1
        const rDeg = p < 0.79 ? -45 + closeEase * 135 : 90 + openEase * 90
        reticle.style.opacity = String(Math.max(0, rAlpha).toFixed(3))
        reticle.style.transform = `translate(-50%, -50%) scale(${rScale.toFixed(3)}) rotate(${rDeg.toFixed(1)}deg)`
      }

      if (!running) {
        running = true
        raf = requestAnimationFrame(tick)
      }
    }

    updateTarget()
    window.addEventListener('scroll', updateTarget, { passive: true })
    window.addEventListener('resize', updateTarget, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateTarget)
      window.removeEventListener('resize', updateTarget)
      cancelAnimationFrame(raf)
    }
  }, [])

  const onCardPointerMove = (e) => {
    const card = e.currentTarget
    const r = card.getBoundingClientRect()
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    const nx = (x / Math.max(r.width, 1) - 0.5) * 2
    const ny = (y / Math.max(r.height, 1) - 0.5) * 2
    card.style.setProperty('--mx', `${x.toFixed(0)}px`)
    card.style.setProperty('--my', `${y.toFixed(0)}px`)
    card.style.setProperty('--rx', `${(-ny * 3.2).toFixed(2)}deg`)
    card.style.setProperty('--ry', `${(nx * 3.6).toFixed(2)}deg`)
  }

  const onCardPointerLeave = (e) => {
    const card = e.currentTarget
    card.style.setProperty('--rx', '0deg')
    card.style.setProperty('--ry', '0deg')
  }

  const jumpToCapability = (idx) => {
    const wrap = wrapRef.current
    if (!wrap || window.innerWidth <= 900) return
    const vh = Math.max(window.innerHeight, 1)
    const travel = Math.max(wrap.offsetHeight - vh, 1)
    const frac = (idx / 2) * 0.44
    const targetY = wrap.offsetTop + travel * frac
    if (window.__lenis) {
      window.__lenis.scrollTo(targetY, { duration: 0.75 })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }

  const pMoney = projects.find((p) => p.slug === 'moneytrackerv2')
  const pKost = projects.find((p) => p.slug === 'kosthub-web')
  const pTamiang = projects.find((p) => p.slug === 'tamiang-keyboard')

  return (
    <section id="capabilities" ref={wrapRef} className="g-horiz-wrap">
      <div ref={stickyRef} className="g-horiz-sticky">
        <div ref={stoneBgRef} className="g-horiz-stone-bg" aria-hidden="true" />
        <div ref={stageRef} className="g-horiz-stage">
          <h2 ref={titleRef} className="g-horiz-backdrop-title" aria-hidden="true">
            Capabilities
          </h2>

          <div ref={trackRef} className="g-horiz-track">
            <article className="g-cap-card" onPointerMove={onCardPointerMove} onPointerLeave={onCardPointerLeave}>
              <div className="g-cap-spotlight" aria-hidden="true" />
              <div className="g-cap-top">
                <div className="g-cap-head">
                  <span className="g-cap-num">01</span>
                  <span className="g-cap-cat">Persistence</span>
                </div>
                <h3 className="g-cap-title">Offline-First React</h3>
                <p className="g-cap-desc">
                  Instant local-first apps powered by IndexedDB storage and deterministic state.
                </p>
              </div>

              <div className="g-cap-specimen" aria-hidden="true">
                <svg viewBox="0 0 280 96" className="g-cap-svg" fill="none">
                  <g className="g-cap-svg-layer is-back">
                    <polygon points="140,14 214,31 140,48 66,31" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
                  </g>
                  <g className="g-cap-svg-layer is-mid">
                    <polygon points="140,29 214,46 140,63 66,46" fill="rgba(255,255,255,0.42)" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
                  </g>
                  <g className="g-cap-svg-layer is-front">
                    <polygon points="140,44 214,61 140,78 66,61" fill="rgba(255,255,255,0.78)" stroke="currentColor" strokeOpacity="0.68" strokeWidth="1.05" />
                    <circle cx="140" cy="61" r="2" fill="currentColor" fillOpacity="0.72" />
                  </g>
                </svg>
              </div>

              <div className="g-cap-footer">
                <div className="g-cap-stack">
                  <span>React 19</span>
                  <span>TypeScript</span>
                  <span>Dexie.js</span>
                </div>
                {pMoney && (
                  <button
                    type="button"
                    className="g-cap-link"
                    onClick={() => onNavigate(`/projects/${pMoney.slug}`)}
                  >
                    <span>{pMoney.short}</span>
                    <span className="g-cap-link-arrow" aria-hidden="true">↗</span>
                  </button>
                )}
              </div>
            </article>

            <article className="g-cap-card" onPointerMove={onCardPointerMove} onPointerLeave={onCardPointerLeave}>
              <div className="g-cap-spotlight" aria-hidden="true" />
              <div className="g-cap-top">
                <div className="g-cap-head">
                  <span className="g-cap-num">02</span>
                  <span className="g-cap-cat">Interface</span>
                </div>
                <h3 className="g-cap-title">Design Systems &amp; UI</h3>
                <p className="g-cap-desc">
                  Scalable Tailwind tokens, Zustand stores, and interactive maps for modular apps.
                </p>
              </div>

              <div className="g-cap-specimen" aria-hidden="true">
                <svg viewBox="0 0 280 96" className="g-cap-svg" fill="none">
                  <line x1="48" y1="48" x2="232" y2="48" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
                  <line x1="140" y1="12" x2="140" y2="84" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
                  <g className="g-cap-svg-dial">
                    <circle cx="140" cy="48" r="28" stroke="currentColor" strokeOpacity="0.58" strokeWidth="1.05" />
                    <circle cx="140" cy="48" r="15" stroke="currentColor" strokeOpacity="0.22" strokeDasharray="3 3" strokeWidth="1" />
                    <circle cx="140" cy="48" r="2" fill="currentColor" fillOpacity="0.72" />
                  </g>
                </svg>
              </div>

              <div className="g-cap-footer">
                <div className="g-cap-stack">
                  <span>Tailwind CSS</span>
                  <span>Zustand</span>
                  <span>Leaflet</span>
                </div>
                {pKost && (
                  <button
                    type="button"
                    className="g-cap-link"
                    onClick={() => onNavigate(`/projects/${pKost.slug}`)}
                  >
                    <span>{pKost.short}</span>
                    <span className="g-cap-link-arrow" aria-hidden="true">↗</span>
                  </button>
                )}
              </div>
            </article>

            <article className="g-cap-card" onPointerMove={onCardPointerMove} onPointerLeave={onCardPointerLeave}>
              <div className="g-cap-spotlight" aria-hidden="true" />
              <div className="g-cap-top">
                <div className="g-cap-head">
                  <span className="g-cap-num">03</span>
                  <span className="g-cap-cat">WebGL &amp; 3D</span>
                </div>
                <h3 className="g-cap-title">Three.js &amp; Shaders</h3>
                <p className="g-cap-desc">
                  Interactive GLB product stages, custom lighting, and fluid 60fps Lenis motion.
                </p>
              </div>

              <div className="g-cap-specimen g-cap-specimen-3d" aria-hidden="true">
                <CapabilityOpticCanvas />
              </div>

              <div className="g-cap-footer">
                <div className="g-cap-stack">
                  <span>Three.js</span>
                  <span>GLSL</span>
                  <span>GLB 3D</span>
                </div>
                {pTamiang && (
                  <button
                    type="button"
                    className="g-cap-link"
                    onClick={() => onNavigate(`/projects/${pTamiang.slug}`)}
                  >
                    <span>{pTamiang.short}</span>
                    <span className="g-cap-link-arrow" aria-hidden="true">↗</span>
                  </button>
                )}
              </div>
            </article>
          </div>

          <div className="g-horiz-dock">
            <div className="g-horiz-dock-track" aria-hidden="true">
              <div ref={progressBarRef} className="g-horiz-dock-fill" />
            </div>
            <div className="g-horiz-dock-steps">
              {CAP_LABELS.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  className={`g-horiz-dock-btn${activeSlide === idx ? ' is-active' : ''}`}
                  onClick={() => jumpToCapability(idx)}
                >
                  <span>0{idx + 1}</span>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div ref={scrimRef} className="g-horiz-exit-scrim" aria-hidden="true">
          <div className="g-horiz-blades">
            {LOUVER_BLADES.map((blade, idx) => (
              <div
                key={blade.idx}
                ref={(el) => {
                  bladeRefs.current[idx] = el
                }}
                className="g-horiz-blade"
              />
            ))}
          </div>
          <div ref={reticleRef} className="g-horiz-reticle">
            <span className="g-horiz-reticle-ring" />
            <span className="g-horiz-reticle-axis is-x" />
            <span className="g-horiz-reticle-axis is-y" />
          </div>
        </div>
      </div>
    </section>
  )
}
