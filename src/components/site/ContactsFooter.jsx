import { useState } from 'react'
import { PROJECTS, SOCIALS } from '../../data/portfolio.js'

const WORDMARK_LETTERS = 'GALXTRIA'.split('')

export function ContactsFooter({ onNavigate, onScrollTo }) {
  const [hoveredWork, setHoveredWork] = useState(null)
  const [hoveredChar, setHoveredChar] = useState(-1)

  const scrollOrGo = (hash) => {
    if (onScrollTo) {
      onScrollTo(hash)
    } else {
      onNavigate('/')
    }
  }

  return (
    <footer className="g-footer">
      <div className="g-footer-top">
        <div>
          <p className="g-footer-lead">
            Galxtria — engineering responsive React interfaces and interactive web motion.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <a href="mailto:utamapradita5@gmail.com" className="g-footer-cta">
              <span>Start a conversation</span>
              <span className="g-footer-arrow" aria-hidden="true">↗</span>
            </a>
            <button
              type="button"
              className="g-footer-cta g-footer-cta-ghost"
              onClick={() => scrollOrGo(0)}
            >
              <span>Back to top</span>
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>

        <div>
          <p className="g-footer-col-title">Navigation</p>
          <ul className="g-footer-list">
            <li>
              <button type="button" onClick={() => scrollOrGo('#work')}>
                <span>Curved 3D Work</span>
                <span className="g-footer-link-arrow" aria-hidden="true">↗</span>
              </button>
            </li>
            <li>
              <button type="button" onClick={() => scrollOrGo('#capabilities')}>
                <span>Capabilities &amp; Experience</span>
                <span className="g-footer-link-arrow" aria-hidden="true">↗</span>
              </button>
            </li>
            <li>
              <button type="button" onClick={() => scrollOrGo('#contact')}>
                <span>Contact</span>
                <span className="g-footer-link-arrow" aria-hidden="true">↗</span>
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('/cookie-policy')}>
                <span>Cookie Policy</span>
                <span className="g-footer-link-arrow" aria-hidden="true">↗</span>
              </button>
            </li>
          </ul>
        </div>

        <div>
          <p className="g-footer-col-title">
            Selected Work{' '}
            {hoveredWork !== null && (
              <span className="g-footer-work-idx">
                — {String(hoveredWork + 1).padStart(2, '0')}
              </span>
            )}
          </p>
          <ul className="g-footer-list">
            {PROJECTS.map((p, idx) => (
              <li key={p.slug}>
                <button
                  type="button"
                  onMouseEnter={() => setHoveredWork(idx)}
                  onMouseLeave={() => setHoveredWork(null)}
                  onClick={() => onNavigate(`/projects/${p.slug}`)}
                >
                  <span>{p.short}</span>
                  <span className="g-footer-work-year">{p.year}</span>
                  <span className="g-footer-link-arrow" aria-hidden="true">↗</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="g-footer-col-title">Say Hello</p>
          <ul className="g-footer-list">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target={s.href.startsWith('http') ? '_blank' : undefined}
                  rel={s.href.startsWith('http') ? 'noreferrer' : undefined}
                >
                  <span>{s.label}</span>
                  <span className="g-footer-link-arrow" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="g-footer-legal">
        <span>© {new Date().getFullYear()} Galxtria</span>
        <span>Frontend Developer</span>
      </div>

      <div className="g-footer-wordmark" aria-hidden="true">
        {WORDMARK_LETTERS.map((ch, idx) => {
          const dist = hoveredChar < 0 ? 99 : Math.abs(hoveredChar - idx)
          const lift = dist === 0 ? -18 : dist === 1 ? -9 : dist === 2 ? -3 : 0
          const scaleY = dist === 0 ? 1.12 : dist === 1 ? 1.05 : 1
          return (
            <span
              key={`${ch}-${idx}`}
              className="g-footer-char"
              onMouseEnter={() => setHoveredChar(idx)}
              onMouseLeave={() => setHoveredChar(-1)}
              style={{
                transform: `translate3d(0, ${lift}px, 0) scaleY(${scaleY})`,
              }}
            >
              {ch}
            </span>
          )
        })}
      </div>
    </footer>
  )
}
