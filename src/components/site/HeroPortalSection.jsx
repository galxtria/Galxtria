import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smoothstep01 = (v) => v * v * (3 - 2 * v)

const HERO_WORDMARK = 'GALXTRIA'.split('')

export function HeroPortalSection({ onEnterWork }) {
  const wrapRef = useRef(null)
  const cardRef = useRef(null)
  const sheenRef = useRef(null)
  const loupeRef = useRef(null)
  const cueRef = useRef(null)
  const asideRef = useRef(null)
  const capsuleRef = useRef(null)
  const capsuleTextRef = useRef(null)
  const darkBackingRef = useRef(null)
  const centerStageRef = useRef(null)
  const backdropRef = useRef(null)
  const wordmarkRef = useRef(null)
  const charSlotRefs = useRef([])
  const charInnerRefs = useRef([])

  useLayoutEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return undefined

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const preloading = document.body.dataset.preloading === 'true'
      const delay = preloading ? 2.05 : 0.08
      const ctx = gsap.context(() => {
        gsap.from('.g-portrait-card', {
          opacity: 0,
          duration: 0.9,
          delay,
          ease: 'power2.out',
          clearProps: 'opacity',
        })
        gsap.from('.g-portrait-img', {
          scale: 1.08,
          duration: 1.15,
          delay,
          ease: 'power3.out',
          clearProps: 'transform',
        })
        gsap.from('.g-hero-cue, .g-hero-aside-meta', {
          y: 16,
          opacity: 0,
          duration: 0.8,
          delay: delay + 0.12,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        })
        gsap.from('.g-hero-char-slot', {
          yPercent: 112,
          opacity: 0,
          duration: 0.92,
          delay: delay + 0.04,
          stagger: { each: 0.042, from: 'center' },
          ease: 'power4.out',
          clearProps: 'transform,opacity',
        })
      }, wrap)
      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [])

  // Interactive proximity acoustic wave & metallic sheen across GALXTRIA letters
  useEffect(() => {
    const wordmark = wordmarkRef.current
    if (!wordmark) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined

    let targetX = -9999
    let targetActive = 0
    let smoothActive = 0
    let raf = 0

    const animateChars = () => {
      smoothActive += (targetActive - smoothActive) * 0.14
      const chars = charInnerRefs.current

      chars.forEach((el) => {
        if (!el) return
        const r = el.getBoundingClientRect()
        const cx = r.left + r.width * 0.5
        const dist = Math.abs(targetX - cx)
        const influence = targetX < -1000 ? 0 : Math.exp(-(dist * dist) / (155 * 155)) * smoothActive
        const liftY = -influence * 18
        const stretchY = 1 + influence * 0.1
        const stretchX = 1 + influence * 0.03
        el.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${stretchX.toFixed(4)}, ${stretchY.toFixed(4)})`
        el.style.setProperty('--glow', influence.toFixed(3))
      })

      if (Math.abs(targetActive - smoothActive) > 0.008 || targetActive > 0.01) {
        raf = requestAnimationFrame(animateChars)
      } else {
        chars.forEach((el) => {
          if (!el) return
          el.style.transform = ''
          el.style.setProperty('--glow', '0')
        })
        raf = 0
      }
    }

    const onMove = (e) => {
      targetX = e.clientX
      targetActive = 1
      const r = wordmark.getBoundingClientRect()
      const pct = (((e.clientX - r.left) / Math.max(r.width, 1)) * 100).toFixed(1)
      wordmark.style.setProperty('--wx', `${pct}%`)
      if (!raf) raf = requestAnimationFrame(animateChars)
    }

    const onLeave = () => {
      targetActive = 0
      if (!raf) raf = requestAnimationFrame(animateChars)
    }

    wordmark.addEventListener('pointermove', onMove, { passive: true })
    wordmark.addEventListener('pointerleave', onLeave)
    return () => {
      wordmark.removeEventListener('pointermove', onMove)
      wordmark.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    const wrap = wrapRef.current
    const backdrop = backdropRef.current
    const cue = cueRef.current
    const aside = asideRef.current
    if (!wrap || !backdrop) return undefined

    let raf = 0
    let targetX = 0
    let targetY = 0
    let curX = 0
    let curY = 0

    const tick = () => {
      curX += (targetX - curX) * 0.1
      curY += (targetY - curY) * 0.1
      if (cue) {
        cue.style.transform = `translate3d(${(-curX * 8).toFixed(1)}px, ${(-curY * 5).toFixed(1)}px, 0)`
      }
      if (aside) {
        aside.style.transform = `translate3d(${(curX * 8).toFixed(1)}px, ${(-curY * 5).toFixed(1)}px, 0)`
      }
      if (Math.abs(targetX - curX) > 0.01 || Math.abs(targetY - curY) > 0.01) {
        raf = requestAnimationFrame(tick)
      } else {
        raf = 0
      }
    }

    const onStagePointer = (e) => {
      const r = wrap.getBoundingClientRect()
      const px = ((e.clientX - r.left) / Math.max(r.width, 1)) * 100
      const py = (e.clientY / Math.max(window.innerHeight, 1)) * 100
      backdrop.style.setProperty('--hx', `${px.toFixed(1)}%`)
      backdrop.style.setProperty('--hy', `${py.toFixed(1)}%`)
      targetX = (px / 100) * 2 - 1
      targetY = (py / 100) * 2 - 1
      if (!raf) raf = requestAnimationFrame(tick)
    }

    wrap.addEventListener('pointermove', onStagePointer, { passive: true })
    return () => {
      wrap.removeEventListener('pointermove', onStagePointer)
      cancelAnimationFrame(raf)
    }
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
      if (sheenRef.current) {
        sheenRef.current.style.setProperty('--sx', `${px.toFixed(1)}%`)
        sheenRef.current.style.setProperty('--sy', `${py.toFixed(1)}%`)
        sheenRef.current.style.opacity = '1'
      }
      active = true
      if (!raf) raf = requestAnimationFrame(animateCard)
    }

    const onLeave = () => {
      active = false
      targetTiltX = 0
      targetTiltY = 0
      loupe.style.setProperty('--loupe-r', '0px')
      if (sheenRef.current) {
        sheenRef.current.style.opacity = '0'
      }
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

      // 2) Giant GALXTRIA wordmark parts cleanly left/right around rising WORK portal mouth (0:07.25 - 0:07.75 in reel)
      if (wordmark) {
        const wUp = smoothstep01(clamp01(p / 0.55))
        const wFade = smoothstep01(clamp01((p - 0.58) / 0.2))
        const wScale = 1 + wUp * 0.1
        wordmark.style.opacity = String(1 - wFade)
        wordmark.style.transform = `translate3d(0, ${(-wUp * vh * 0.18).toFixed(1)}px, 0) scale(${wScale.toFixed(4)})`

        const partMax = Math.min(vw * 0.055, 84)
        charSlotRefs.current.forEach((slot, idx) => {
          if (!slot) return
          const offsetUnit = idx < 4 ? idx - 4 : idx - 3
          const spreadX = offsetUnit * wUp * partMax * 0.36
          slot.style.transform = `translate3d(${spreadX.toFixed(1)}px, 0, 0)`
        })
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
          <span className="g-hero-corner g-hero-corner-tl" />
          <span className="g-hero-corner g-hero-corner-tr" />
          <span className="g-hero-corner g-hero-corner-bl" />
          <span className="g-hero-corner g-hero-corner-br" />
        </div>

        <div ref={centerStageRef} className="g-hero-center-stage">
          <div ref={cueRef} className="g-hero-cue">
            <span>Scroll to explore</span>
            <span className="g-hero-scroll-stem" aria-hidden="true" />
          </div>

          <div
            ref={cardRef}
            className="g-portrait-card"
            data-cursor="loupe"
            aria-label="Interactive monochrome portrait silhouette of Galxtria"
          >
            <div className="g-portrait-matte">
              <div className="g-portrait-studio-bg" aria-hidden="true" />
              <img
                src="/portrait-cutout.png"
                alt="Galxtria studio monochrome portrait"
                className="g-portrait-img"
                draggable={false}
              />
              <div ref={sheenRef} className="g-portrait-sheen" aria-hidden="true" />
              <div ref={loupeRef} className="g-portrait-loupe-layer" aria-hidden="true">
                <img
                  src="/portrait-cutout.png"
                  alt=""
                  className="g-portrait-loupe-blueprint"
                  draggable={false}
                />
              </div>
            </div>
          </div>

          <div ref={asideRef} className="g-hero-aside-meta">
            <span className="g-hero-aside-strong">Frontend Developer</span>
            <span>Interactive UI &amp; WebGL</span>
          </div>
        </div>

        <div className="g-hero-bottom">
          <h1 ref={wordmarkRef} className="g-hero-wordmark" aria-label="Galxtria">
            {HERO_WORDMARK.map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                ref={(el) => {
                  charSlotRefs.current[idx] = el
                }}
                className="g-hero-char-slot"
                aria-hidden="true"
              >
                <span
                  ref={(el) => {
                    charInnerRefs.current[idx] = el
                  }}
                  className="g-hero-char"
                >
                  {ch}
                </span>
              </span>
            ))}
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
