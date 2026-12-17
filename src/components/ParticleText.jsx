import { useEffect, useRef, useState } from 'react'

/**
 * Label kecil yang berubah menjadi partikel saat hover.
 * Teks DOM disembunyikan sementara, lalu partikel berkumpul membentuk huruf
 * yang sama dengan warna teks saat itu juga. Cocok untuk label di dalam button.
 */
export function ParticleText({ text, className = '' }) {
  const wrapRef = useRef(null)
  const textRef = useRef(null)
  const canvasRef = useRef(null)
  const [active, setActive] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  useEffect(() => {
    if (!active) return
    const textEl = textRef.current
    const canvas = canvasRef.current
    if (!textEl || !canvas) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setActive(false)
      return
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = textEl.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const padX = 14
    const padY = 10
    const cw = Math.ceil(rect.width + padX * 2)
    const ch = Math.ceil(rect.height + padY * 2)
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(cw * dpr)
    canvas.height = Math.round(ch * dpr)
    canvas.style.width = `${cw}px`
    canvas.style.height = `${ch}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const cs = getComputedStyle(textEl)
    const fontSize = parseFloat(cs.fontSize) || 12
    const font = `${cs.fontStyle} ${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`
    const off = document.createElement('canvas')
    off.width = cw
    off.height = ch
    const octx = off.getContext('2d', { willReadFrequently: true })
    if (!octx) return
    octx.fillStyle = '#fff'
    octx.font = font
    octx.textAlign = 'center'
    octx.textBaseline = 'middle'
    octx.fillText(text, cw / 2, ch / 2)
    const data = octx.getImageData(0, 0, cw, ch).data
    const pts = []
    for (let y = 0; y < ch; y += 1) {
      for (let x = 0; x < cw; x += 1) {
        if (data[(y * cw + x) * 4 + 3] > 110) pts.push([x, y])
      }
    }
    if (!pts.length) return

    const particles = pts.map(([x, y]) => {
      const ang = Math.random() * Math.PI * 2
      const amp = 2 + Math.random() * 5
      return {
        tx: x,
        ty: y + 0.5,
        ox: Math.cos(ang) * amp,
        oy: Math.sin(ang) * amp * 0.7,
        delay: Math.random() * 0.12,
        dur: 0.28 + Math.random() * 0.24,
        ph: Math.random() * Math.PI * 2,
        size: 0.85 + Math.random() * 0.7,
      }
    })
    const color = cs.color || '#111'
    const started = performance.now()
    let raf = 0
    const tick = (now) => {
      const t = (now - started) / 1000
      ctx.clearRect(0, 0, cw, ch)
      ctx.fillStyle = color
      for (const p of particles) {
        const u = Math.max(0, Math.min(1, (t - p.delay) / p.dur))
        if (u <= 0) continue
        const ease = 1 - Math.pow(1 - u, 3)
        const x = p.tx + p.ox * (1 - ease)
        const y = p.ty + p.oy * (1 - ease) + Math.sin(t * 2.2 + p.ph) * 0.35 * ease
        const a = Math.min(1, u * 2.2) * (0.78 + 0.22 * Math.sin(t * 3 + p.ph))
        ctx.globalAlpha = a
        const s = p.size * (0.75 + 0.25 * ease)
        ctx.fillRect(x - s / 2, y - s / 2, s, s)
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ctx.clearRect(0, 0, cw, ch)
    }
  }, [active, text])

  const onEnter = (e) => {
    if (e.pointerType === 'touch') return
    if (window.matchMedia?.('(hover: hover)').matches === false) return
    setActive(true)
  }
  const onLeave = () => setActive(false)

  return (
    <span
      ref={wrapRef}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      className={`relative inline-flex items-center justify-center ${className}`}
    >
      <span ref={textRef} className={`inline-block transition-opacity duration-150 ${active ? 'opacity-0' : 'opacity-100'}`}>
        {text}
      </span>
      <canvas
        ref={canvasRef}
        aria-hidden
        className={`pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150 ${
          active ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </span>
  )
}
