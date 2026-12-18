import { useEffect, useRef } from 'react'
import { arcLayout } from '../utils/arcLayout.js'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

/**
 * Overlay partikel yang dibawa dari figur hero turun ke kartu-kartu Selected Work
 * saat scroll. Digambar di canvas fixed; pointer-events none; nonaktif saat reduced motion.
 */
export function WorkParticles({ sectionRef, ratio = 1.32 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let running = false
    let seeds = []

    const build = () => {
      const count = window.innerWidth < 640 ? 150 : 360
      seeds = Array.from({ length: count }, () => ({
        card: Math.floor(Math.random() * 3) - 1,
        tx: 0.05 + Math.random() * 0.9,
        ty: 0.06 + Math.random() * 0.88,
        sx: Math.random(),
        sy: Math.random(),
        delay: Math.random(),
        dur: 0.42 + Math.random() * 0.26,
        size: 1 + Math.random() * 2.6,
        swirl: (Math.random() - 0.5) * 120,
        ph: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.55,
        trail: 0.5 + Math.random() * 0.7,
      }))
    }

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      build()
    }

    const getProgress = () => {
      const sec = sectionRef.current
      if (!sec) return 0
      const r = sec.getBoundingClientRect()
      const vh = window.innerHeight
      return clamp((vh - r.top) / Math.max(1, vh * 0.86))
    }

    const draw = () => {
      raf = 0
      const p = getProgress()
      if (p <= 0.008 || p >= 1) {
        ctx.clearRect(0, 0, w, h)
        running = false
        return
      }
      ctx.clearRect(0, 0, w, h)
      const dark = document.documentElement.classList.contains('dark')
      const rgb = dark ? '244,242,237' : '17,17,17'
      const vh = window.innerHeight

      const gallery = document.querySelector('[data-arc-panel]')
      const gr = gallery?.getBoundingClientRect()
      let pw = 0
      let ph = 0
      let step = 0
      let gcx = w / 2
      let gcy = vh * 0.62
      if (gr && gr.width) {
        const m = arcLayout(gr.width, gr.height, ratio)
        pw = m.w
        ph = m.h
        step = m.step
        gcx = gr.left + gr.width / 2
        gcy = gr.top + gr.height / 2
      }

      const portrait = document.querySelector('[data-hero-depth="portrait"]')
      const pr = portrait?.getBoundingClientRect()
      const hasFig = pr && pr.bottom > -60 && pr.top < vh

      const fadeIn = clamp((p - 0.01) / 0.1)
      const fadeOut = 1 - clamp((p - 0.74) / 0.2)
      const globalAlpha = fadeIn * fadeOut
      const t = performance.now() * 0.001

      for (const s of seeds) {
        const start = 0.03 + s.delay * 0.26
        const local = clamp((p - start) / s.dur)
        if (local <= 0 || local >= 1) continue
        const eAt = (u) => u * u * (3 - 2 * u)
        const posAt = (u) => {
          const e = eAt(u)
          const sx = hasFig ? pr.left + pr.width * (0.5 + (s.sx - 0.5) * 0.46) : w / 2 + (s.sx - 0.5) * w * 0.2
          const sy = hasFig ? pr.top + pr.height * (0.26 + s.sy * 0.6) : -20 + s.sy * 70
          const cardCx = gcx + s.card * step
          const tx = cardCx + (s.tx - 0.5) * Math.max(60, pw * 0.84)
          const ty = gcy + (s.ty - 0.5) * Math.max(60, ph * 0.78)
          const bell = Math.sin(Math.PI * e)
          return [
            sx + (tx - sx) * e + Math.sin(s.ph + e * 4.2 + t * 0.8) * s.swirl * bell,
            sy + (ty - sy) * e + Math.cos(s.ph + e * 3.1) * s.swirl * 0.28 * bell,
            bell,
            e,
          ]
        }
        const [x, y, bell, e] = posAt(local)
        const prevLocal = Math.max(0, local - 0.019 * s.trail)
        const [px2, py2] = posAt(prevLocal)
        const a = s.alpha * globalAlpha * Math.sin(Math.PI * Math.min(1, local * 0.98)) * (0.82 + 0.18 * Math.sin(t * 3 + s.ph))
        if (a <= 0.02) continue
        const size = s.size * (0.55 + 0.65 * bell * (1 - 0.35 * e))
        if (Math.abs(x - px2) + Math.abs(y - py2) > 1.5) {
          ctx.strokeStyle = `rgba(${rgb},${(Math.min(1, a) * 0.2).toFixed(3)})`
          ctx.lineWidth = Math.max(0.6, size * 0.45)
          ctx.beginPath()
          ctx.moveTo(px2, py2)
          ctx.lineTo(x, y)
          ctx.stroke()
        }
        ctx.fillStyle = `rgba(${rgb},${Math.min(1, a).toFixed(3)})`
        ctx.fillRect(x - size / 2, y - size / 2, size, size)
      }

      if (running) raf = requestAnimationFrame(draw)
    }

    const wake = () => {
      const p = getProgress()
      if (p > 0.008 && p < 0.999) {
        if (!running) {
          running = true
          raf = requestAnimationFrame(draw)
        }
      } else if (running) {
        running = false
        if (raf) cancelAnimationFrame(raf)
        raf = 0
        ctx.clearRect(0, 0, w, h)
      }
    }

    const onResize = () => {
      resize()
      wake()
    }

    resize()
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', onResize)
    wake()

    return () => {
      running = false
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', onResize)
    }
  }, [sectionRef, ratio])

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-30 h-full w-full" />
}
