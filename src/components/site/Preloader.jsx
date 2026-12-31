import { useEffect, useLayoutEffect, useState } from 'react'

const STORAGE_KEY = 'galxtria-mono-preloader'
const BLOCK_KEYS = new Set([' ', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'])

export function Preloader() {
  const [active, setActive] = useState(false)
  const [dismissing, setDismissing] = useState(false)
  const [entered, setEntered] = useState(false)
  const [count, setCount] = useState(0)

  useLayoutEffect(() => {
    let shown = false
    try {
      shown = sessionStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      shown = false
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (shown || reduced) return undefined

    setActive(true)
    document.body.dataset.preloading = 'true'
    window.scrollTo(0, 0)
    window.__lenis?.stop()
    window.__preloaderHorizonMix = 1

    const prevent = (e) => {
      if (e.cancelable) e.preventDefault()
    }
    const preventKey = (e) => {
      if (BLOCK_KEYS.has(e.key)) prevent(e)
    }
    const lockScroll = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0)
    }

    window.addEventListener('wheel', prevent, { passive: false })
    window.addEventListener('touchmove', prevent, { passive: false })
    window.addEventListener('keydown', preventKey, { passive: false })
    window.addEventListener('scroll', lockScroll)

    return () => {
      window.removeEventListener('wheel', prevent)
      window.removeEventListener('touchmove', prevent)
      window.removeEventListener('keydown', preventKey)
      window.removeEventListener('scroll', lockScroll)
    }
  }, [])

  useEffect(() => {
    if (!active) return undefined
    const timer = window.setTimeout(() => setEntered(true), 220)
    return () => window.clearTimeout(timer)
  }, [active])

  useEffect(() => {
    if (!active) return undefined
    const start = performance.now()
    const holdMs = 550
    const countDurationMs = 1350
    let raf = 0
    let dissolveRaf = 0
    const timers = []

    const stepCount = () => {
      const elapsed = performance.now() - start - holdMs
      if (elapsed < 0) {
        raf = requestAnimationFrame(stepCount)
        return
      }
      const p = Math.min(elapsed / countDurationMs, 1)
      setCount(Math.round(p * p * (3 - 2 * p) * 100))
      if (p < 1) {
        raf = requestAnimationFrame(stepCount)
        return
      }

      timers.push(window.setTimeout(() => {
        setEntered(false)
        timers.push(window.setTimeout(() => {
          const dissolveStart = performance.now()
          const dissolveMs = 1100
          const stepDissolve = (now) => {
            const dp = Math.min((now - dissolveStart) / dissolveMs, 1)
            const eased = dp < 0.5 ? 4 * dp * dp * dp : 1 - ((-2 * dp + 2) ** 3) / 2
            window.__preloaderHorizonMix = 1 - eased
            if (dp < 1) {
              dissolveRaf = requestAnimationFrame(stepDissolve)
            } else {
              window.__preloaderHorizonMix = 0
            }
          }
          dissolveRaf = requestAnimationFrame(stepDissolve)

          timers.push(window.setTimeout(() => {
            cancelAnimationFrame(dissolveRaf)
            window.__preloaderHorizonMix = 0
            document.body.dataset.preloading = 'false'
            window.__lenis?.resize()
            window.__lenis?.start()
            try {
              sessionStorage.setItem(STORAGE_KEY, '1')
            } catch {
              /* ignore */
            }
            setDismissing(true)
            timers.push(window.setTimeout(() => setActive(false), 650))
          }, 1100))
        }, 240))
      }, 280))
    }

    raf = requestAnimationFrame(stepCount)
    return () => {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(dissolveRaf)
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [active])

  if (!active) return null

  return (
    <div className="preloader" data-dismissing={dismissing}>
      <span className="preloader-count t-20" data-entered={entered}>
        {String(count).padStart(3, '0')}
      </span>
      <span className="preloader-label">Galxtria · Bali</span>
    </div>
  )
}
