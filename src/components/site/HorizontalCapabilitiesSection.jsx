import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const clamp01 = (v) => Math.max(0, Math.min(1, v))

const CAP_LABELS = ['Offline-First', 'Design Systems', '3D & Shaders']

export function HorizontalCapabilitiesSection({ projects, onNavigate }) {
  const wrapRef = useRef(null)
  const stickyRef = useRef(null)
  const stageRef = useRef(null)
  const scrimRef = useRef(null)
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
    const stage = stageRef.current
    const scrim = scrimRef.current
    const track = trackRef.current
    const title = titleRef.current
    if (!wrap || !sticky || !track) return undefined

    let raf = 0
    let targetX = 0
    let currentX = 0
    let running = false

    const tick = () => {
      if (window.innerWidth <= 720) {
        track.style.transform = ''
        if (title) title.style.transform = ''
        if (stage) {
          stage.style.transform = ''
          stage.style.opacity = '1'
          stage.style.visibility = 'visible'
        }
        if (scrim) scrim.style.opacity = '0'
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
      if (window.innerWidth <= 720) {
        targetX = 0
        currentX = 0
        track.style.transform = ''
        if (stage) {
          stage.style.transform = ''
          stage.style.opacity = '1'
          stage.style.visibility = 'visible'
        }
        if (scrim) scrim.style.opacity = '0'
        return
      }
      const rect = wrap.getBoundingClientRect()
      const vh = Math.max(window.innerHeight, 1)
      const travel = Math.max(rect.height - vh, 1)
      const p = clamp01(-rect.top / travel)

      const slideP = clamp01(p / 0.62)
      const exitP = clamp01((p - 0.6) / 0.36)
      const exitEase = exitP * exitP * (3 - 2 * exitP)

      const startPad = Math.min(window.innerWidth * 0.14, 180)
      const maxTranslate = Math.max(track.scrollWidth - sticky.clientWidth + 80 + startPad, 0)
      targetX = startPad - slideP * maxTranslate

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${slideP.toFixed(3)})`
      }
      const nextIdx = Math.min(2, Math.max(0, Math.round(slideP * 2)))
      setActiveSlide((prev) => (prev === nextIdx ? prev : nextIdx))

      if (title) {
        const titleScale = 1 - slideP * 0.06
        const titleShift = -slideP * 72
        title.style.transform = `translate3d(${titleShift.toFixed(1)}px, 0, 0) scale(${titleScale.toFixed(4)})`
      }

      if (stage) {
        stage.style.transform = `scale(${(1 - exitEase * 0.065).toFixed(4)}) translate3d(0, ${(-exitEase * 24).toFixed(1)}px, 0)`
        stage.style.opacity = String((1 - exitEase).toFixed(3))
        stage.style.visibility = exitEase > 0.99 ? 'hidden' : 'visible'
      }
      if (scrim) {
        scrim.style.opacity = String(exitEase.toFixed(3))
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
    if (!wrap || window.innerWidth <= 720) return
    const vh = Math.max(window.innerHeight, 1)
    const travel = Math.max(wrap.offsetHeight - vh, 1)
    const frac = (idx / 2) * 0.62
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
        <div ref={stageRef} className="g-horiz-stage">
          <h2 ref={titleRef} className="g-horiz-backdrop-title" aria-hidden="true">
            Capabilities
          </h2>

          <div ref={trackRef} className="g-horiz-track">
            <article className="g-cap-card" onPointerMove={onCardPointerMove} onPointerLeave={onCardPointerLeave}>
              <div className="g-cap-spotlight" aria-hidden="true" />
              <div>
                <div className="g-cap-head">
                  <span className="g-cap-index">01</span>
                  <span className="g-cap-index">PERSISTENCE</span>
                </div>
                <h3 className="g-cap-title">
                  Offline-First React &amp; TypeScript
                </h3>
                <p className="g-cap-desc">
                  Fast local-first interfaces with Dexie.js IndexedDB persistence, data visualization, and installable mobile ergonomics.
                </p>
              </div>

              <div className="g-cap-metric-row">
                <span className="g-cap-metric-val">0ms</span>
                <span className="g-cap-metric-label">Local state latency with IndexedDB &amp; offline PWA caching</span>
              </div>

              <div className="g-cap-footer">
                <div className="g-cap-chips">
                  <span className="g-cap-chip">React 19</span>
                  <span className="g-cap-chip">TypeScript</span>
                  <span className="g-cap-chip">Dexie.js</span>
                  <span className="g-cap-chip">Recharts</span>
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
              <div>
                <div className="g-cap-head">
                  <span className="g-cap-index">02</span>
                  <span className="g-cap-index">INTERFACE</span>
                </div>
                <h3 className="g-cap-title">
                  Design Systems &amp; Client State
                </h3>
                <p className="g-cap-desc">
                  Scalable Tailwind tokens, reactive Zustand stores, Leaflet interactive maps, and responsive multi-role UI flows.
                </p>
              </div>

              <div className="g-cap-metric-row">
                <span className="g-cap-metric-val">UI/UX</span>
                <span className="g-cap-metric-label">Component tokens, camera QR triage &amp; modular routing</span>
              </div>

              <div className="g-cap-footer">
                <div className="g-cap-chips">
                  <span className="g-cap-chip">Tailwind CSS</span>
                  <span className="g-cap-chip">Zustand</span>
                  <span className="g-cap-chip">Leaflet</span>
                  <span className="g-cap-chip">React Router</span>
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
              <div>
                <div className="g-cap-head">
                  <span className="g-cap-index">03</span>
                  <span className="g-cap-index">WEBGL &amp; 3D</span>
                </div>
                <h3 className="g-cap-title">
                  Three.js Shaders &amp; 3D UI
                </h3>
                <p className="g-cap-desc">
                  Scroll-driven GLB product showcases, GLSL lighting, and Lenis motion engineered so interactive pages stay crisp at 60fps.
                </p>
              </div>

              <div className="g-cap-metric-row">
                <span className="g-cap-metric-val">60fps</span>
                <span className="g-cap-metric-label">Custom fragment shaders, cylinder optics &amp; GPU easing</span>
              </div>

              <div className="g-cap-footer">
                <div className="g-cap-chips">
                  <span className="g-cap-chip">Three.js</span>
                  <span className="g-cap-chip">GLSL</span>
                  <span className="g-cap-chip">GLB 3D</span>
                  <span className="g-cap-chip">Lenis</span>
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
        <div ref={scrimRef} className="g-horiz-exit-scrim" aria-hidden="true" />
      </div>
    </section>
  )
}
