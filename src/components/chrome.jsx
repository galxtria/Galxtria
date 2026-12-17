import { useEffect, useRef, useState } from 'react'
import { useLang } from '../LanguageContext.jsx'
import { safeTrack } from '../utils/helpers.js'

const DOT_SECTIONS = ['work', 'skills', 'experience', 'contact']

export function SectionDots({ visible }) {
  const [current, setCurrent] = useState('work')
  const fillRef = useRef(null)
  const thumbRef = useRef(null)
  const { t } = useLang()

  useEffect(() => {
    if (!visible) return
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0
      const fill = fillRef.current
      if (fill) {
        fill.style.transform = `scaleY(${p.toFixed(4)})`
        const h = fill.parentElement?.clientHeight || 0
        if (thumbRef.current) {
          thumbRef.current.style.transform = `translate3d(-50%, ${(p * h - 2.5).toFixed(1)}px, 0)`
        }
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [visible])

  useEffect(() => {
    if (!visible) return
    const obs = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) setCurrent(en.target.id)
        }
      },
      { rootMargin: '-40% 0px -55% 0px' }
    )
    DOT_SECTIONS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [visible])

  if (!visible) return null
  const label = (id) => {
    if (id === 'work') return t('nav_work')
    if (id === 'skills') return t('nav_skills')
    if (id === 'experience') return t('nav_experience')
    return t('nav_contact')
  }
  return (
    <nav aria-label={t('nav_menu')} className="section-dots">
      <span aria-hidden className="section-dots-track">
        <span ref={fillRef} className="section-dots-fill" />
      </span>
      <span ref={thumbRef} aria-hidden className="section-dots-thumb" />
      {DOT_SECTIONS.map((id) => (
        <button
          key={id}
          onClick={() => {
            setCurrent(id)
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
          }}
          aria-label={label(id)}
          aria-current={current === id ? 'true' : undefined}
          className={`section-dot${current === id ? ' section-dot-on' : ''}`}
        >
          <span className="section-dot-tip">{label(id)}</span>
        </button>
      ))}
    </nav>
  )
}

// ── Splash tipografi: nama besar fade-blur lalu meluruh jadi partikel ──

export function Splash({ onFinish }) {
  const [show, setShow] = useState(false)
  const [dissolve, setDissolve] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const canvasRef = useRef(null)
  const titleRef = useRef(null)

  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setShow(true)))
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      const t = setTimeout(onFinish, 700)
      return () => {
        cancelAnimationFrame(raf)
        clearTimeout(t)
      }
    }
    const t1 = setTimeout(() => setDissolve(true), 760)
    const t2 = setTimeout(() => setLeaving(true), 1280)
    const t3 = setTimeout(onFinish, 1560)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [onFinish])

  useEffect(() => {
    if (!dissolve) return
    const canvas = canvasRef.current
    const title = titleRef.current
    if (!canvas || !title) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const vw = window.innerWidth
    const vh = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(vw * dpr)
    canvas.height = Math.round(vh * dpr)
    canvas.style.width = `${vw}px`
    canvas.style.height = `${vh}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const style = getComputedStyle(title)
    const fontSize = parseFloat(style.fontSize) || 64
    const font = `900 ${fontSize}px ${style.fontFamily || 'Archivo, Inter, system-ui, sans-serif'}`
    const rect = title.getBoundingClientRect()

    const off = document.createElement('canvas')
    off.width = vw
    off.height = vh
    const octx = off.getContext('2d', { willReadFrequently: true })
    if (!octx) return
    octx.fillStyle = '#fff'
    octx.font = font
    octx.textAlign = 'center'
    octx.textBaseline = 'middle'
    const chars = [...'GALXTRIA']
    const widths = chars.map((ch) => octx.measureText(ch).width)
    const tracking = -0.02 * fontSize
    const total = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1)
    let x = vw / 2 - total / 2
    const cy = rect.top + rect.height / 2
    for (let i = 0; i < chars.length; i++) {
      octx.fillText(chars[i], x + widths[i] / 2, cy)
      x += widths[i] + tracking
    }

    const data = octx.getImageData(0, 0, vw, vh).data
    const pts = []
    const step = vw < 640 ? 3 : 4
    for (let y = 0; y < vh; y += step) {
      for (let px = 0; px < vw; px += step) {
        if (data[(y * vw + px) * 4 + 3] > 120) pts.push([px, y])
      }
    }
    for (let i = pts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const tmp = pts[i]
      pts[i] = pts[j]
      pts[j] = tmp
    }
    if (!pts.length) return
    const count = Math.min(pts.length, vw < 640 ? 1600 : 3600)
    const particles = []
    for (let i = 0; i < count; i++) {
      const [px, py] = pts[i % pts.length]
      const ang = Math.random() * Math.PI * 2
      const speed = 40 + Math.random() * 210
      particles.push({
        x: px,
        y: py,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 55,
        delay: Math.random() * 0.14,
        life: 0.5 + Math.random() * 0.55,
        size: (vw < 640 ? 0.9 : 1.2) + Math.random() * 1.4,
      })
    }

    const color = document.documentElement.classList.contains('dark') ? '#f4f2ed' : '#111'
    const started = performance.now()
    let raf = 0
    const tick = (now) => {
      const t = (now - started) / 1000
      ctx.clearRect(0, 0, vw, vh)
      ctx.fillStyle = color
      for (const p of particles) {
        const u = Math.max(0, Math.min(1, (t - p.delay) / p.life))
        if (u >= 1) continue
        const ease = 1 - (1 - u) * (1 - u)
        const nx = p.x + p.vx * ease * 0.8
        const ny = p.y + p.vy * ease * 0.8
        const a = Math.pow(1 - u, 1.4)
        if (a < 0.02) continue
        ctx.globalAlpha = a
        const s = p.size * (0.6 + 0.6 * (1 - u))
        ctx.fillRect(nx - s / 2, ny - s / 2, s, s)
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [dissolve])

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white transition-opacity duration-500 ease-out dark:bg-[#0b0b0d] ${
        leaving ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden
        className={`pointer-events-none absolute inset-0 z-10 h-full w-full transition-opacity duration-150 ${
          dissolve ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <h1
        ref={titleRef}
        aria-label="Galxtria"
        className={`splash-brand relative z-0 whitespace-nowrap text-center font-black leading-none tracking-[-0.02em] text-[clamp(2.8rem,11.5vw,10rem)] transition-all duration-700 ease-out ${
          show ? 'translate-y-0 opacity-100 blur-0' : 'translate-y-4 opacity-0 blur-md'
        } ${dissolve ? '!opacity-0 !duration-150 !delay-0' : ''}`}
        style={{ fontFamily: 'Archivo, Inter, system-ui, sans-serif', transitionDelay: dissolve ? undefined : '100ms' }}
      >
        <span className="text-outline">GALX</span>
        <span className="text-black dark:text-white">TRIA</span>
      </h1>
      <p
        className={`mt-4 text-[12px] font-medium uppercase tracking-[0.3em] text-black/45 transition-all duration-700 ease-out dark:text-white/45 ${
          show ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
        } ${dissolve ? '!opacity-0 !duration-150 !delay-0' : ''}`}
        style={{ transitionDelay: dissolve ? undefined : '220ms' }}
      >
        Frontend Developer
      </p>
      <div className={`mt-8 h-px w-40 overflow-hidden bg-black/10 transition-opacity duration-300 dark:bg-white/10 ${dissolve ? 'opacity-0' : 'opacity-100'}`}>
        <div
          className={`h-full w-full origin-left bg-black/60 transition-transform duration-[1000ms] ease-out dark:bg-white/60 ${
            show ? 'scale-x-100' : 'scale-x-0'
          }`}
        />
      </div>
    </div>
  )
}

// ── Toggle bahasa: satu tombol, sekali pencet langsung ganti EN ↔ ID ──

export function LangToggle() {
  const { lang, setLang, t } = useLang()
  const isEN = lang === 'en'
  return (
    <button
      onClick={() => {
        const next = isEN ? 'id' : 'en'
        setLang(next)
        safeTrack('switch_lang', { lang: next })
      }}
      title={isEN ? 'Ganti ke Bahasa Indonesia' : 'Switch to English'}
      aria-label={`${t('lang_label')}: ${lang.toUpperCase()} → ${(isEN ? 'id' : 'en').toUpperCase()}`}
      className="group flex h-9 shrink-0 items-center rounded-full border border-black/10 bg-white/80 p-1 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-px hover:border-black/25 hover:shadow-md active:translate-y-0 active:scale-95 dark:border-white/15 dark:bg-white/[0.06] dark:hover:border-white/35"
    >
      <span className="relative grid grid-cols-2 rounded-full bg-black/[0.06] p-0.5 dark:bg-white/10">
        <span
          aria-hidden
          className={`absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-black shadow-[0_2px_8px_rgba(0,0,0,0.3)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] dark:bg-white dark:shadow-[0_2px_8px_rgba(0,0,0,0.5)] ${
            isEN ? 'translate-x-0' : 'translate-x-full'
          }`}
        />
        {['en', 'id'].map((code) => {
          const on = (code === 'en') === isEN
          return (
            <span
              key={code}
              aria-hidden={!on}
              className={`relative z-10 w-8 py-1 text-center text-[10px] font-black tracking-[0.12em] transition-colors duration-300 ${
                on ? 'text-white dark:text-black' : 'text-black/35 dark:text-white/35'
              }`}
            >
              {code.toUpperCase()}
            </span>
          )
        })}
      </span>
      <span aria-live="polite" className="sr-only">
        {lang.toUpperCase()}
      </span>
    </button>
  )
}

// ── Navbar (ref Image 1) ──
