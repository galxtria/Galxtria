import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLang } from '../LanguageContext.jsx'
import { SOCIALS } from '../data/portfolio.js'
import { SocialPill } from './Social.jsx'
import { CvPreviewModal } from './CvModal.jsx'
import { ParticleAgent } from './ParticleAgent.jsx'

export function HeroAgent({
  onActiveChange,
  proximity = false,
  arrivalStart = true,
  splashArrival = false,
  wideCanvas = false,
}) {
  const [active, setActive] = useState(false)
  const lit = active || proximity
  const [pulseTick, setPulseTick] = useState(0)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const setBoth = (v) => {
    setActive(v)
    onActiveChange?.(v)
  }

  const handleLeave = () => setBoth(false)

  // Klik: knock partikel + ripple; di touch juga tampilkan teks 1.5 detik.
  const handleClick = () => {
    setPulseTick((n) => n + 1)
    const canHover = window.matchMedia?.('(hover: hover)').matches
    if (canHover && lit) return
    setBoth(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setBoth(false), 1500)
  }

  return (
    <div
      data-active={lit ? 'true' : 'false'}
      onPointerLeave={handleLeave}
      onClick={handleClick}
      className="hero-agent relative h-full w-full select-none"
    >
      <ParticleAgent
        state="error"
        followCursor={false}
        reactToCursor
        crown={!lit}
        demonKing
        arrivalStart={arrivalStart}
        splashArrival={splashArrival}
        wideCanvas={wideCanvas}
        pulseTick={pulseTick}
        className="relative h-full w-full"
      />
    </div>
  )
}

// ── Hero: particle agent di tengah, info kiri-bawah + sosmed kanan-bawah ──


function PixelPortrait() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const image = new Image()
    image.src = '/portrait-cutout.png'
    const draw = () => {
      const rect = canvas.getBoundingClientRect()
      const scale = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(rect.width * scale))
      canvas.height = Math.max(1, Math.floor(rect.height * scale))
      const ctx = canvas.getContext('2d')
      ctx.imageSmoothingEnabled = false
      const pixelSize = Math.max(2, Math.round(canvas.width / 400))
      const lowWidth = Math.ceil(canvas.width / pixelSize)
      const lowHeight = Math.ceil(canvas.height / pixelSize)
      const buffer = document.createElement('canvas')
      buffer.width = lowWidth
      buffer.height = lowHeight
      const bctx = buffer.getContext('2d')
      bctx.imageSmoothingEnabled = true
      const ratio = Math.min(lowWidth / image.width, lowHeight / image.height)
      const width = image.width * ratio
      const height = image.height * ratio
      bctx.drawImage(image, (lowWidth - width) / 2, lowHeight - height, width, height)
      const data = bctx.getImageData(0, 0, lowWidth, lowHeight)
      for (let i = 0; i < data.data.length; i += 4) {
        const luminance = data.data[i] * .299 + data.data[i + 1] * .587 + data.data[i + 2] * .114
        const isLight = !document.documentElement.classList.contains('dark')
        const shirtBoost = isLight && (i / 4 / lowWidth / lowHeight) > 0.56 ? -78 : 0
        const value = Math.max(12, Math.min(255, Math.round((luminance + shirtBoost) / 24) * 24))
        data.data[i] = value
        data.data[i + 1] = value
        data.data[i + 2] = value
        data.data[i + 3] = data.data[i + 3] > 10 ? 255 : 0
      }
      bctx.putImageData(data, 0, 0)
      ctx.drawImage(buffer, 0, 0, lowWidth, lowHeight, 0, 0, canvas.width, canvas.height)
    }
    image.onload = draw
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])
  return <canvas ref={canvasRef} aria-label="Pixel portrait of Galxtria" role="img" className="hero-pixel-canvas h-full w-full" />
}

export function Hero({ visible }) {
  const { t } = useLang()
  const [cvOpen, setCvOpen] = useState(false)
  const sectionRef = useRef(null)
  useEffect(() => {
    const section = sectionRef.current
    if (!section || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const onMove = (event) => {
      const rect = section.getBoundingClientRect()
      section.style.setProperty('--hero-mx', (((event.clientX - rect.left) / rect.width - .5) * 2).toFixed(3))
      section.style.setProperty('--hero-my', (((event.clientY - rect.top) / rect.height - .5) * 2).toFixed(3))
    }
    section.addEventListener('pointermove', onMove, { passive: true })
    return () => section.removeEventListener('pointermove', onMove)
  }, [])
  return (
    <section id="home" ref={sectionRef} data-hero-ready={visible ? 'true' : 'false'} className="hero-reference relative min-h-[100svh] overflow-hidden bg-[#f2f2f0] text-[#111] dark:bg-[#101014] dark:text-white">
      <div aria-hidden className="hero-reference-grid absolute inset-0" />
      <div aria-hidden className="hero-scene-word hero-scene-word-top">GALXTRIA</div>
      <div aria-hidden className="hero-scene-word hero-scene-word-bottom">DIGITAL MAKER</div>
      <div aria-hidden className="hero-scene-axis hero-scene-axis-left"><span>SCROLL TO EXPLORE</span><i /></div>
      <div aria-hidden className="hero-scene-axis hero-scene-axis-right"><span>01 — 05</span><i /></div>
      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1500px] flex-col px-5 pb-5 pt-5 md:px-10">
        <div className="h-12" />
        <div className="relative flex flex-1 items-center justify-center">
          <div className="hero-reference-portrait absolute inset-x-0 bottom-0 mx-auto h-[78svh] w-[min(96vw,850px)] md:h-[88svh] md:w-[min(62vw,900px)]">
            <PixelPortrait />
            <div aria-hidden className="hero-reference-scan" />
          </div>
          <div className="hero-reference-meta relative z-10 flex w-full items-center justify-between gap-8 self-center pt-[28svh] md:pt-[18svh]">
            <div className="max-w-[235px] text-[11px] uppercase leading-[1.45] tracking-[.12em] text-black/75 dark:text-white/80 md:text-[13px]"><strong className="block text-base tracking-[.02em] text-black dark:text-white md:text-xl">Galxtria</strong><span>// Portfolio</span><span className="block">©2026</span></div>
            <div className="max-w-[245px] text-right text-[11px] uppercase leading-[1.5] tracking-[.11em] text-black/75 dark:text-white/80 md:text-[13px]">Independent creative coder building thoughtful digital products for ambitious teams and brands.</div>
          </div>
        </div>
        <footer className="flex items-end justify-between text-[10px] uppercase tracking-[.18em] text-black/65 dark:text-white/65"><span>{t('hero_role')}<br /><span className="text-black/40 dark:text-white/40">{t('hero_tagline')}</span></span><div className="flex items-center gap-2"><button onClick={() => setCvOpen(true)} className="rounded-full border border-black/35 px-4 py-2 text-black transition hover:bg-black hover:text-white dark:border-white/40 dark:text-white dark:hover:bg-white dark:hover:text-black">{t('hero_cv')}</button>{SOCIALS.slice(0, 2).map((social) => <SocialPill key={social.label} s={social} className="hidden rounded-full border border-black/20 px-3 py-2 text-black/70 dark:border-white/20 dark:text-white/70 md:inline-flex" />)}</div><span>Scroll ↓</span></footer>
      </div>
      {cvOpen && createPortal(<CvPreviewModal onClose={() => setCvOpen(false)} />, document.body)}
    </section>
  )
}

// ── Thumbnail: selalu uniform cover (patokan: shot landscape My Music).
// Shot HP pun di-crop cover agar ukurannya SAMA persis dengan shot web —
// tanpa mockup HP & tanpa layer blur (blur-2xl repaint tiap frame saat expand → animasi patah).
