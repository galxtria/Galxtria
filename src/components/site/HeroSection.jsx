import { useEffect, useRef } from 'react'
import { Label } from './TextReveal.jsx'

export function HeroSection() {
  const heroRef = useRef(null)

  useEffect(() => {
    const reveal = () => {
      heroRef.current?.querySelectorAll('.blur-anim, .split').forEach((node, index) => {
        node.style.setProperty('--anim-delay', `${index * 0.22}s`)
        node.classList.add('is-visible')
      })
    }

    if (document.body.dataset.preloading === 'true') {
      const mo = new MutationObserver(() => {
        if (document.body.dataset.preloading !== 'true') {
          mo.disconnect()
          reveal()
        }
      })
      mo.observe(document.body, { attributes: true, attributeFilter: ['data-preloading'] })
      return () => mo.disconnect()
    }

    const timer = window.setTimeout(reveal, 180)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <section className="mono-hero" ref={heroRef}>
      <div className="mono-hero-top">
        <span className="mono-meta mono-label-muted blur-anim" data-delay={0.1}>
          00 · Monochrome Index
        </span>
        <Label as="p" anim="blur" delay={0.3} className="mono-meta mono-hero-role">
          Frontend Developer · Motion
        </Label>
      </div>

      <div className="mono-hero-bottom">
        <Label as="h1" size={60} anim="blur" delay={0.2} className="mono-hero-name">
          Galxtria
        </Label>
        <span className="mono-meta mono-hero-scroll blur-anim" data-delay={0.45}>
          8.6705° S · 115.2126° E — Scroll
        </span>
      </div>
    </section>
  )
}
