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

  // ── Tulisan utama: GALXTRIA ──
  // Ukuran font mengikuti judul hero sebelumnya: clamp(2.8rem, 11.5vw, 10rem).
  const measureCtx = document.createElement('canvas').getContext('2d')
  if (!measureCtx) return []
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
  if (!points.length) return []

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
      sp: 0.5 + Math.random() * 1.5,
      jx: 0.35 + Math.random() * 1.1,
      jy: 0.35 + Math.random() * 1.1,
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
        sp: 0.6 + Math.random() * 1.2,
        jx: 0.14 + Math.random() * 0.32,
        jy: 0.14 + Math.random() * 0.32,
        p: 0,
      })
    }
  }

  return particles
}

export function HeroWordParticles({ active }) {
  const canvasRef = useRef(null)
  const activeRef = useRef(active)
  const startedRef = useRef(0)
  const wasActiveRef = useRef(false)
  const aliveRef = useRef(false)
  const particlesRef = useRef([])
  const sizeRef = useRef({ w: 0, h: 0 })

  activeRef.current = active

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let last = performance.now()
    let disposed = false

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
      particlesRef.current = buildParticles(w, h)
    }

    const draw = (now, dt) => {
      const { w, h } = sizeRef.current
      const ps = particlesRef.current
      if (!w || !h || !ps.length) return
      const isActive = activeRef.current
      const elapsed = (now - startedRef.current) / 1000
      const t = now * 0.001

      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#fff'
      let any = false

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
        const x =
          p.sx + (p.tx - p.sx) * e + p.nx * curve +
          Math.sin(t * p.sp + p.ph) * p.jx * e
        const y =
          p.sy + (p.ty - p.sy) * e + p.ny * curve +
          Math.cos(t * p.sp * 0.85 + p.ph * 1.3) * p.jy * e
        const a = p.alpha * Math.min(1, e * 1.9) * (0.72 + 0.28 * Math.sin(t * 1.6 + p.ph * 2))
        if (a <= 0.015) continue

        const s = p.size * (0.55 + 0.6 * e)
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
          draw(now, dt)
        } else if (aliveRef.current) {
          const { w, h } = sizeRef.current
          ctx.clearRect(0, 0, w, h)
          aliveRef.current = false
        }
        return
      }

      if (!isActive && !aliveRef.current) return
      const any = draw(now, dt)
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
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute left-0 right-0 top-0 z-0 h-[455px] w-full invert sm:h-[550px] md:h-[82svh] dark:invert-0"
    />
  )
}
