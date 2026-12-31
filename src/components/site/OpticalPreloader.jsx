import { useEffect, useState } from 'react'

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smoothstep = (v) => v * v * (3 - 2 * v)

function EyeSvg({ side, openAmount, gazeX, gazeY }) {
  const clipId = `g-eye-clip-${side}`
  const gradId = `g-iris-grad-${side}`
  const shadowId = `g-sclera-shadow-${side}`
  const isLeft = side === 'left'

  // Expressive asymmetric contour: outer temple sweeps higher, inner tear duct tapers smoothly toward center
  const pOuterX = isLeft ? 12 : 168
  const pInnerX = isLeft ? 168 : 12
  const pMidY = 50

  // Dynamic upper & lower eyelid control points (cubic Bezier peak = 0.25*end + 0.75*ctrl)
  const topArch = pMidY - openAmount * 52
  const botArch = pMidY + openAmount * 44
  const c1x = isLeft ? 48 : 132
  const c2x = isLeft ? 126 : 54

  const eyeClipD = `M ${pOuterX},${pMidY} C ${c1x},${topArch.toFixed(1)} ${c2x},${topArch.toFixed(1)} ${pInnerX},${pMidY + 2} C ${c2x},${botArch.toFixed(1)} ${c1x},${botArch.toFixed(1)} ${pOuterX},${pMidY} Z`
  const upperLashD = `M ${pOuterX},${pMidY} C ${c1x},${topArch.toFixed(1)} ${c2x},${topArch.toFixed(1)} ${pInnerX},${pMidY + 2}`
  const creaseY = pMidY - openAmount * 54 - 3
  const creaseD = isLeft
    ? `M 30,${(creaseY + 12).toFixed(1)} C 68,${creaseY.toFixed(1)} 118,${(creaseY + 2).toFixed(1)} 154,${(creaseY + 18).toFixed(1)}`
    : `M 150,${(creaseY + 12).toFixed(1)} C 112,${creaseY.toFixed(1)} 62,${(creaseY + 2).toFixed(1)} 26,${(creaseY + 18).toFixed(1)}`

  const irisCx = (isLeft ? 94 : 86) + gazeX
  const irisCy = 48 + gazeY

  return (
    <svg viewBox="0 0 180 98" width="180" height="98" className="g-ref-eye-svg">
      <defs>
        <clipPath id={clipId}>
          <path d={eyeClipD} />
        </clipPath>
        <radialGradient id={gradId} cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#1e222e" />
          <stop offset="68%" stopColor="#0f1118" />
          <stop offset="100%" stopColor="#050608" />
        </radialGradient>
        <linearGradient id={shadowId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(9, 11, 16, 0.36)" />
          <stop offset="36%" stopColor="rgba(9, 11, 16, 0.08)" />
          <stop offset="100%" stopColor="rgba(9, 11, 16, 0)" />
        </linearGradient>
      </defs>

      {/* Delicate upper eyelid crease */}
      <path
        d={creaseD}
        fill="none"
        stroke="rgba(244, 245, 247, 0.26)"
        strokeWidth="1.2"
        strokeLinecap="round"
        style={{ opacity: Math.max(0, openAmount - 0.15) }}
      />

      {/* Clipped anatomical eyeball: circular iris stays round behind descending eyelid */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="180" height="98" fill="#eceef2" />

        <g transform={`translate(${irisCx.toFixed(2)}, ${irisCy.toFixed(2)})`}>
          {/* Outer limbal ring & sculpted gradient iris */}
          <circle cx="0" cy="0" r="24" fill={`url(#${gradId})`} />
          <circle cx="0" cy="0" r="23.2" fill="none" stroke="rgba(255, 255, 255, 0.14)" strokeWidth="0.9" />
          {/* Inner focus ring */}
          <circle cx="0" cy="0" r="15.5" fill="none" stroke="rgba(210, 220, 240, 0.16)" strokeWidth="0.8" />
          {/* Deep pupil */}
          <circle cx="0" cy="0" r="10.2" fill="#040507" />
          {/* Primary & secondary crisp glass catchlights */}
          <circle cx="8" cy="-8.5" r="4.1" fill="#ffffff" />
          <circle cx="-6.8" cy="7.2" r="1.85" fill="rgba(255, 255, 255, 0.68)" />
        </g>

        {/* Natural top eyelid cast shadow over sclera & upper iris */}
        <rect x="0" y="0" width="180" height="98" fill={`url(#${shadowId})`} />
      </g>

      {/* Tapered upper eyelash rim & subtle lower lash line */}
      <path d={upperLashD} fill="none" stroke="#f4f5f7" strokeWidth="2.4" strokeLinecap="round" />
      <path d={eyeClipD} fill="none" stroke="rgba(244, 245, 247, 0.32)" strokeWidth="0.9" />
    </svg>
  )
}

export function OpticalPreloader({ onComplete }) {
  const [phase, setPhase] = useState({ open: 0.45, gazeX: 0, gazeY: 0, closing: false, splitting: false })
  const [done, setDone] = useState(false)

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setDone(true)
      onComplete?.()
      return undefined
    }

    document.body.dataset.preloading = 'true'
    window.__lenis?.stop?.()

    let raf = 0
    const start = performance.now()
    const totalMs = 2400

    const tick = (now) => {
      const elapsed = now - start
      const t = clamp01(elapsed / totalMs)

      let open = 1
      let gazeX = 0
      let gazeY = 0
      let closing = false
      let splitting = false

      if (t < 0.08) {
        // Rapid fierce opening
        open = 0.25 + smoothstep(t / 0.08) * 0.75
      } else if (t < 0.72) {
        // Alert glance left -> right -> crisp center lock, with 1 quick blink at t~0.44
        const glanceP = (t - 0.08) / 0.64
        gazeX = Math.sin(glanceP * Math.PI * 2.15) * (1 - glanceP * 0.45) * 9.5
        gazeY = Math.cos(glanceP * Math.PI * 2) * -1.5

        const blinkDist = Math.abs(t - 0.44)
        if (blinkDist < 0.04) {
          open = 0.05 + smoothstep(blinkDist / 0.04) * 0.95
        } else {
          open = 1
        }
      } else if (t < 0.84) {
        // Razor slit closure + luminous horizontal beam
        const closeP = smoothstep((t - 0.72) / 0.12)
        open = Math.max(0.03, 1 - closeP * 0.97)
        closing = closeP > 0.3
      } else {
        open = 0.03
        closing = true
        splitting = true
      }

      setPhase({ open, gazeX, gazeY, closing, splitting })

      if (t < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        delete document.body.dataset.preloading
        window.__lenis?.start?.()
        onComplete?.()
        setDone(true)
      }
    }

    // Unlock smooth scrolling right as the vertical shutter begins opening
    const tUnlock = window.setTimeout(() => {
      delete document.body.dataset.preloading
      window.__lenis?.start?.()
    }, Math.round(totalMs * 0.82))

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(tUnlock)
      delete document.body.dataset.preloading
      window.__lenis?.start?.()
    }
  }, [onComplete])

  if (done) return null

  return (
    <div
      className={`g-preloader${phase.closing ? ' is-closing' : ''}${phase.splitting ? ' is-splitting' : ''}`}
      aria-hidden="true"
    >
      <div className="g-shutter-panel g-shutter-top" />
      <div className="g-shutter-panel g-shutter-bottom" />

      <div className="g-ref-eye-stage">
        <div className="g-ref-horizon-line" />

        <div className="g-ref-eyes-pair">
          <div className="g-ref-eye-box">
            <EyeSvg side="left" openAmount={phase.open} gazeX={phase.gazeX} gazeY={phase.gazeY} />
          </div>
          <div className="g-ref-eye-box">
            <EyeSvg side="right" openAmount={phase.open} gazeX={phase.gazeX} gazeY={phase.gazeY} />
          </div>
        </div>

        <span className="g-ref-splash-caption">GALXTRIA // PORTFOLIO</span>
      </div>
    </div>
  )
}
