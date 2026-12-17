import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLang } from '../LanguageContext.jsx'
import { SOCIALS } from '../data/portfolio.js'
import { SocialPill } from './Social.jsx'
import { CvPreviewModal } from './CvModal.jsx'
import { Magnetic } from './primitives.jsx'
import { ParticleAgent } from './ParticleAgent.jsx'
import { HeroWordParticles } from './HeroWordParticles.jsx'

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

export function Hero({ visible }) {
  const { t } = useLang()
  const [cvOpen, setCvOpen] = useState(false)
  const [agentActive, setAgentActive] = useState(false)
  const [nearAgent, setNearAgent] = useState(false)
  const sectionRef = useRef(null)

  // Parallax mouse via CSS variable; trigger partikel ditangani HeroWordParticles
  // berdasarkan seluruh area kanvas (sampai huruf paling ujung).
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    let raf = 0
    let mx = 0
    let my = 0
    const apply = () => {
      raf = 0
      section.style.setProperty('--hero-mx', mx.toFixed(3))
      section.style.setProperty('--hero-my', my.toFixed(3))
    }
    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      const rect = section.getBoundingClientRect()
      mx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / ((rect.width / 2) || 1)))
      my = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / ((rect.height / 2) || 1)))
      if (!raf) raf = requestAnimationFrame(apply)
    }
    const onLeave = () => {
      mx = 0
      my = 0
      if (!raf) raf = requestAnimationFrame(apply)
    }
    section.addEventListener('pointermove', onMove, { passive: true })
    section.addEventListener('pointerleave', onLeave)
    return () => {
      section.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerleave', onLeave)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const wordActive = agentActive || nearAgent

  return (
    <section
      id="home"
      ref={sectionRef}
      data-hero-ready={visible ? 'true' : 'false'}
      className="hero-reveal relative flex min-h-[100svh] flex-col overflow-hidden bg-white dark:bg-[#0b0b0d] pt-24 md:pt-28"
    >
      {/* Cahaya lembut dari atas, di belakang figur */}
      <div aria-hidden className="hero-toplight pointer-events-none absolute inset-x-0 top-0 z-0 h-[82svh]" />
      {/* Grain halus supaya latar tidak terasa flat */}
      <div aria-hidden className="hero-grain pointer-events-none absolute inset-0 z-[1]" />
      <div className="flex w-full flex-1 flex-col justify-center px-4 md:px-8">
        <div className="relative mx-auto w-full max-w-[1400px]">
          <h1 className="sr-only">Galxtria — Frontend Developer</h1>

          {/* Tulisan partikel GALXTRIA di belakang figur, muncul saat hover */}
          <HeroWordParticles active={wordActive} onHoverChange={setNearAgent} />

          {/* Baris: info kiri — particle agent tengah — sosmed kanan */}
          <div className="relative z-10 grid gap-8 md:grid-cols-[1fr_auto_1fr] md:gap-4 items-end">
            <div
              className="hero-side order-2 md:order-1 text-center md:text-left md:pb-20"
              style={{ transitionDelay: visible ? '120ms' : '0ms' }}
            >
              <p className="text-xl font-bold">{t('hero_role')}</p>
              <p className="mx-auto md:mx-0 mt-1 max-w-[280px] text-[13px] leading-relaxed text-black/55 dark:text-white/55">
                {t('hero_tagline')}
              </p>
              <p className="mx-auto md:mx-0 mt-3 flex max-w-[280px] items-center justify-center md:justify-start gap-1.5 text-[12px] font-medium text-black/55 dark:text-white/55">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                Denpasar, Bali, Indonesia
              </p>
              <Magnetic>
                <button
                  onClick={() => setCvOpen(true)}
                  className="btn-shine mt-4 inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-[12px] font-semibold text-white hover:bg-zinc-800 transition-colors dark:bg-white dark:text-black dark:hover:bg-zinc-200"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  {t('hero_cv')}
                </button>
              </Magnetic>
              {cvOpen && createPortal(<CvPreviewModal onClose={() => setCvOpen(false)} />, document.body)}
            </div>

            {/* Particle agent: diperbesar dengan mahkota */}
            <div
              data-hero-depth="portrait"
              className="order-1 md:order-2 mx-auto md:mx-0 w-[min(92vw,360px)] h-[455px] sm:w-[430px] sm:h-[550px] md:h-[82svh] md:w-[min(64svh,660px)] md:flex md:justify-center md:justify-self-center"
            >
              <div
                data-visible={visible ? 'true' : 'false'}
                className="hero-portrait-enter h-full w-full"
              >
                <div className="hero-mouse-parallax relative h-full w-full">
                  <div aria-hidden data-lit={wordActive ? 'true' : 'false'} className="hero-aura" />
                  <HeroAgent
                    onActiveChange={setAgentActive}
                    proximity={nearAgent}
                    arrivalStart={visible}
                    splashArrival
                    wideCanvas
                  />
                </div>
              </div>
            </div>

            <div
              className="hero-side order-3 flex md:justify-end justify-center md:pb-20"
              style={{ transitionDelay: visible ? '220ms' : '0ms' }}
            >
              <div className="flex md:flex-col flex-wrap justify-center gap-2.5">
                {SOCIALS.map((s) => (
                  <SocialPill
                    key={s.label}
                    s={s}
                    className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-2 text-[13px] font-medium text-black/70 shadow-sm hover:border-black hover:text-black transition-colors dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:border-white dark:hover:text-white"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── Thumbnail: selalu uniform cover (patokan: shot landscape My Music).
// Shot HP pun di-crop cover agar ukurannya SAMA persis dengan shot web —
// tanpa mockup HP & tanpa layer blur (blur-2xl repaint tiap frame saat expand → animasi patah).
