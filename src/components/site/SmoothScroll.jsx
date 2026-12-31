import { useEffect } from 'react'
import Lenis from 'lenis'

export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true })
    window.__lenis = lenis
    if (document.body.dataset.preloading === 'true') {
      lenis.stop()
    }
    return () => {
      window.__lenis = undefined
      lenis.destroy()
    }
  }, [])

  return null
}
