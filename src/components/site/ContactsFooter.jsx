import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROJECTS, SOCIALS } from '../../data/portfolio.js'

gsap.registerPlugin(ScrollTrigger)

const WORDMARK_LETTERS = 'GALXTRIA'.split('')

function formatWitaTime() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Makassar',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date())
  } catch {
    return ''
  }
}

export function ContactsFooter({ onNavigate, onScrollTo }) {
  const footerRef = useRef(null)
  const wordmarkRef = useRef(null)
  const charRefs = useRef([])
  const [hoveredWork, setHoveredWork] = useState(null)
  const [localTime, setLocalTime] = useState(formatWitaTime)

  useEffect(() => {
    const id = window.setInterval(() => {
      setLocalTime(formatWitaTime())
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  useLayoutEffect(() => {
    const footer = footerRef.current
    if (!footer) return undefined

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.g-footer-top > div', {
          y: 28,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.g-footer-top',
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        })

        gsap.fromTo(
          '.g-footer-wordmark',
          { yPercent: 28, opacity: 0.25 },
          {
            yPercent: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: footer,
              start: 'top 75%',
              end: 'bottom bottom',
              scrub: 0.5,
            },
          }
        )
      }, footer)

      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [])

  useEffect(() => {
    const wordmark = wordmarkRef.current
    if (!wordmark) return undefined

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let pointerActive = false
    let targetX = -9999
    let targetY = -9999
    let currentX = -9999
    let currentY = -9999
    let raf = 0

    const applyWave = () => {
      raf = 0
      if (pointerActive) {
        currentX += (targetX - currentX) * 0.2
        currentY += (targetY - currentY) * 0.2
      }

      let keepRunning = false
      for (let i = 0; i < WORDMARK_LETTERS.length; i += 1) {
        const el = charRefs.current[i]
        if (!el) continue
        if (!pointerActive || reducedMotion) {
          el.style.transform = ''
          el.style.setProperty('--fglow', '0')
          continue
        }

        const r = el.getBoundingClientRect()
        const cx = r.left + r.width * 0.5
        const cy = r.top + r.height * 0.5
        const dx = currentX - cx
        const dy = currentY - cy
        const dist = Math.hypot(dx, dy)
        const radius = Math.max(240, window.innerWidth * 0.2)
        const prox = Math.max(0, Math.min(1, 1 - dist / radius))
        const ease = prox * prox * (3 - 2 * prox)
        const liftY = -20 * ease
        const scale = 1 + 0.08 * ease
        el.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`
        el.style.setProperty('--fglow', ease.toFixed(3))
        if (Math.abs(targetX - currentX) > 0.6 || Math.abs(targetY - currentY) > 0.6) {
          keepRunning = true
        }
      }

      if (keepRunning && pointerActive && !reducedMotion) {
        raf = requestAnimationFrame(applyWave)
      }
    }

    const onMove = (e) => {
      if (reducedMotion) return
      const rect = wordmark.getBoundingClientRect()
      const near = e.clientY >= rect.top - 100 && e.clientY <= rect.bottom + 40
      pointerActive = near
      targetX = e.clientX
      targetY = e.clientY
      if (currentX < -9000) {
        currentX = targetX
        currentY = targetY
      }
      if (!raf) raf = requestAnimationFrame(applyWave)
    }

    const onLeave = () => {
      pointerActive = false
      if (!raf) raf = requestAnimationFrame(applyWave)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [])

  const scrollOrGo = (hash) => {
    if (onScrollTo) {
      onScrollTo(hash)
    } else {
      onNavigate('/')
    }
  }

  return (
    <footer ref={footerRef} className="g-footer">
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
                <span>Capabilities</span>
                <span className="g-footer-link-arrow" aria-hidden="true">↗</span>
              </button>
            </li>
            <li>
              <button type="button" onClick={() => scrollOrGo('#journey')}>
                <span>Experience &amp; Study</span>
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
        <span className="g-footer-clock">
          {localTime ? `Bali — ${localTime} WITA` : 'Frontend Developer'}
        </span>
      </div>

      <div ref={wordmarkRef} className="g-footer-wordmark" aria-hidden="true">
        {WORDMARK_LETTERS.map((ch, idx) => (
          <span
            key={`${ch}-${idx}`}
            ref={(el) => {
              charRefs.current[idx] = el
            }}
            className="g-footer-char"
          >
            {ch}
          </span>
        ))}
      </div>
    </footer>
  )
}
