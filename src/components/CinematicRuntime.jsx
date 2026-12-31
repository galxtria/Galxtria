import { useEffect, useRef } from 'react'
import Lenis from 'lenis'

export function CinematicRuntime() {
  const cursorRef = useRef(null)
  const dotRef = useRef(null)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let lenis
    let raf
    if (!reduce) {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true, lerp: .085, syncTouch: false })
      const frame = (time) => { lenis.raf(time); raf = requestAnimationFrame(frame) }
      raf = requestAnimationFrame(frame)
    }
    const cursor = cursorRef.current
    const dot = dotRef.current
    const fine = window.matchMedia('(pointer:fine)').matches
    if (!cursor || !dot || !fine || reduce) return () => { lenis?.destroy(); if (raf) cancelAnimationFrame(raf) }
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, frameId
    const move = (event) => { tx = event.clientX; ty = event.clientY; cursor.classList.add('is-visible') }
    const animate = () => { x += (tx - x) * .16; y += (ty - y) * .16; cursor.style.transform = `translate3d(${x}px,${y}px,0)`; dot.style.transform = `translate3d(${tx}px,${ty}px,0)`; frameId = requestAnimationFrame(animate) }
    const over = (event) => { if (event.target.closest('a,button,[data-cursor="view"],input,textarea')) cursor.classList.add('is-active') }
    const out = (event) => { if (event.target.closest('a,button,[data-cursor="view"],input,textarea')) cursor.classList.remove('is-active') }
    window.addEventListener('pointermove', move, { passive:true }); document.addEventListener('pointerover', over); document.addEventListener('pointerout', out); frameId=requestAnimationFrame(animate)
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerover', over); document.removeEventListener('pointerout', out); cancelAnimationFrame(frameId); lenis?.destroy(); if (raf) cancelAnimationFrame(raf) }
  }, [])
  return <><span ref={cursorRef} className="cinematic-cursor" aria-hidden>+</span><span ref={dotRef} className="cinematic-cursor-dot" aria-hidden /></>
}
