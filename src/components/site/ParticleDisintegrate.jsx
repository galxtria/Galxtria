import { forwardRef, useImperativeHandle, useRef } from 'react'

const DEFAULT_OPTS = {
  direction: 'left',
  duration: 600,
  particlesAmountCoefficient: 8,
  oscillationCoefficient: 46,
  canvasPadding: 54,
}

export const ParticleDisintegrate = forwardRef(function ParticleDisintegrate(
  { children, className = '', elClassName = '', direction = 'left', duration = 600, particlesAmountCoefficient = 8 },
  ref
) {
  const wrapperRef = useRef(null)
  const elRef = useRef(null)
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const particlesRef = useRef([])
  const lastProgressRef = useRef(0)
  const lastRunRef = useRef(0)

  const opts = {
    ...DEFAULT_OPTS,
    direction,
    duration,
    particlesAmountCoefficient,
  }
  const horizontal = opts.direction === 'left' || opts.direction === 'right'

  const setWipe = (percent) => {
    const wrapper = wrapperRef.current
    const el = elRef.current
    if (!wrapper || !el) return
    const fn = horizontal ? 'translateX' : 'translateY'
    const sign = opts.direction === 'left' || opts.direction === 'top' ? percent : -percent
    wrapper.style.transform = percent === 0 ? 'none' : `${fn}(${sign}%)`
    el.style.transform = percent === 0 ? 'none' : `${fn}(${-sign}%)`
  }

  const spawnParticle = (x, y, death) => {
    particlesRef.current.push({
      startX: x,
      startY: y,
      x: 0,
      y: 0,
      angle: Math.random() * 360 - 180,
      counter: 0,
      increase: (2 * Math.PI) / 100,
      life: 0,
      death: death - 20 + Math.random() * 40,
      speed: Math.random() * 4 - 2,
      size: Math.floor(Math.random() * 3) + 1,
    })
  }

  const disintegrate = () => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    if (animRef.current !== null || Date.now() - lastRunRef.current < 900) return
    const wrapper = wrapperRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!wrapper || !canvas || !ctx) return

    lastProgressRef.current = 0
    particlesRef.current = []
    const rect = wrapper.getBoundingClientRect()
    canvas.width = rect.width + opts.canvasPadding * 2
    canvas.height = rect.height + opts.canvasPadding * 2
    const color = getComputedStyle(document.documentElement).getPropertyValue('--ink-primary').trim() || '#f4f4f4'
    const start = performance.now()
    let rebuilt = false

    const tick = (now) => {
      const p = Math.min((now - start) / opts.duration, 1)
      const eased = 101 * (p < 0.5 ? 4 * p * p * p : 1 - ((-2 * p + 2) ** 3) / 2)
      if (!rebuilt) setWipe(eased)

      if (p < 1) {
        const delta = p - lastProgressRef.current
        lastProgressRef.current = p
        let sx = opts.canvasPadding
        let sy = opts.canvasPadding
        const travel = (horizontal ? rect.width : rect.height) * p + 80 * delta
        if (horizontal) {
          sx += opts.direction === 'left' ? travel : rect.width - travel
        } else {
          sy += opts.direction === 'top' ? travel : rect.height - travel
        }
        const death = (60 * opts.duration) / 1000
        let count = Math.floor(opts.particlesAmountCoefficient * (90 * delta + 1))
        while (count-- > 0) {
          spawnParticle(
            sx + (horizontal ? 0 : rect.width * Math.random()),
            sy + (horizontal ? rect.height * Math.random() : 0),
            death
          )
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const list = particlesRef.current
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const pt = list[i]
        pt.life += 1
        if (pt.life >= pt.death) {
          list.splice(i, 1)
          continue
        }
        pt.x += pt.speed
        pt.y = Math.sin(pt.counter) * opts.oscillationCoefficient * (pt.life / pt.death) * 0.12
        pt.counter += pt.increase
        const alpha = 1 - pt.life / pt.death
        const px = pt.startX + pt.x
        const py = pt.startY + pt.y + Math.sin((pt.angle * Math.PI) / 180) * pt.life * 0.35
        ctx.globalAlpha = Math.max(0, alpha)
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(px, py, pt.size * 0.55, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      if (p < 1 || list.length > 0) {
        if (p >= 1 && !rebuilt) {
          rebuilt = true
          wrapper.style.opacity = '0'
          wrapper.style.filter = 'blur(8px)'
          setWipe(0)
          requestAnimationFrame(() => {
            wrapper.style.opacity = '1'
            wrapper.style.filter = 'blur(0px)'
          })
        }
        animRef.current = requestAnimationFrame(tick)
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        animRef.current = null
        lastRunRef.current = Date.now()
      }
    }

    animRef.current = requestAnimationFrame(tick)
  }

  useImperativeHandle(ref, () => ({ disintegrate }))

  return (
    <span className={`particle-disintegrate ${className}`.trim()}>
      <span ref={wrapperRef} className="particle-disintegrate-wrapper">
        <span ref={elRef} className={`particle-disintegrate-el ${elClassName}`.trim()}>
          {children}
        </span>
      </span>
      <canvas ref={canvasRef} className="particle-disintegrate-canvas" aria-hidden="true" />
    </span>
  )
})
