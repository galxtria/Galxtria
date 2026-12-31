import { useEffect, useRef } from 'react'

export function CustomCursor() {
  const ringRef = useRef(null)
  const labelRef = useRef(null)
  const dotRef = useRef(null)

  useEffect(() => {
    const coarse = window.matchMedia?.('(hover: none), (pointer: coarse)').matches
    if (coarse) return undefined

    const ring = ringRef.current
    const label = labelRef.current
    const dot = dotRef.current
    if (!ring || !dot || !label) return undefined

    let mx = -100
    let my = -100
    let rx = -100
    let ry = -100
    let raf = 0

    const onMove = (e) => {
      mx = e.clientX
      my = e.clientY
      dot.style.transform = `translate3d(${mx - 3}px, ${my - 3}px, 0)`

      const hit = e.target?.closest?.('[data-cursor], a, button')
      const mode = hit?.getAttribute?.('data-cursor') || (hit ? 'open' : '')
      if (mode) {
        const half = 39
        ring.classList.add('is-label')
        label.textContent = mode
        label.style.opacity = '1'
        ring.dataset.half = String(half)
      } else {
        ring.classList.remove('is-label')
        label.textContent = ''
        label.style.opacity = '0'
        ring.dataset.half = '17'
      }
    }

    const tick = () => {
      raf = requestAnimationFrame(tick)
      rx += (mx - rx) * 0.2
      ry += (my - ry) * 0.2
      const half = Number(ring.dataset.half || 17)
      ring.style.transform = `translate3d(${(rx - half).toFixed(1)}px, ${(ry - half).toFixed(1)}px, 0)`
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <div ref={ringRef} className="g-cursor-ring" aria-hidden="true">
        <span ref={labelRef} className="g-cursor-label" />
      </div>
      <div ref={dotRef} className="g-cursor-dot" aria-hidden="true" />
    </>
  )
}
