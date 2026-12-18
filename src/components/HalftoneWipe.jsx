import { useEffect, useRef } from 'react'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}

/**
 * Halftone / dot wipe monokrom: saat scroll melewati Hero yang di-pin, titik-titik
 * warna background tumbuh menutup layar lalu menyusut membuka Selected Work.
 */
export function HalftoneWipe() {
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
    let cells = []
    const STEP = 20
    const ROW = 17.32
    const MAX_R = 16.4

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cells = []
      let row = 0
      for (let y = -STEP; y <= h + STEP; y += ROW, row++) {
        const offset = row % 2 ? STEP / 2 : 0
        for (let x = -STEP + offset; x <= w + STEP; x += STEP) {
          const n = hash2(x * 0.013, y * 0.017)
          cells.push({
            x,
            y,
            order1: (1 - y / Math.max(1, h)) * 0.55 + n * 0.45,
            order2: (y / Math.max(1, h)) * 0.45 + n * 0.55,
          })
        }
      }
    }

    const getProgress = () => {
      const sticky = document.querySelector('.hero-sticky')
      const unit = sticky?.offsetHeight || window.innerHeight
      return window.scrollY / Math.max(1, unit)
    }

    const draw = () => {
      raf = 0
      const p = getProgress()
      ctx.clearRect(0, 0, w, h)
      if (p <= 0.46 || p >= 0.9) return
      const dark = document.documentElement.classList.contains('dark')
      const bg = dark ? '#0b0b0d' : '#ffffff'
      const growing = p < 0.68
      const g = growing ? clamp((p - 0.46) / 0.22) : clamp((p - 0.68) / 0.22)
      ctx.fillStyle = bg
      ctx.beginPath()
      let any = false
      for (const c of cells) {
        let r
        if (growing) {
          const appear = clamp((g * 1.35 - c.order1) / 0.3)
          if (appear <= 0.001) continue
          r = MAX_R * appear * appear * (3 - 2 * appear)
        } else {
          const gone = clamp((g * 1.35 - c.order2) / 0.3)
          if (gone >= 0.999) continue
          r = MAX_R * (1 - gone * gone * (3 - 2 * gone))
        }
        if (r < 0.35) continue
        ctx.moveTo(c.x + r, c.y)
        ctx.arc(c.x, c.y, r, 0, Math.PI * 2)
        any = true
      }
      if (any) ctx.fill()
    }

    // Gambar hanya saat posisi scroll berubah (hemat CPU saat diam).
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }

    const onResize = () => {
      resize()
      schedule()
    }

    resize()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', onResize)
    schedule()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[60] h-full w-full" />
}
