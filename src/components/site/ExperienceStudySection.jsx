import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EDUCATION, WORK_EXPERIENCE } from '../../data/portfolio.js'

gsap.registerPlugin(ScrollTrigger)

function parseMilestoneMeta(period = '') {
  const years = period.match(/\d{4}/g) || []
  const isPresent = /present/i.test(period)
  const startYear = years.length ? parseInt(years[0], 10) : 2026
  const endYear = years.length ? parseInt(years[years.length - 1], 10) : startYear
  const displayYear = isPresent || endYear - startYear >= 2 ? String(startYear) : String(endYear)
  const sortOrder = startYear * 100 + (isPresent ? 50 : endYear % 100)
  return { displayYear, sortOrder, isPresent }
}

export function ExperienceStudySection() {
  const sectionRef = useRef(null)
  const portalRef = useRef(null)
  const listRef = useRef(null)

  const [trackFilter, setTrackFilter] = useState('all')
  const [hoveredId, setHoveredId] = useState(null)
  const [pinnedId, setPinnedId] = useState(null)

  const allMilestones = useMemo(() => {
    const exp = WORK_EXPERIENCE.map((item) => {
      const meta = parseMilestoneMeta(item.period)
      return {
        ...item,
        ...meta,
        track: 'experience',
        trackLabel: 'Experience',
        roleText: typeof item.role === 'string' ? item.role : item.role.en,
        descText: typeof item.desc === 'string' ? item.desc : item.desc.en,
      }
    })

    const edu = EDUCATION.map((item) => {
      const meta = parseMilestoneMeta(item.period)
      return {
        ...item,
        ...meta,
        track: 'study',
        trackLabel: 'Study',
        roleText: typeof item.role === 'string' ? item.role : item.role.en,
        descText: typeof item.desc === 'string' ? item.desc : item.desc.en,
      }
    })

    return [...exp, ...edu].sort((a, b) => b.sortOrder - a.sortOrder)
  }, [])

  const visibleMilestones = useMemo(() => {
    const base =
      trackFilter === 'all'
        ? allMilestones
        : allMilestones.filter((m) => m.track === trackFilter)

    const count = base.length
    return base.map((item, idx) => {
      // Descending display order (2026 top -> 2021 bottom) creates a diagonal ascending silhouette '/'
      const elevRatio = count > 1 ? (count - 1 - idx) / (count - 1) : 1
      return {
        ...item,
        elevRatio,
        stepNum: String(count - idx).padStart(2, '0'),
      }
    })
  }, [allMilestones, trackFilter])

  useLayoutEffect(() => {
    const section = sectionRef.current
    const portal = portalRef.current
    const list = listRef.current
    if (!section || !portal) return undefined

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // 1) Cohesive Light -> Obsidian Aperture opening smoothly over receding Capabilities
        gsap.fromTo(
          portal,
          { clipPath: 'inset(0px 7.5vw 0px 7.5vw round 34px)' },
          {
            clipPath: 'inset(0px 0vw 0px 0vw round 0px)',
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 98%',
              end: 'top 22%',
              scrub: 0.35,
            },
          }
        )

        // 2) Architectural ascending step-bars draw outward in clean stagger on scroll entrance
        if (list) {
          gsap.from('.g-tier-rule-fill', {
            scaleX: 0,
            duration: 0.85,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: list,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          })

          gsap.from('.g-tier-content', {
            x: -16,
            opacity: 0,
            duration: 0.65,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: list,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          })
        }
      }, section)

      return () => ctx.revert()
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      portal.style.clipPath = 'inset(0px 0vw 0px 0vw round 0px)'
    })

    return () => mm.revert()
  }, [trackFilter, visibleMilestones.length])

  const onTierPointerMove = (e) => {
    const target = e.currentTarget
    const r = target.getBoundingClientRect()
    target.style.setProperty('--jx', `${(e.clientX - r.left).toFixed(0)}px`)
    target.style.setProperty('--jy', `${(e.clientY - r.top).toFixed(0)}px`)
  }

  const activeId = hoveredId ?? pinnedId

  return (
    <section id="journey" ref={sectionRef} className="g-journey-section g-dark">
      <div ref={portalRef} className="g-journey-portal-shell">
        <div className="g-journey-portal-rim" aria-hidden="true" />

        <div className="g-vjourney-inner">
          <header className="g-journey-header">
            <h2 className="g-journey-title">Experience &amp; Study</h2>

            <div className="g-roadmap-controls" role="tablist" aria-label="Filter roadmap track">
              {[
                { id: 'all', label: 'All' },
                { id: 'experience', label: 'Experience' },
                { id: 'study', label: 'Study' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={trackFilter === tab.id}
                  className={`g-roadmap-tab${trackFilter === tab.id ? ' is-active' : ''}`}
                  onClick={() => {
                    setTrackFilter(tab.id)
                    setHoveredId(null)
                    setPinnedId(null)
                    requestAnimationFrame(() => ScrollTrigger.refresh())
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </header>

          <div ref={listRef} className={`g-tiers-list${activeId ? ' has-active' : ''}`}>
            {visibleMilestones.map((m) => {
              const isOpen = hoveredId === m.id || pinnedId === m.id
              return (
                <div
                  key={m.id}
                  className={`g-tier${isOpen ? ' is-open' : ''}${m.isPresent ? ' is-current' : ''}`}
                  style={{ '--elev': m.elevRatio.toFixed(3) }}
                  onMouseEnter={() => setHoveredId(m.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === m.id ? null : prev))}
                  onPointerMove={onTierPointerMove}
                >
                  <button
                    type="button"
                    className="g-tier-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setPinnedId((prev) => (prev === m.id ? null : m.id))}
                  >
                    <div className="g-tier-axis">
                      <span className="g-tier-year">{m.displayYear}</span>
                      <span className="g-tier-rule" aria-hidden="true">
                        <span className="g-tier-rule-fill" />
                        <span className="g-tier-rule-tip" />
                      </span>
                    </div>

                    <div className="g-tier-content">
                      <div className="g-tier-head">
                        <h3 className="g-tier-role">{m.roleText}</h3>
                        <div className="g-tier-meta-right">
                          <span className={`g-tier-badge${m.isPresent ? ' is-present' : ''}`}>
                            {m.trackLabel}
                          </span>
                          <span className="g-tier-cue" aria-hidden="true">
                            +
                          </span>
                        </div>
                      </div>

                      <div className="g-tier-drawer">
                        <div className="g-tier-drawer-inner">
                          <div className="g-tier-card">
                            <div className="g-tier-card-spotlight" aria-hidden="true" />
                            <div className="g-tier-card-top">
                              <span className="g-tier-card-place">{m.place}</span>
                              <span className="g-tier-card-period">{m.period}</span>
                            </div>
                            <p className="g-tier-card-desc">{m.descText}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
