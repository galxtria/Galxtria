import { useEffect, useRef } from 'react'

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smoothstep01 = (v) => v * v * (3 - 2 * v)

export function HeroPortalSection({ onEnterWork }) {
  const wrapRef = useRef(null)
  const cardRef = useRef(null)
  const loupeRef = useRef(null)
  const capsuleRef = useRef(null)
  const capsuleTextRef = useRef(null)
  const darkBackingRef = useRef(null)
  const centerStageRef = useRef(null)
  const backdropRef = useRef(null)
  const wordmarkRef = useRef(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const backdrop = backdropRef.current
    if (!wrap || !backdrop) return undefined

    const onStagePointer = (e) => {
      const r = wrap.getBoundingClientRect()
      const px = ((e.clientX - r.left) / Math.max(r.width, 1)) * 100
      const py = (e.clientY / Math.max(window.innerHeight, 1)) * 100
      backdrop.style.setProperty('--hx', `${px.toFixed(1)}%`)
      backdrop.style.setProperty('--hy', `${py.toFixed(1)}%`)
    }
    wrap.addEventListener('pointermove', onStagePointer, { passive: true })
    return () => wrap.removeEventListener('pointermove', onStagePointer)
  }, [])

  useEffect(() => {
    const card = cardRef.current
    const loupe = loupeRef.current
    if (!card || !loupe) return undefined

    let tiltX = 0
    let tiltY = 0
    let targetTiltX = 0
    let targetTiltY = 0
    let active = false
    let raf = 0

    const animateCard = () => {
      tiltX += (targetTiltX - tiltX) * 0.12
      tiltY += (targetTiltY - tiltY) * 0.12
      card.style.transform = `perspective(900px) rotate(-2.5deg) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`
      if (active || Math.abs(targetTiltX - tiltX) > 0.02 || Math.abs(targetTiltY - tiltY) > 0.02) {
        raf = requestAnimationFrame(animateCard)
      } else {
        raf = 0
      }
    }

    const onMove = (e) => {
      const r = card.getBoundingClientRect()
      const px = ((e.clientX - r.left) / r.width) * 100
      const py = ((e.clientY - r.top) / r.height) * 100
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1
      targetTiltY = nx * 7.5
      targetTiltX = -ny * 7.5
      loupe.style.setProperty('--lx', `${px.toFixed(1)}%`)
      loupe.style.setProperty('--ly', `${py.toFixed(1)}%`)
      loupe.style.setProperty('--loupe-r', '78px')
      active = true
      if (!raf) raf = requestAnimationFrame(animateCard)
    }

    const onLeave = () => {
      active = false
      targetTiltX = 0
      targetTiltY = 0
      loupe.style.setProperty('--loupe-r', '0px')
      if (!raf) raf = requestAnimationFrame(animateCard)
    }

    card.style.transform = 'perspective(900px) rotate(-2.5deg)'
    card.addEventListener('pointermove', onMove, { passive: true })
    card.addEventListener('pointerleave', onLeave)

    return () => {
      card.removeEventListener('pointermove', onMove)
      card.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Reference-matched Portal Capsule: lifts capsule into center while GALXTRIA spreads outward, then scales into 100vw obsidian portal
  useEffect(() => {
    const wrap = wrapRef.current
    const capsule = capsuleRef.current
    const capsuleText = capsuleTextRef.current
    const darkBacking = darkBackingRef.current
    const centerStage = centerStageRef.current
    const backdrop = backdropRef.current
    const wordmark = wordmarkRef.current
    if (!wrap || !capsule || !darkBacking) return undefined

    let raf = 0

    const update = () => {
      raf = 0
      const rect = wrap.getBoundingClientRect()
      const vh = Math.max(window.innerHeight, 1)
      const vw = Math.max(window.innerWidth, 1)
      const maxTravel = Math.max(rect.height - vh, 1)
      const scrolled = Math.max(0, -rect.top)
      const p = clamp01(scrolled / maxTravel)

      // 1) Upper portrait rises gently & clears before capsule reaches center
      const stageFade = smoothstep01(clamp01(p / 0.34))
      if (centerStage) {
        centerStage.style.opacity = String(1 - stageFade)
        centerStage.style.transform = `translate3d(0, ${(-stageFade * 68).toFixed(1)}px, 0) scale(${(1 - stageFade * 0.06).toFixed(4)})`
      }
      if (backdrop) {
        backdrop.style.opacity = String(1 - stageFade)
      }

      // 2) Giant GALXTRIA wordmark glides slightly upward and widens around the portal mouth (0:07.25 - 0:07.75 in reel)
      if (wordmark) {
        const wUp = smoothstep01(clamp01(p / 0.55))
        const wFade = smoothstep01(clamp01((p - 0.58) / 0.2))
        const wScale = 1 + wUp * 0.14
        wordmark.style.opacity = String(1 - wFade)
        wordmark.style.transform = `translate3d(0, ${(-wUp * vh * 0.18).toFixed(1)}px, 0) scale(${wScale.toFixed(4)})`
      }

      // 3) Capsule glides up to viewport center first (0..0.28), then zooms radially to fill screen (0.22..0.86)
      const liftP = smoothstep01(clamp01(p / 0.32))
      const liftY = -liftP * (vh * 0.36)
      const zoomNorm = clamp01((p - 0.2) / 0.65)
      const portalEase = Math.pow(smoothstep01(zoomNorm), 2.05)
      const maxScale = Math.max(vw / 44, vh / 86) * 1.45
      const scale = 1 + portalEase * (maxScale - 1)
      const radiusPx = Math.max(0, 999 * (1 - clamp01(portalEase * 2.2)))

      capsule.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
      capsule.style.borderRadius = `${radiusPx.toFixed(0)}px`
      capsule.style.boxShadow =
        p > 0.18 ? 'none' : '0 0 0 5px rgba(241, 242, 244, 0.78)'

      if (capsuleText) {
        capsuleText.style.opacity = String(1 - smoothstep01(clamp01((p - 0.18) / 0.16)))
      }

      // Lock solid obsidian right as capsule finishes covering viewport corners
      const backingOpacity = smoothstep01(clamp01((p - 0.78) / 0.14))
      darkBacking.style.opacity = String(backingOpacity)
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
    <section ref={wrapRef} className="g-hero-portal-wrap">
      <div className="g-hero-sticky">
        <div
          ref={darkBackingRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: '#000000',
            opacity: 0,
            zIndex: 20,
            pointerEvents: 'none',
          }}
        />

        <div ref={backdropRef} className="g-hero-backdrop-optics" aria-hidden="true">
          <div className="g-hero-halo" />
          <div className="g-hero-datum-line" />
          <svg viewBox="0 0 600 600" className="g-hero-orbital-svg">
            <circle cx="300" cy="300" r="245" stroke="rgba(17, 18, 20, 0.06)" strokeWidth="1" fill="none" />
            <circle cx="300" cy="300" r="196" stroke="rgba(17, 18, 20, 0.045)" strokeWidth="1" strokeDasharray="3 7" fill="none" />
            <line x1="300" y1="44" x2="300" y2="62" stroke="rgba(17, 18, 20, 0.16)" strokeWidth="1" />
            <line x1="300" y1="538" x2="300" y2="556" stroke="rgba(17, 18, 20, 0.16)" strokeWidth="1" />
          </svg>
          <span className="g-hero-cross g-hero-cross-tl">+</span>
          <span className="g-hero-cross g-hero-cross-tr">+</span>
          <span className="g-hero-cross g-hero-cross-bl">+</span>
          <span className="g-hero-cross g-hero-cross-br">+</span>
        </div>

        <div ref={centerStageRef} className="g-hero-center-stage">
          <p className="g-hero-cue">
            Move over portrait to inspect blueprint mesh · Scroll to enter portal
          </p>

          <div
            ref={cardRef}
            className="g-portrait-card"
            data-cursor="loupe"
            aria-label="Interactive monochrome portrait silhouette of Galxtria"
          >
            <div className="g-portrait-studio-bg" aria-hidden="true" />
            <img
              src="/portrait-cutout.png"
              alt="Galxtria studio monochrome portrait"
              className="g-portrait-img"
              draggable={false}
            />
            <div ref={loupeRef} className="g-portrait-loupe-layer" aria-hidden="true">
              <img
                src="/portrait-cutout.png"
                alt=""
                className="g-portrait-loupe-blueprint"
                draggable={false}
              />
              <svg viewBox="0 0 200 200" className="g-portrait-reticle-svg">
                <circle cx="100" cy="100" r="88" stroke="rgba(244,245,246,0.22)" strokeWidth="0.75" fill="none" />
                <circle cx="100" cy="100" r="46" stroke="rgba(244,245,246,0.16)" strokeWidth="0.75" strokeDasharray="3 4" fill="none" />
              </svg>
            </div>
            <div className="g-portrait-corner" aria-hidden="true">
              <span>08.65S / 115.21E</span>
              <span>BLP · 01</span>
            </div>
          </div>

          <div className="g-hero-aside-meta">
            <span className="g-hero-aside-strong">Frontend Developer</span>
            <span>React · TypeScript · WebGL</span>
            <span>Interactive UI &amp; Motion</span>
          </div>
        </div>

        <div className="g-hero-bottom">
          <h1 ref={wordmarkRef} className="g-hero-wordmark">
            Galxtria
          </h1>

          <div className="g-portal-dock">
            <button
              ref={capsuleRef}
              type="button"
              className="g-portal-capsule"
              onClick={onEnterWork}
              data-cursor="enter"
              aria-label="Scroll into curved 3D selected work showcase"
            >
              <span ref={capsuleTextRef} className="g-portal-capsule-text">
                WORK
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
