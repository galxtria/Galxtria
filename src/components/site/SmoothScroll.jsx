import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: false })
    window.__lenis = lenis

    if (document.body.dataset.preloading === 'true') {
      lenis.stop()
    }

    lenis.on('scroll', ScrollTrigger.update)

    const onTick = (time) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)

    document.fonts?.ready?.then(() => {
      ScrollTrigger.refresh()
    })

    return () => {
      gsap.ticker.remove(onTick)
      lenis.off('scroll', ScrollTrigger.update)
      window.__lenis = undefined
      lenis.destroy()
    }
  }, [])

  return null
}
