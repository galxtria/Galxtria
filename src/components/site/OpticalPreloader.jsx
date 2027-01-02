import { useEffect, useRef, useState } from 'react'

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smoothstep = (v) => v * v * (3 - 2 * v)
const lerp = (a, b, t) => a + (b - a) * t

// Pre-bake a photorealistic 512px striated monochrome iris sprite once per session
function createIrisSprite() {
  const size = 512
  const half = size * 0.5
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const outerR = 236
  const pupilR = 86

  // Base dark stromal gradient
  const baseGrad = ctx.createRadialGradient(half, half, pupilR * 0.9, half, half, outerR)
  baseGrad.addColorStop(0.0, '#090b0f')
  baseGrad.addColorStop(0.14, '#242934')
  baseGrad.addColorStop(0.36, '#505868')
  baseGrad.addColorStop(0.68, '#2d3340')
  baseGrad.addColorStop(0.89, '#12151c')
  baseGrad.addColorStop(1.0, 'rgba(8, 9, 13, 0)')
  ctx.fillStyle = baseGrad
  ctx.beginPath()
  ctx.arc(half, half, outerR, 0, Math.PI * 2)
  ctx.fill()

  // Clip strictly inside circular iris boundary for fine radial fibers
  ctx.save()
  ctx.beginPath()
  ctx.arc(half, half, outerR - 4, 0, Math.PI * 2)
  ctx.clip()

  // 220 radial iris stroma fibers & crypt bundles with organic angular variation
  for (let i = 0; i < 220; i += 1) {
    const angle = (i / 220) * Math.PI * 2 + Math.sin(i * 1.9) * 0.014
    const inner = pupilR + 4 + ((i * 17) % 14)
    const outer = outerR - 14 - ((i * 11) % 22)
    const lum = i % 3 === 0 ? 172 : i % 2 === 0 ? 118 : 42
    const alpha = i % 5 === 0 ? 0.24 : 0.13
    ctx.strokeStyle = `rgba(${lum}, ${lum + 6}, ${lum + 16}, ${alpha})`
    ctx.lineWidth = i % 4 === 0 ? 2.1 : 1.1

    const midR = lerp(inner, outer, 0.42)
    const wave = Math.sin(i * 3.7) * 0.045
    ctx.beginPath()
    ctx.moveTo(half + Math.cos(angle) * inner, half + Math.sin(angle) * inner)
    ctx.quadraticCurveTo(
      half + Math.cos(angle + wave) * midR,
      half + Math.sin(angle + wave) * midR,
      half + Math.cos(angle) * outer,
      half + Math.sin(angle) * outer
    )
    ctx.stroke()
  }

  // Collarette zig-zag ring around mid-stroma (~45% out from pupil)
  ctx.strokeStyle = 'rgba(204, 212, 228, 0.22)'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  for (let s = 0; s <= 96; s += 1) {
    const a = (s / 96) * Math.PI * 2
    const rCol = pupilR + 42 + Math.sin(s * 3.4) * 6 + Math.cos(s * 7.1) * 3.5
    const x = half + Math.cos(a) * rCol
    const y = half + Math.sin(a) * rCol
    if (s === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.stroke()

  // Corneal lower-left refracted bounce sheen (simulates domed optical lens)
  const refract = ctx.createRadialGradient(half - 44, half + 54, 6, half - 44, half + 54, 108)
  refract.addColorStop(0, 'rgba(186, 198, 220, 0.22)')
  refract.addColorStop(0.55, 'rgba(140, 152, 175, 0.06)')
  refract.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = refract
  ctx.fillRect(0, 0, size, size)

  // Soft dark limbal ring feathering outer iris edge
  const limbal = ctx.createRadialGradient(half, half, outerR * 0.72, half, half, outerR)
  limbal.addColorStop(0, 'rgba(6, 7, 10, 0)')
  limbal.addColorStop(0.75, 'rgba(8, 10, 14, 0.62)')
  limbal.addColorStop(1, 'rgba(5, 6, 8, 0.94)')
  ctx.fillStyle = limbal
  ctx.fillRect(0, 0, size, size)

  // Pupillary ruff + velvet-black recessed pupil
  ctx.strokeStyle = 'rgba(20, 22, 28, 0.9)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(half, half, pupilR + 2, 0, Math.PI * 2)
  ctx.stroke()

  ctx.fillStyle = '#030406'
  ctx.beginPath()
  ctx.arc(half, half, pupilR, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  return canvas
}

// Evaluate natural eye saccade + blink choreography
function sampleEyeState(t) {
  let open = 1
  let gazeX = 0
  let gazeY = 0
  let pupilScale = 1
  let closing = false
  let splitting = false

  if (t < 0.14) {
    // Organic awakening: upper & lower lids part smoothly from darkness
    const p = smoothstep(t / 0.14)
    open = 0.04 + p * 0.96
    gazeY = lerp(2.2, 0, p)
    pupilScale = lerp(1.18, 1.04, p)
  } else if (t < 0.34) {
    // Fast natural saccade left, brief micro-fixation
    const p = clamp01((t - 0.14) / 0.07)
    const snap = 1 - Math.pow(1 - p, 3)
    gazeX = -11.5 * snap
    gazeY = -1.4 * snap
    pupilScale = 1.02
  } else if (t < 0.52) {
    // Sharp saccade across to right
    const p = clamp01((t - 0.34) / 0.08)
    const snap = 1 - Math.pow(1 - p, 3)
    gazeX = lerp(-11.5, 10.5, snap)
    gazeY = lerp(-1.4, -0.6, snap)
    pupilScale = 0.97
  } else if (t < 0.61) {
    // Natural crisp blink mid-return (fast close 38%, gentle re-open 62%)
    const bp = (t - 0.52) / 0.09
    if (bp < 0.38) {
      open = 1 - smoothstep(bp / 0.38) * 0.96
    } else {
      open = 0.04 + smoothstep((bp - 0.38) / 0.62) * 0.96
    }
    gazeX = lerp(10.5, 0, smoothstep(bp))
    gazeY = 0
    pupilScale = 0.96
  } else if (t < 0.77) {
    // Dead-center focused lock with slight pupil constriction
    const p = clamp01((t - 0.61) / 0.16)
    gazeX = 0
    gazeY = 0
    pupilScale = lerp(0.96, 0.88, smoothstep(p))
    open = 1
  } else if (t < 0.86) {
    // Razor slit narrowing before shutter split
    const closeP = smoothstep((t - 0.77) / 0.09)
    open = Math.max(0.025, 1 - closeP * 0.975)
    closing = closeP > 0.28
  } else {
    open = 0.025
    closing = true
    splitting = true
  }

  return { open, gazeX, gazeY, pupilScale, closing, splitting }
}

function drawRealisticEye(ctx, w, h, irisSprite, { side, open, gazeX, gazeY, pupilScale }) {
  ctx.clearRect(0, 0, w, h)
  const isLeft = side === 'left'
  const cx = w * 0.5
  const cy = h * 0.53

  // 1) Soft anatomical orbital socket, brow ridge, and lower lid cheek light fading into #060608
  const socketGrad = ctx.createRadialGradient(cx, cy, w * 0.06, cx, cy, w * 0.54)
  socketGrad.addColorStop(0.0, `rgba(48, 52, 64, ${(0.34 * Math.max(0.35, open)).toFixed(3)})`)
  socketGrad.addColorStop(0.42, `rgba(26, 29, 38, ${(0.24 * Math.max(0.35, open)).toFixed(3)})`)
  socketGrad.addColorStop(0.76, `rgba(12, 13, 18, ${(0.12 * Math.max(0.35, open)).toFixed(3)})`)
  socketGrad.addColorStop(1.0, 'rgba(6, 6, 8, 0)')
  ctx.fillStyle = socketGrad
  ctx.fillRect(0, 0, w, h)

  // Sleek realistic human aperture: upper eyelid rests naturally over top ~18% of iris
  const pOuterX = isLeft ? w * 0.13 : w * 0.87
  const pInnerX = isLeft ? w * 0.87 : w * 0.13
  const pMidY = cy
  const topArch = pMidY - open * h * 0.28
  const botArch = pMidY + open * h * 0.23
  const c1x = isLeft ? w * 0.34 : w * 0.66
  const c2x = isLeft ? w * 0.66 : w * 0.34
  const c1TopY = lerp(topArch, pMidY, 0.05)
  const c2TopY = topArch - open * h * 0.03

  const traceEyeContour = () => {
    ctx.beginPath()
    ctx.moveTo(pOuterX, pMidY - h * 0.015)
    ctx.bezierCurveTo(c1x, c1TopY, c2x, c2TopY, pInnerX, pMidY + h * 0.025)
    ctx.bezierCurveTo(c2x, botArch + open * h * 0.02, c1x, botArch - open * h * 0.01, pOuterX, pMidY - h * 0.015)
    ctx.closePath()
  }

  // Subtle shaded upper eyelid skin fold (soft gradient ribbon rather than thin line)
  if (open > 0.14) {
    const foldY = pMidY - open * h * 0.36
    ctx.save()
    ctx.strokeStyle = `rgba(176, 182, 198, ${(0.12 * open).toFixed(3)})`
    ctx.lineWidth = Math.max(1.4, w * 0.009)
    ctx.lineCap = 'round'
    ctx.filter = 'blur(1.2px)'
    ctx.beginPath()
    ctx.moveTo(lerp(pOuterX, cx, 0.12), pMidY - open * h * 0.12)
    ctx.bezierCurveTo(c1x, foldY, c2x, foldY - open * h * 0.02, lerp(pInnerX, cx, 0.18), pMidY - open * h * 0.08)
    ctx.stroke()
    ctx.restore()
  }

  // 2) Inside clipped eyeball opening: 3D spherical sclera, striated iris, wet catchlights, lid shadow
  ctx.save()
  traceEyeContour()
  ctx.clip()

  // Spherical curved sclera with deeper corner falloff so corners melt smoothly into socket
  const scleraCenterX = cx + gazeX * 0.25
  const scleraCenterY = cy + gazeY * 0.2
  const scleraGrad = ctx.createRadialGradient(
    scleraCenterX,
    scleraCenterY,
    w * 0.04,
    cx,
    cy,
    w * 0.39
  )
  scleraGrad.addColorStop(0.0, '#d0d5de')
  scleraGrad.addColorStop(0.48, '#9ca3b0')
  scleraGrad.addColorStop(0.78, '#4a505c')
  scleraGrad.addColorStop(1.0, '#181b22')
  ctx.fillStyle = scleraGrad
  ctx.fillRect(0, 0, w, h)

  // Subtle organic inner tear-duct caruncle & medial corner depth
  const caruncleGrad = ctx.createRadialGradient(pInnerX, pMidY + h * 0.02, 1, pInnerX, pMidY + h * 0.01, w * 0.12)
  caruncleGrad.addColorStop(0, 'rgba(26, 24, 30, 0.92)')
  caruncleGrad.addColorStop(0.45, 'rgba(54, 52, 62, 0.56)')
  caruncleGrad.addColorStop(1, 'rgba(54, 52, 62, 0)')
  ctx.fillStyle = caruncleGrad
  ctx.fillRect(0, 0, w, h)

  // Delicate barely-visible outer sclera vessel micro-threads
  ctx.strokeStyle = 'rgba(60, 64, 76, 0.15)'
  ctx.lineWidth = Math.max(0.7, w * 0.0022)
  const dirOuter = isLeft ? 1 : -1
  for (let v = 0; v < 4; v += 1) {
    const startX = pOuterX + dirOuter * w * 0.02
    const startY = pMidY + (v - 1.5) * h * 0.032
    ctx.beginPath()
    ctx.moveTo(startX, startY)
    ctx.quadraticCurveTo(
      startX + dirOuter * w * 0.075,
      startY + Math.sin(v * 2.1) * h * 0.02,
      startX + dirOuter * w * 0.14,
      startY + Math.cos(v * 1.4) * h * 0.014
    )
    ctx.stroke()
  }

  // Sculpted 3D iris positioned so upper eyelid naturally hoods the top ~18%
  const irisCx = (isLeft ? w * 0.51 : w * 0.49) + (gazeX / 12) * w * 0.08
  const irisCy = cy - h * 0.03 + (gazeY / 10) * h * 0.045
  const irisDia = w * 0.305
  ctx.drawImage(irisSprite, irisCx - irisDia * 0.5, irisCy - irisDia * 0.5, irisDia, irisDia)

  if (pupilScale !== 1) {
    ctx.fillStyle = '#030406'
    ctx.beginPath()
    ctx.arc(irisCx, irisCy, irisDia * 0.168 * pupilScale, 0, Math.PI * 2)
    ctx.fill()
  }

  // Authentic deep concave upper eyelid cast shadow across sclera & upper iris
  const lidTopY = Math.min(c1TopY, c2TopY) * 0.5 + pMidY * 0.5 - h * 0.04
  const lidShadowGrad = ctx.createLinearGradient(0, lidTopY, 0, cy + h * 0.12)
  lidShadowGrad.addColorStop(0.0, 'rgba(3, 4, 6, 0.94)')
  lidShadowGrad.addColorStop(0.36, 'rgba(5, 6, 10, 0.54)')
  lidShadowGrad.addColorStop(0.72, 'rgba(5, 6, 10, 0.12)')
  lidShadowGrad.addColorStop(1.0, 'rgba(5, 6, 10, 0)')
  ctx.fillStyle = lidShadowGrad
  ctx.fillRect(0, 0, w, h)

  // Lower lid subtle ambient occlusion & soft outer shadow
  const lowerAo = ctx.createLinearGradient(0, cy + h * 0.08, 0, botArch * 0.5 + pMidY * 0.5 + h * 0.06)
  lowerAo.addColorStop(0, 'rgba(6, 8, 12, 0)')
  lowerAo.addColorStop(1, 'rgba(6, 8, 12, 0.62)')
  ctx.fillStyle = lowerAo
  ctx.fillRect(0, 0, w, h)

  // Curved corneal studio softbox reflection
  const keyX = irisCx + w * 0.042
  const keyY = irisCy - h * 0.056
  ctx.save()
  ctx.translate(keyX, keyY)
  ctx.rotate(-0.28)
  const catchGrad = ctx.createLinearGradient(-w * 0.02, -h * 0.025, w * 0.02, h * 0.025)
  catchGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
  catchGrad.addColorStop(1, 'rgba(218, 226, 242, 0.68)')
  ctx.fillStyle = catchGrad
  ctx.beginPath()
  ctx.roundRect(-w * 0.015, -h * 0.022, w * 0.03, h * 0.042, w * 0.007)
  ctx.fill()
  ctx.restore()

  // Crisp secondary pinpoint reflection lower-left of pupil
  ctx.fillStyle = 'rgba(244, 248, 255, 0.58)'
  ctx.beginPath()
  ctx.arc(irisCx - w * 0.034, irisCy + h * 0.054, w * 0.0085, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()

  // 3) Wet lower waterline specular sheen + soft lower skin edge
  if (open > 0.06) {
    ctx.save()
    ctx.strokeStyle = `rgba(206, 214, 228, ${(0.24 * open).toFixed(3)})`
    ctx.lineWidth = Math.max(0.8, w * 0.004)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(lerp(pOuterX, cx, 0.14), lerp(pMidY, botArch, 0.35))
    ctx.bezierCurveTo(c1x, botArch - open * h * 0.012, c2x, botArch + open * h * 0.015, lerp(pInnerX, cx, 0.18), lerp(pMidY, botArch, 0.35))
    ctx.stroke()
    ctx.restore()
  }

  // Thick soft upper lash margin + tapered organic eyelashes
  ctx.save()
  ctx.strokeStyle = '#050608'
  ctx.lineWidth = Math.max(2.4, w * 0.015)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(pOuterX, pMidY - h * 0.015)
  ctx.bezierCurveTo(c1x, c1TopY, c2x, c2TopY, pInnerX, pMidY + h * 0.025)
  ctx.stroke()

  if (open > 0.18) {
    const lashCount = 16
    ctx.strokeStyle = `rgba(8, 10, 14, ${(0.92 * open).toFixed(3)})`
    ctx.lineWidth = Math.max(0.8, w * 0.0038)
    for (let i = 1; i < lashCount; i += 1) {
      const u = i / lashCount
      const inv = 1 - u
      const bx = inv * inv * inv * pOuterX + 3 * inv * inv * u * c1x + 3 * inv * u * u * c2x + u * u * u * pInnerX
      const by =
        inv * inv * inv * (pMidY - h * 0.015) +
        3 * inv * inv * u * c1TopY +
        3 * inv * u * u * c2TopY +
        u * u * u * (pMidY + h * 0.025)
      const templeBias = isLeft ? -(1.1 - u * 0.8) : 1.1 - u * 0.8
      const len = h * (0.075 - u * 0.038) * open
      ctx.beginPath()
      ctx.moveTo(bx, by)
      ctx.quadraticCurveTo(bx + templeBias * w * 0.016, by - len * 0.45, bx + templeBias * w * 0.036, by - len)
      ctx.stroke()
    }
  }
  ctx.restore()
}

export function OpticalPreloader({ onComplete }) {
  const leftCanvasRef = useRef(null)
  const rightCanvasRef = useRef(null)
  const [chromeState, setChromeState] = useState({ closing: false, splitting: false })
  const [done, setDone] = useState(false)

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setDone(true)
      onComplete?.()
      return undefined
    }

    const leftCanvas = leftCanvasRef.current
    const rightCanvas = rightCanvasRef.current
    if (!leftCanvas || !rightCanvas) return undefined

    const irisSprite = createIrisSprite()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const logicalW = 300
    const logicalH = 180
    const canvases = [leftCanvas, rightCanvas]

    canvases.forEach((c) => {
      c.width = logicalW * dpr
      c.height = logicalH * dpr
    })

    const leftCtx = leftCanvas.getContext('2d')
    const rightCtx = rightCanvas.getContext('2d')
    if (leftCtx) leftCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (rightCtx) rightCtx.setTransform(dpr, 0, 0, dpr, 0, 0)

    document.body.dataset.preloading = 'true'
    window.__lenis?.stop?.()

    let raf = 0
    let lastClosing = false
    let lastSplitting = false
    const start = performance.now()
    const totalMs = 2450

    const tick = (now) => {
      const elapsed = now - start
      const t = clamp01(elapsed / totalMs)
      const st = sampleEyeState(t)

      if (leftCtx) drawRealisticEye(leftCtx, logicalW, logicalH, irisSprite, { side: 'left', ...st })
      if (rightCtx) drawRealisticEye(rightCtx, logicalW, logicalH, irisSprite, { side: 'right', ...st })

      if (st.closing !== lastClosing || st.splitting !== lastSplitting) {
        lastClosing = st.closing
        lastSplitting = st.splitting
        setChromeState({ closing: st.closing, splitting: st.splitting })
      }

      if (t < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        delete document.body.dataset.preloading
        window.__lenis?.start?.()
        onComplete?.()
        setDone(true)
      }
    }

    const tUnlock = window.setTimeout(() => {
      delete document.body.dataset.preloading
      window.__lenis?.start?.()
    }, Math.round(totalMs * 0.84))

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
      className={`g-preloader${chromeState.closing ? ' is-closing' : ''}${chromeState.splitting ? ' is-splitting' : ''}`}
      aria-hidden="true"
    >
      <div className="g-shutter-panel g-shutter-top" />
      <div className="g-shutter-panel g-shutter-bottom" />

      <div className="g-ref-eye-stage">
        <div className="g-ref-horizon-line" />

        <div className="g-ref-eyes-pair">
          <div className="g-ref-eye-box">
            <canvas ref={leftCanvasRef} className="g-ref-eye-canvas" />
          </div>
          <div className="g-ref-eye-box">
            <canvas ref={rightCanvasRef} className="g-ref-eye-canvas" />
          </div>
        </div>

        <span className="g-ref-splash-caption">GALXTRIA // PORTFOLIO</span>
      </div>
    </div>
  )
}
