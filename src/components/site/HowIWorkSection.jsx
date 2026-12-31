import { useMemo, useState } from 'react'
import { EDUCATION, PROJECTS, SKILLS, WORK_EXPERIENCE } from '../../data/portfolio.js'
import { matchTech } from '../../utils/helpers.js'
import { Label } from './TextReveal.jsx'

export function HowIWorkSection({ onNavigate }) {
  const [activeSkill, setActiveSkill] = useState(null)

  const flatGroups = useMemo(
    () =>
      SKILLS.map((g) => ({
        title: g.group.en,
        items: (g.items || g.subs?.flatMap((s) => s.items) || []).map((item) => {
          const usedIn = PROJECTS.filter((p) => p.tech.some((t) => matchTech(item.name, t)))
          return { ...item, usedIn }
        }),
      })),
    []
  )

  const timeline = useMemo(
    () => [
      ...WORK_EXPERIENCE.map((w) => ({
        id: w.id,
        kind: w.badge?.en || 'Work',
        role: typeof w.role === 'string' ? w.role : w.role.en,
        place: w.place,
        period: w.period,
        desc: w.desc.en,
        current: /present/i.test(w.period),
      })),
      ...EDUCATION.map((e) => ({
        id: e.id,
        kind: e.badge?.en || 'Vocational',
        role: typeof e.role === 'string' ? e.role : e.role.en,
        place: e.place,
        period: e.period,
        desc: e.desc.en,
        current: /present/i.test(e.period),
      })),
    ],
    []
  )

  const selectedObj = useMemo(() => {
    if (!activeSkill) return null
    for (const g of flatGroups) {
      const found = g.items.find((item) => item.name === activeSkill)
      if (found) return found
    }
    return null
  }, [activeSkill, flatGroups])

  return (
    <section className="mono-craft">
      <div className="mono-craft-lead-wrap">
        <Label as="p" size={30} anim="split" className="mono-craft-lead">
          From offline-first React PWAs to full-stack Laravel platforms, I care about clarity under the surface—clean state, crisp interaction, and zero bloat.
        </Label>
      </div>

      <div className="mono-background-band">
        <div className="mono-band-header">
          <span className="mono-meta mono-label-muted">01B · Background & Toolkit</span>
          <span className="mono-meta mono-label-muted">2021 — Present · Bali, ID</span>
        </div>

        <div className="mono-band-grid">
          <div className="mono-band-col">
            <div className="mono-band-top">
              <p className="mono-meta mono-band-heading">Experience & Study</p>
              <span className="mono-meta mono-band-count">0{timeline.length}</span>
            </div>

            <div className="mono-timeline">
              {timeline.map((item) => (
                <div key={item.id} className={`mono-exp-row${item.current ? ' is-current' : ''}`}>
                  <span className="mono-exp-dot" aria-hidden="true" />
                  <div className="mono-exp-main">
                    <div className="mono-exp-head">
                      <span className="mono-exp-role">{item.role}</span>
                      <span className="mono-meta mono-exp-badge">{item.kind}</span>
                    </div>
                    <div className="mono-exp-sub">
                      <span className="mono-exp-place">{item.place}</span>
                      <span className="mono-meta mono-exp-period">{item.period}</span>
                    </div>
                    <p className="mono-exp-desc">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mono-band-col">
            <div className="mono-band-top">
              <p className="mono-meta mono-band-heading">Core Stack</p>
              <div className="mono-stack-legend">
                <span className="mono-meta">
                  <i className="mono-dot is-solid" /> Core
                </span>
                <span className="mono-meta">
                  <i className="mono-dot" /> Familiar
                </span>
              </div>
            </div>

            <div className="mono-stack-groups">
              {flatGroups.map((group) => (
                <div key={group.title} className="mono-stack-group">
                  <p className="mono-meta mono-stack-group-title">{group.title}</p>
                  <div className="mono-stack-chips">
                    {group.items.map((skill) => {
                      const isActive = activeSkill === skill.name
                      return (
                        <button
                          key={skill.name}
                          type="button"
                          onMouseEnter={() => setActiveSkill(skill.name)}
                          onFocus={() => setActiveSkill(skill.name)}
                          onClick={() => setActiveSkill((prev) => (prev === skill.name ? null : skill.name))}
                          className={`mono-chip${skill.core ? ' is-core' : ''}${isActive ? ' is-selected' : ''}`}
                        >
                          <i className={`mono-dot${skill.core ? ' is-solid' : ''}`} aria-hidden="true" />
                          <span>{skill.name}</span>
                          {skill.usedIn.length > 0 && (
                            <sup className="mono-chip-count">{skill.usedIn.length}</sup>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mono-stack-tracer" aria-live="polite">
              {selectedObj ? (
                selectedObj.usedIn.length > 0 ? (
                  <div className="mono-tracer-row">
                    <span className="mono-meta mono-label-muted">
                      {selectedObj.name} · Shipped in
                    </span>
                    <div className="mono-tracer-links">
                      {selectedObj.usedIn.map((proj) => (
                        <a
                          key={proj.slug}
                          href={`/projects/${proj.slug}`}
                          className="mono-meta mono-tracer-link"
                          onClick={(e) => {
                            if (onNavigate) {
                              e.preventDefault()
                              onNavigate(`/projects/${proj.slug}`)
                            }
                          }}
                        >
                          {proj.short} ↗
                        </a>
                      ))}
                    </div>
                  </div>
                ) : (
                  <span className="mono-meta mono-label-muted">
                    {selectedObj.name} · Daily workflow & environment
                  </span>
                )
              ) : (
                <span className="mono-meta mono-label-muted">
                  Hover or select any stack item to inspect linked builds
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
