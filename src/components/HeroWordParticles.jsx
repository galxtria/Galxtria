import { useEffect, useRef } from 'react'

const WORD = 'GALXTRIA'
const SUBTITLE = 'AVAILABLE FOR WORK'

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
  return arr
}

/** Render teks ke offscreen canvas lalu ambil titik-titik pikselnya. */
function collectPoints(w, h, draw, step) {
  const off = document.createElement('canvas')
  off.width = w
  off.height = h
  const octx = off.getContext('2d', { willReadFrequently: true })
  if (!octx) return []
  octx.fillStyle = '#fff'
  draw(octx)
  const data = octx.getImageData(0, 0, w, h).data
  const points = []
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3] > 110) points.push([x, y])
    }
  }
  return shuffle(points)
}

/** Teks dengan jarak antar huruf (tracking), seperti label mono sebelumnya. */
function drawTracked(ctx, text, cx, y, font, tracking) {
  ctx.font = font
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  const chars = [...text]
  const widths = chars.map((ch) => ctx.measureText(ch).width)
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1)
  let x = cx - total / 2
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x, y)
    x += widths[i] + tracking
  }
}

/**
 * Partikel yang membentuk tulisan GALXTRIA di belakang figur dan label
 * AVAILABLE FOR WORK di bagian bawah. Muncul saat `active` true dan kembali
 * buyar saat hover berakhir.
 */
function buildParticles(w, h) {
  const vw = window.innerWidth
  const particles = []
  const hits = []

  // ── Tulisan utama: GALXTRIA ──
  // Ukuran font mengikuti judul hero sebelumnya: clamp(2.8rem, 11.5vw, 10rem).
  const measureCtx = document.createElement('canvas').getContext('2d')
  if (!measureCtx) return { particles, hits }
  const base = 200
  measureCtx.font = `900 ${base}px Archivo, Inter, system-ui, sans-serif`
  const baseWidth = measureCtx.measureText(WORD).width || base * WORD.length * 0.7
  const originalSize = Math.min(160, Math.max(44.8, vw * 0.115))
  const fontSize = Math.min(originalSize, ((w * 0.94) * base) / baseWidth)
  const textY = Math.max(fontSize * 0.43, h * (vw < 768 ? 0.045 : 0.07))
  const step = Math.max(2, Math.round(fontSize / 52))

  const points = collectPoints(
    w,
    h,
    (ctx) => {
      ctx.font = `900 ${fontSize}px Archivo, Inter, system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(WORD, w / 2, textY)
    },
    step,
  )
  if (!points.length) return { particles, hits }

  // Area trigger mengikuti bentuk tulisan (bukan seluruh kanvas).
  let wx0 = Infinity
  let wy0 = Infinity
  let wx1 = -Infinity
  let wy1 = -Infinity
  for (const [px, py] of points) {
    if (px < wx0) wx0 = px
    if (px > wx1) wx1 = px
    if (py < wy0) wy0 = py
    if (py > wy1) wy1 = py
  }
  const wordPad = Math.max(10, fontSize * 0.08)
  hits.push({ x0: wx0 - wordPad, y0: wy0 - wordPad, x1: wx1 + wordPad, y1: wy1 + wordPad })

  const count = Math.min(points.length, w < 640 ? 2400 : w < 1024 ? 4800 : 7200)
  // Mulai dari area mahkota, tempat teks ini akan terbentuk.
  const centerX = w * 0.5
  const centerY = h * 0.115
  const burst = Math.min(w, h) * 0.1

  for (let i = 0; i < count; i++) {
    const [px, py] = points[i % points.length]
    const jitter = step * 0.32
    const tx = px + (Math.random() - 0.5) * jitter
    const ty = py + (Math.random() - 0.5) * jitter

    const angle = Math.random() * Math.PI * 2
    const radius = Math.sqrt(Math.random()) * burst
    const sx = centerX + Math.cos(angle) * radius * 1.15
    const sy = centerY + Math.sin(angle) * radius

    const dx = tx - sx
    const dy = ty - sy
    const dist = Math.hypot(dx, dy) || 1
    const arc = (Math.random() - 0.5) * Math.min(dist * 0.16, 80)

    particles.push({
      tx,
      ty,
      sx,
      sy,
      nx: -dy / dist,
      ny: dx / dist,
      arc,
      delay: Math.random() * 0.3,
      dur: 0.62 + Math.random() * 0.5,
      size: (w < 640 ? 0.8 : 1.05) + Math.random() * 1.5,
      alpha: 0.35 + Math.random() * 0.6,
      ph: Math.random() * Math.PI * 2,
      sp: 0.7 + Math.random() * 1.4,
      // Amplitudo mengambang setelah terbentuk (px) + gelombang yang menjalar.
      jx: (w < 640 ? 1.1 : 1.7) + Math.random() * (w < 640 ? 1.4 : 2.6),
      jy: (w < 640 ? 1.1 : 1.7) + Math.random() * (w < 640 ? 1.4 : 2.6),
      wave: (w < 640 ? 0.8 : 1.3) + Math.random() * (w < 640 ? 1.0 : 1.7),
      repel: 1,
      p: 0,
    })
  }

  // ── Label status: AVAILABLE FOR WORK (partikel) ──
  const subSize = vw < 640 ? 13 : 16
  const subFont = `700 ${subSize}px Inter, system-ui, sans-serif`
  const subTracking = subSize * 0.22
  const subY = h * 0.9
  const subPoints = collectPoints(
    w,
    h,
    (ctx) => drawTracked(ctx, SUBTITLE, w / 2, subY, subFont, subTracking),
    1,
  )
  if (subPoints.length) {
    let sx0 = Infinity
    let sy0 = Infinity
    let sx1 = -Infinity
    let sy1 = -Infinity
    for (const [px, py] of subPoints) {
      if (px < sx0) sx0 = px
      if (px > sx1) sx1 = px
      if (py < sy0) sy0 = py
      if (py > sy1) sy1 = py
    }
    hits.push({ x0: sx0 - 10, y0: sy0 - 10, x1: sx1 + 10, y1: sy1 + 10 })

    const subCount = Math.min(subPoints.length, vw < 640 ? 900 : 1600)
    const subBurst = Math.min(w * 0.16, 110)
    for (let i = 0; i < subCount; i++) {
      const [px, py] = subPoints[i % subPoints.length]
      const tx = px + (Math.random() - 0.5) * 0.85
      const ty = py + (Math.random() - 0.5) * 0.85

      const angle = Math.random() * Math.PI * 2
      const radius = Math.sqrt(Math.random()) * subBurst
      const sx = w * 0.5 + Math.cos(angle) * radius * 1.5
      const sy = subY + Math.sin(angle) * radius * 0.5

      const dx = tx - sx
      const dy = ty - sy
      const dist = Math.hypot(dx, dy) || 1
      const arc = (Math.random() - 0.5) * Math.min(dist * 0.08, 18)

      particles.push({
        tx,
        ty,
        sx,
        sy,
        nx: -dy / dist,
        ny: dx / dist,
        arc,
        delay: 0.2 + Math.random() * 0.25,
        dur: 0.45 + Math.random() * 0.4,
        size: (vw < 640 ? 0.7 : 0.8) + Math.random() * 0.5,
        alpha: 0.5 + Math.random() * 0.45,
        ph: Math.random() * Math.PI * 2,
        sp: 0.8 + Math.random() * 1.2,
        jx: 0.35 + Math.random() * 0.65,
        jy: 0.35 + Math.random() * 0.65,
        wave: 0.25 + Math.random() * 0.45,
        repel: 0.55,
        p: 0,
      })
    }
  }

  return { particles, hits }
}

export function HeroWordParticles({ active, onHoverChange }) {
  const canvasRef = useRef(null)
  const activeRef = useRef(active)
  const onHoverRef = useRef(onHoverChange)
  const startedRef = useRef(0)
  const wasActiveRef = useRef(false)
  const aliveRef = useRef(false)
  const particlesRef = useRef([])
  const hitRectsRef = useRef([])
  const sizeRef = useRef({ w: 0, h: 0 })
  const pointerRef = useRef({ x: 0, y: 0, sx: 0, sy: 0, active: false, wasActive: false, intensity: 0 })

  activeRef.current = active
  onHoverRef.current = onHoverChange

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let last = performance.now()
    let disposed = false

    let wasInsideCanvas = false
    const setInsideCanvas = (inside) => {
      if (inside === wasInsideCanvas) return
      wasInsideCanvas = inside
      onHoverRef.current?.(inside)
    }
    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const pad = 140
      const ptr = pointerRef.current
      ptr.x = x
      ptr.y = y
      ptr.active = x > -pad && x < rect.width + pad && y > -pad && y < rect.height + pad

      // Trigger hover mengikuti ukuran badan figur (dari atas kepala sampai
      // bawah badan) + area partikel teks, jadi bukan seluruh kanvas.
      const unit = (rect.height * 0.8) / 2.25
      const dx = x - rect.width / 2
      const dy = y - rect.height / 2
      let inside = Math.abs(dx) <= unit * 1.08 && Math.abs(dy) <= unit * 1.18
      if (!inside) {
        for (const r of hitRectsRef.current) {
          if (x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) {
            inside = true
            break
          }
        }
      }
      setInsideCanvas(inside)
    }
    const clearPointer = () => {
      pointerRef.current.active = false
      setInsideCanvas(false)
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', clearPointer)
    window.addEventListener('blur', clearPointer)

    const rebuild = () => {
      if (disposed) return
      const rect = canvas.getBoundingClientRect()
      const w = Math.round(rect.width)
      const h = Math.round(rect.height)
      if (!w || !h) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const cw = Math.round(w * dpr)
      const ch = Math.round(h * dpr)
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw
        canvas.height = ch
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sizeRef.current = { w, h }
      const built = buildParticles(w, h)
      particlesRef.current = built.particles
      hitRectsRef.current = built.hits
    }

    const draw = (now, dt, animate) => {
      const { w, h } = sizeRef.current
      const ps = particlesRef.current
      if (!w || !h || !ps.length) return
      const isActive = activeRef.current
      const elapsed = (now - startedRef.current) / 1000
      const t = now * 0.001

      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#fff'
      let any = false

      // Pointer: halus mengikuti kursor, lalu memudar saat keluar.
      const ptr = pointerRef.current
      if (animate) {
        if (ptr.active) {
          if (!ptr.wasActive) {
            ptr.sx = ptr.x
            ptr.sy = ptr.y
          }
          const k = 1 - Math.exp(-dt * 16)
          ptr.sx += (ptr.x - ptr.sx) * k
          ptr.sy += (ptr.y - ptr.sy) * k
          ptr.intensity = Math.min(1, ptr.intensity + dt * 7)
        } else {
          ptr.intensity = Math.max(0, ptr.intensity - dt * 6)
        }
        ptr.wasActive = ptr.active
      } else {
        ptr.intensity = 0
        ptr.wasActive = false
      }
      const pointerOn = animate && ptr.intensity > 0.002

      // Kilau menyapu kiri → kanan sesekali setelah partikel terbentuk.
      let sweepOn = false
      let sweepX = 0
      let sweepFade = 0
      if (animate && elapsed > 0.9) {
        const ph = (elapsed - 0.9) % 5
        if (ph < 1.4) {
          const u = ph / 1.4
          sweepOn = true
          sweepX = -140 + u * (w + 280)
          sweepFade = Math.sin(Math.PI * u)
        }
      }

      for (const p of ps) {
        if (isActive) {
          const local = (elapsed - p.delay) / p.dur
          const goal = local <= 0 ? 0 : local >= 1 ? 1 : 1 - (1 - local) ** 4
          if (goal > p.p) p.p = goal
        } else {
          p.p *= Math.exp(-dt * 5.5)
          if (p.p < 0.006) {
            p.p = 0
            continue
          }
        }

        const e = p.p
        if (e <= 0) continue
        const curve = Math.sin(Math.PI * e) * p.arc
        // Setelah terbentuk, partikel terus mengambang, bergelombang, dan
        // berkelip pelan supaya tulisannya terasa hidup (bukan diam).
        const m = animate ? e : 0
        const driftX = animate ? Math.sin(t * p.sp + p.ph) : 0
        const driftY = animate ? Math.cos(t * p.sp * 0.85 + p.ph * 1.3) : 0
        const wave = animate ? Math.sin(t * 1.9 - p.tx * 0.012 + p.ty * 0.018) : 0
        let x = p.sx + (p.tx - p.sx) * e + p.nx * curve + driftX * p.jx * m
        let y =
          p.sy + (p.ty - p.sy) * e + p.ny * curve +
          (driftY * p.jy + wave * p.wave) * m

        // Partikel di dekat kursor terdesak halus dan ikut menyala.
        let glow = 0
        if (pointerOn) {
          const dxp = x - ptr.sx
          const dyp = y - ptr.sy
          const R = w < 640 ? 70 : 110
          const d2 = dxp * dxp + dyp * dyp
          if (d2 < R * R) {
            const d = Math.sqrt(d2) || 1
            const near = 1 - d / R
            const q = near * near
            const repel = p.repel ?? 1
            const force = q * ptr.intensity * (w < 640 ? 10 : 18) * repel * e
            x += (dxp / d) * force
            y += (dyp / d) * force
            glow = q * ptr.intensity * repel
          }
        }

        // Kilau menyapu: band diagonal tipis menambah terang + ukuran.
        let sweep = 0
        if (sweepOn) {
          const d = Math.abs(x - sweepX + (y - h * 0.16) * 0.32)
          const SW = w < 640 ? 70 : 130
          if (d < SW) {
            const q = 1 - d / SW
            sweep = q * q * sweepFade
          }
        }

        let twinkle = animate
          ? Math.min(1, Math.max(0.4, 0.78 + 0.14 * driftX + 0.08 * driftY + 0.12 * wave))
          : 1
        if (animate) twinkle = Math.min(1.35, twinkle + glow * 0.75 + sweep * 1.1)
        const a = Math.min(1, p.alpha * Math.min(1, e * 1.9) * twinkle)
        if (a <= 0.015) continue

        const s =
          p.size * (0.55 + 0.6 * e) *
          (animate ? (0.9 + 0.2 * Math.max(0, driftX)) * (1 + glow * 0.45 + sweep * 0.6) : 1)
        ctx.globalAlpha = a
        ctx.fillRect(x - s * 0.5, y - s * 0.5, s, s)
        any = true
      }
      ctx.globalAlpha = 1
      return any
    }

    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      if (disposed) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const isActive = activeRef.current

      if (isActive && !wasActiveRef.current) {
        wasActiveRef.current = true
        startedRef.current = now
        aliveRef.current = true
        for (const p of particlesRef.current) p.p = 0
      } else if (!isActive && wasActiveRef.current) {
        wasActiveRef.current = false
      }

      if (reduced) {
        if (isActive) {
          for (const p of particlesRef.current) p.p = 1
          draw(now, dt, false)
        } else if (aliveRef.current) {
          const { w, h } = sizeRef.current
          ctx.clearRect(0, 0, w, h)
          aliveRef.current = false
        }
        return
      }

      if (!isActive && !aliveRef.current) return
      const any = draw(now, dt, true)
      if (!isActive && !any) {
        const { w, h } = sizeRef.current
        ctx.clearRect(0, 0, w, h)
        aliveRef.current = false
      }
    }

    rebuild()
    const observer = new ResizeObserver(rebuild)
    observer.observe(canvas)
    if (document.fonts?.load) {
      document.fonts.load('900 200px Archivo').then(rebuild).catch(() => {})
    }
    document.fonts?.ready?.then(rebuild).catch?.(() => {})
    raf = requestAnimationFrame(tick)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', clearPointer)
      window.removeEventListener('blur', clearPointer)
      setInsideCanvas(false)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="hero-word-parallax pointer-events-none absolute left-0 right-0 top-0 z-0 h-[455px] w-full invert sm:h-[550px] md:h-[82svh] dark:invert-0"
    />
  )
}
