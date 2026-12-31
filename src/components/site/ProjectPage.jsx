import { ContactsFooter } from './ContactsFooter.jsx'
import { LiveCoverCanvas } from './LiveCoverCanvas.jsx'

export function ProjectPage({ project, onNavigate }) {
  if (!project) {
    return (
      <div className="g-subpage">
        <div className="g-subpage-inner">
          <button type="button" className="g-back-btn" onClick={() => onNavigate('/')}>
            ← Back to portfolio
          </button>
          <h1 className="g-project-h1">Project not found</h1>
        </div>
      </div>
    )
  }

  return (
    <article>
      <div className="g-subpage">
        <div className="g-subpage-inner">
          <button type="button" className="g-back-btn" onClick={() => onNavigate('/')}>
            ← Back to index
          </button>

          <div className="g-project-header">
            <h1 className="g-project-h1">{project.short}</h1>
            <span className="g-project-meta">
              {project.info} · {project.role} · {project.year}
            </span>
          </div>

          <p className="g-project-tagline">{project.tagline || project.desc.en}</p>

          <div className="g-project-hero-frame">
            <LiveCoverCanvas project={project} />
          </div>

          <div className="g-project-body-grid">
            <div>
              <div className="g-project-section-block">
                <p className="g-project-label">Overview</p>
                <p className="g-project-copy">{project.fullDesc.en}</p>
              </div>

              {project.highlights?.en && (
                <div className="g-project-section-block">
                  <p className="g-project-label">Highlights</p>
                  {project.highlights.en.map((item) => (
                    <p key={item} className="g-project-copy">
                      • {item}
                    </p>
                  ))}
                </div>
              )}

              {project.challenge?.en && (
                <div className="g-project-section-block">
                  <p className="g-project-label">Engineering Note</p>
                  <p className="g-project-copy">{project.challenge.en}</p>
                  {project.learning?.en && (
                    <p className="g-project-copy" style={{ color: 'var(--ink-dark-muted)' }}>
                      {project.learning.en}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div>
              <div className="g-project-section-block">
                <p className="g-project-label">Stack</p>
                <div className="g-cap-chips">
                  {project.tech.map((tech) => (
                    <span key={tech} className="g-cap-chip">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="g-project-section-block" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <p className="g-project-label">Links</p>
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="g-footer-cta"
                    style={{ justifyContent: 'space-between' }}
                  >
                    <span>Visit live site</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="g-footer-cta"
                    style={{ justifyContent: 'space-between' }}
                  >
                    <span>Source on GitHub</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ContactsFooter onNavigate={onNavigate} />
    </article>
  )
}
