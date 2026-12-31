import { useEffect, useMemo, useRef } from 'react'
import { EDUCATION, SKILLS, WORK_EXPERIENCE } from '../../data/portfolio.js'

const clamp01 = (v) => Math.max(0, Math.min(1, v))

export function HorizontalCapabilitiesSection({ projects, onNavigate }) {
  const wrapRef = useRef(null)
  const stickyRef = useRef(null)
  const trackRef = useRef(null)
  const titleRef = useRef(null)

  const timeline = useMemo(
    () => [
      ...WORK_EXPERIENCE.map((w) => ({
        id: w.id,
        role: typeof w.role === 'string' ? w.role : w.role.en,
        place: w.place,
        period: w.period,
        active: /present/i.test(w.period),
        kind: 'Work',
      })),
      ...EDUCATION.map((e) => ({
        id: e.id,
        role: typeof e.role === 'string' ? e.role : e.role.en,
        place: e.place,
        period: e.period,
        active: /present/i.test(e.period),
        kind: 'Study',
      })),
    ],
    []
  )

  const coreSkills = useMemo(
    () =>
      SKILLS.flatMap((g) => g.items || g.subs?.flatMap((s) => s.items) || [])
        .filter((s) => s.core)
        .slice(0, 7),
    []
  )

  useEffect(() => {
    const wrap = wrapRef.current
    const sticky = stickyRef.current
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
        running = false
        return
      }

      const dx = targetX - currentX
      currentX += dx * 0.14
      track.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`

      if (Math.abs(dx) > 0.35) {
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
        return
      }
      const rect = wrap.getBoundingClientRect()
      const vh = Math.max(window.innerHeight, 1)
      const travel = Math.max(rect.height - vh, 1)
      const p = clamp01(-rect.top / travel)

      const startPad = Math.min(window.innerWidth * 0.14, 180)
      const maxTranslate = Math.max(track.scrollWidth - sticky.clientWidth + 80 + startPad, 0)
      targetX = startPad - p * maxTranslate

      if (title) {
        const titleScale = 1 - p * 0.06
        const titleShift = -p * 72
        title.style.transform = `translate3d(${titleShift.toFixed(1)}px, 0, 0) scale(${titleScale.toFixed(4)})`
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
    card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`)
    card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`)
  }

  const pMoney = projects.find((p) => p.slug === 'moneytrackerv2')
  const pKost = projects.find((p) => p.slug === 'kosthub-web')
  const pTamiang = projects.find((p) => p.slug === 'tamiang-keyboard')

  return (
    <section id="capabilities" ref={wrapRef} className="g-horiz-wrap">
      <div ref={stickyRef} className="g-horiz-sticky">
        <h2 ref={titleRef} className="g-horiz-backdrop-title" aria-hidden="true">
          Capabilities
        </h2>

        <div ref={trackRef} className="g-horiz-track">
          <article className="g-cap-card" onPointerMove={onCardPointerMove}>
            <div className="g-cap-spotlight" aria-hidden="true" />
            <div>
              <div className="g-cap-head">
                <span className="g-cap-index">( 01 — 04 )</span>
                <span className="g-cap-index">PWA · REACT</span>
              </div>
              <h3 className="g-cap-title" style={{ marginTop: 18 }}>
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
                  <span>Proof · {pMoney.short}</span>
                  <span aria-hidden="true">↗</span>
                </button>
              )}
            </div>
          </article>

          <article className="g-cap-card" onPointerMove={onCardPointerMove}>
            <div className="g-cap-spotlight" aria-hidden="true" />
            <div>
              <div className="g-cap-head">
                <span className="g-cap-index">( 02 — 04 )</span>
                <span className="g-cap-index">STATE · MAPS</span>
              </div>
              <h3 className="g-cap-title" style={{ marginTop: 18 }}>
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
                  <span>Proof · {pKost.short}</span>
                  <span aria-hidden="true">↗</span>
                </button>
              )}
            </div>
          </article>

          <article className="g-cap-card" onPointerMove={onCardPointerMove}>
            <div className="g-cap-spotlight" aria-hidden="true" />
            <div>
              <div className="g-cap-head">
                <span className="g-cap-index">( 03 — 04 )</span>
                <span className="g-cap-index">WEBGL · 3D UI</span>
              </div>
              <h3 className="g-cap-title" style={{ marginTop: 18 }}>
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
                  <span>Proof · {pTamiang.short}</span>
                  <span aria-hidden="true">↗</span>
                </button>
              )}
            </div>
          </article>

          <article className="g-cap-card g-cap-card-dark" onPointerMove={onCardPointerMove}>
            <div className="g-cap-spotlight" aria-hidden="true" />
            <div>
              <div className="g-cap-head">
                <span className="g-cap-index">( 04 — 04 )</span>
                <span className="g-cap-index">EXPERIENCE · STUDY</span>
              </div>

              <div className="g-exp-timeline" style={{ marginTop: 16 }}>
                {timeline.map((item) => (
                  <div
                    key={item.id}
                    className={`g-exp-node${item.active ? ' is-active' : ''}`}
                  >
                    <span className="g-exp-dot" aria-hidden="true" />
                    <div className="g-exp-card-row">
                      <div className="g-exp-top-line">
                        <span className="g-exp-role">{item.role}</span>
                        <span className={`g-exp-year${item.active ? ' is-live' : ''}`}>
                          {item.period}
                        </span>
                      </div>
                      <div className="g-exp-place-row">
                        <span className="g-exp-place">{item.place}</span>
                        <span className="g-exp-kind">{item.kind}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="g-exp-stack-footer">
              <span className="g-exp-stack-label">CORE FRONTEND STACK</span>
              <div className="g-cap-chips">
                {coreSkills.map((s) => (
                  <span key={s.name} className="g-cap-chip">
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
