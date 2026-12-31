import { useEffect, useRef } from 'react'

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value))
const ease = (value) => value * value * (3 - 2 * value)

export function ReferenceSplash({ onComplete }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const context = canvas.getContext('2d')
    if (!context) return undefined
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const stars = Array.from({ length: 1800 }, (_, index) => ({
      x: ((index * 0.61803398875) % 1) * 2 - 1,
      y: ((index * 0.75487766625) % 1) * 2 - 1,
      size: index % 19 === 0 ? 2.8 : index % 7 === 0 ? 1.45 : 0.52,
      alpha: index % 19 === 0 ? 0.82 : 0.2 + (index % 11) * 0.028,
      phase: (index * 1.73) % 6.28,
    }))
    let frame = 0
    const started = performance.now()
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * ratio)
      canvas.height = Math.floor(window.innerHeight * ratio)
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    const draw = (now) => {
      const elapsed = (now - started) / 1000
      const reveal = reduce ? 1 : ease(clamp((elapsed - 3.55) / 1.2))
      const alphaIn = reduce ? 0 : clamp(elapsed / 0.8)
      const fade = alphaIn * (1 - reveal)
      const loading = Math.round(clamp(elapsed / 4.75) * 100)
      context.fillStyle = '#222124'
      context.fillRect(0, 0, window.innerWidth, window.innerHeight)
      for (const star of stars) {
        const drift = Math.sin(elapsed * 0.18 + star.phase) * 0.012
        const x = (star.x * (1 - reveal * 0.82) + drift) * window.innerWidth * 0.5 + window.innerWidth * 0.5
        const y = (star.y * (1 - reveal * 0.82)) * window.innerHeight * 0.5 + window.innerHeight * 0.5
        const radius = star.size * (1 + reveal * 2.2)
        context.globalAlpha = fade * star.alpha
        context.fillStyle = '#f3f5ee'
        if (star.size > 2) {
          context.shadowColor = '#f3f5ee'
          context.shadowBlur = 12
        } else context.shadowBlur = 0
        context.beginPath()
        context.arc(x, y, radius, 0, Math.PI * 2)
        context.fill()
      }
      context.shadowBlur = 0
      context.globalAlpha = fade * 0.92
      context.fillStyle = '#f3f5ee'
      context.font = '12px Arial, sans-serif'
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillText(`${loading}%`, window.innerWidth * 0.5, window.innerHeight * 0.5)
      context.globalAlpha = 1
      if (elapsed < 4.9 && !reduce) frame = requestAnimationFrame(draw)
      else {
        context.clearRect(0, 0, window.innerWidth, window.innerHeight)
        onComplete?.()
      }
    }
    resize()
    window.addEventListener('resize', resize)
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [onComplete])

  return <div className="reference-splash" aria-hidden="true"><canvas ref={canvasRef} /></div>
}
