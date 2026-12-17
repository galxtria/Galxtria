import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../LanguageContext.jsx'
import { safeTrack } from '../utils/helpers.js'
import { setSplashWord } from '../utils/splashWord.js'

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

// ── Splash tipografi: nama besar fade-blur, lalu partikel hero mengambil alih ──

function sampleTitlePoints(title) {
  if (!title) return
  const vw = window.innerWidth
  const vh = window.innerHeight
  const off = document.createElement('canvas')
  off.width = vw
  off.height = vh
  const octx = off.getContext('2d', { willReadFrequently: true })
  if (!octx) return
  octx.fillStyle = '#fff'
  octx.strokeStyle = '#fff'
  const titleCS = getComputedStyle(title)
  const baseSize = parseFloat(titleCS.fontSize) || 64
  const hRect = title.getBoundingClientRect()
  // Baseline for line-height: 1, matching the CSS text box.
  octx.font = `${titleCS.fontWeight || '900'} ${baseSize}px ${titleCS.fontFamily || 'Archivo, Inter, system-ui, sans-serif'}`
  const baseMetrics = octx.measureText('GALXTRIA')
  const asc = baseMetrics.fontBoundingBoxAscent ?? baseSize * 0.8
  const desc = baseMetrics.fontBoundingBoxDescent ?? baseSize * 0.2
  const baseline = hRect.top + (hRect.height - (asc + desc)) / 2 + asc

  // Render each span at its exact DOM position; GALX is outline, TRIA filled,
  // so the particle word matches the splash word silhouette precisely.
  const spans = title.querySelectorAll('span')
  for (const span of spans) {
    const text = span.textContent || ''
    if (!text) continue
    const cs = getComputedStyle(span)
    const fontSize = parseFloat(cs.fontSize) || baseSize
    octx.font = `${cs.fontWeight || '900'} ${fontSize}px ${cs.fontFamily || 'Archivo, Inter, system-ui, sans-serif'}`
    octx.textAlign = 'left'
    octx.textBaseline = 'alphabetic'
    if ('letterSpacing' in octx) {
      octx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing
    }
    const sRect = span.getBoundingClientRect()
    if (span.classList.contains('text-outline')) {
      const sw = parseFloat(cs.webkitTextStrokeWidth) || 2
      octx.lineWidth = sw
      octx.lineJoin = 'round'
      octx.strokeText(text, sRect.left, baseline)
    } else {
      octx.fillText(text, sRect.left, baseline)
    }
  }

  const data = octx.getImageData(0, 0, vw, vh).data
  const pts = []
  const step = vw < 640 ? 1 : 2
  for (let y = 0; y < vh; y += step) {
    for (let px = 0; px < vw; px += step) {
      if (data[(y * vw + px) * 4 + 3] > 110) pts.push([px, y])
    }
  }
  if (pts.length) setSplashWord(pts, vw, vh)
}

export function Splash({ onReveal, onFinish }) {
  const [show, setShow] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const titleRef = useRef(null)

  // Sampling titik huruf GALXTRIA untuk posisi awal partikel hero.
  // Layout effect: sudah siap sebelum partikel hero pertama kali dilukis.
  useLayoutEffect(() => {
    let alive = true
    const sample = () => {
      if (alive) sampleTitlePoints(titleRef.current)
    }
    sample()
    if (document.fonts?.load) {
      document.fonts
        .load('900 200px Archivo')
        .then(sample)
        .catch(() => {})
    }
    document.fonts?.ready?.then(sample).catch?.(() => {})
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setShow(true)))
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      const t = setTimeout(() => {
        onReveal?.()
        onFinish?.()
      }, 450)
      return () => {
        cancelAnimationFrame(raf)
        clearTimeout(t)
      }
    }
    // Teks tetap tampil, lalu overlay fade-out bersamaan dengan hero fade-in
    // dan partikel mulai terbang membentuk karakter.
    const tReveal = setTimeout(() => {
      // Re-sample at the final, settled position of the title right before
      // handing the word over to the hero particle canvas.
      sampleTitlePoints(titleRef.current)
      setLeaving(true)
      onReveal?.()
    }, 900)
    const tDone = setTimeout(() => onFinish?.(), 1160)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(tReveal)
      clearTimeout(tDone)
    }
  }, [onFinish, onReveal])

  return (
    <div
      className={`fixed inset-0 z-[100] ${leaving ? 'pointer-events-none' : ''}`}
    >
      <div
        className={`relative z-10 flex h-full w-full flex-col items-center justify-center transition-opacity duration-[260ms] ease-out ${
          leaving ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* Judul tetap ada hanya untuk mengukur layout; yang terlihat adalah
            partikel hero yang sudah berbentuk GALXTRIA dari awal. */}
        <h1
          ref={titleRef}
          aria-hidden="true"
          className="splash-brand pointer-events-none relative z-0 select-none whitespace-nowrap text-center font-black leading-none tracking-[-0.02em] text-[clamp(2.8rem,11.5vw,10rem)]"
          style={{ fontFamily: 'Archivo, Inter, system-ui, sans-serif', opacity: 0, visibility: 'hidden' }}
        >
          <span className="text-outline">GALX</span>
          <span className="text-black dark:text-white">TRIA</span>
        </h1>
        <p
          className={`mt-4 text-[12px] font-medium uppercase tracking-[0.3em] text-black/45 transition-all duration-[600ms] ease-out dark:text-white/45 ${
            show ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
          }`}
          style={{ transitionDelay: '160ms' }}
        >
          Frontend Developer
        </p>
        <div className="mt-8 h-px w-40 overflow-hidden bg-black/10 dark:bg-white/10">
          <div
            className={`h-full w-full origin-left bg-black/60 transition-transform duration-700 ease-out dark:bg-white/60 ${
              show ? 'scale-x-100' : 'scale-x-0'
            }`}
          />
        </div>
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
