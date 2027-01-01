import { useEffect, useRef, useState } from 'react'
import { SOCIALS } from '../../data/portfolio.js'

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smoothstep01 = (v) => v * v * (3 - 2 * v)

export function ContactBlurSection() {
  const wrapRef = useRef(null)
  const frameRef = useRef(null)
  const frameImgRef = useRef(null)
  const leftWordRef = useRef(null)
  const rightWordRef = useRef(null)
  const veilRef = useRef(null)
  const panelRef = useRef(null)
  const [copied, setCopied] = useState(false)

  const onVeilPointerMove = (e) => {
    const veil = veilRef.current
    if (!veil) return
    const r = veil.getBoundingClientRect()
    veil.style.setProperty('--cx', `${(e.clientX - r.left).toFixed(0)}px`)
    veil.style.setProperty('--cy', `${(e.clientY - r.top).toFixed(0)}px`)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText('utamapradita5@gmail.com')
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = 'mailto:utamapradita5@gmail.com'
    }
  }

  useEffect(() => {
    const wrap = wrapRef.current
    const frame = frameRef.current
    const frameImg = frameImgRef.current
    const leftWord = leftWordRef.current
    const rightWord = rightWordRef.current
    const veil = veilRef.current
    const panel = panelRef.current
    if (!wrap || !frame || !veil) return undefined

    let raf = 0

    const update = () => {
      raf = 0
      const rect = wrap.getBoundingClientRect()
      const vh = Math.max(window.innerHeight, 1)
      const vw = Math.max(window.innerWidth, 1)
      const travel = Math.max(rect.height - vh, 1)
      const p = clamp01(-rect.top / travel)

      // Stage 1: Center studio frame enters gracefully behind READY TO / BUILD? and lingers clearly before expanding
      const introScale = 0.56 + smoothstep01(clamp01(p / 0.18)) * 0.44
      const expandP = smoothstep01(clamp01((p - 0.24) / 0.42))
      const baseW = Math.min(460, Math.max(240, vw * 0.34))
      const baseH = baseW * (10 / 16)
      const scaleNeeded = Math.max(vw / baseW, vh / baseH) * 1.12
      const s = introScale + expandP * (scaleNeeded - introScale)
      const radius = Math.max(0, 12 * (1 - expandP * 1.6))

      frame.style.transform = `scale(${s.toFixed(3)})`
      frame.style.borderRadius = `${radius.toFixed(1)}px`

      // Progressive atmospheric fade into pre-blurred photo layer (pure GPU opacity)
      if (frameImg) {
        frameImg.style.opacity = String(smoothstep01(clamp01(expandP * 1.15)))
      }

      // Flanking words glide out beside the crisp frame, then split outward cleanly as image zooms edge-to-edge
      if (leftWord && rightWord) {
        const appear = smoothstep01(clamp01((p - 0.04) / 0.16))
        const splitOut = smoothstep01(clamp01((p - 0.28) / 0.22))
        const offsetL = (1 - appear) * 52 - splitOut * 140
        const offsetR = -(1 - appear) * 52 + splitOut * 140
        const alpha = appear * (1 - splitOut)
        leftWord.style.transform = `translate3d(${offsetL.toFixed(1)}px, 0, 0)`
        rightWord.style.transform = `translate3d(${offsetR.toFixed(1)}px, 0, 0)`
        leftWord.style.opacity = String(alpha)
        rightWord.style.opacity = String(alpha)
      }

      const veilP = smoothstep01(clamp01((p - 0.48) / 0.26))
      veil.style.opacity = String(veilP)
      veil.style.pointerEvents = veilP > 0.35 ? 'auto' : 'none'
      if (panel) {
        panel.style.transform = `translate3d(0, ${((1 - veilP) * 28).toFixed(1)}px, 0) scale(${(0.95 + 0.05 * veilP).toFixed(4)})`
      }
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section id="contact" ref={wrapRef} className="g-contact-wrap g-dark">
      <div className="g-contact-sticky">
        <div className="g-contact-split-row">
          <span ref={leftWordRef} className="g-contact-side-word">
            Ready to
          </span>

          <div ref={frameRef} className="g-contact-frame">
            <img
              src="/contact-studio.jpg"
              alt="Minimalist obsidian and brushed aluminum developer workspace"
              className="g-contact-frame-bg"
              loading="lazy"
              decoding="async"
            />
            <img
              ref={frameImgRef}
              src="/contact-studio.jpg"
              alt=""
              aria-hidden="true"
              className="g-contact-frame-bg g-contact-frame-bg-blur"
              style={{ opacity: 0 }}
              loading="lazy"
              decoding="async"
            />
          </div>

          <span ref={rightWordRef} className="g-contact-side-word">
            Build?
          </span>
        </div>

        <div
          ref={veilRef}
          className="g-contact-blur-veil"
          style={{ opacity: 0 }}
          onPointerMove={onVeilPointerMove}
        >
          <div className="g-contact-veil-glow" aria-hidden="true" />
          <div ref={panelRef} className="g-contact-panel">
            <div className="g-contact-panel-top">
              <span className="g-contact-tag">Direct Inquiry</span>
              <span className="g-contact-tag">GMT+8 · Remote Ready</span>
            </div>
            <h2 className="g-contact-heading">Get in touch</h2>

            <div className="g-contact-grid">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
                <p className="g-contact-copy">
                  Open for Frontend Developer collaborations, interactive React products, and 3D WebGL interfaces.
                </p>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="g-contact-email-btn"
                    onClick={handleCopy}
                    data-cursor="copy"
                  >
                    <span>{copied ? 'Copied to clipboard' : 'utamapradita5@gmail.com'}</span>
                  </button>
                  <a
                    href="mailto:utamapradita5@gmail.com"
                    className="g-curved-btn g-curved-btn-ghost"
                  >
                    Open Mail ↗
                  </a>
                </div>
              </div>

              <div className="g-contact-links-col">
                {SOCIALS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
                <a href="/cv.pdf" target="_blank" rel="noreferrer">
                  <span>Resume / CV</span>
                  <span aria-hidden="true">PDF</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
