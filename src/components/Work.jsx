import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLang, localize, fill } from '../LanguageContext.jsx'
import { PROJECTS } from '../data/portfolio.js'
import { matchesTechFilter, safeTrack } from '../utils/helpers.js'
import { useReveal } from '../hooks/hooks.js'
import { ProjectModal, Lightbox } from './ProjectModal.jsx'
import { ArcGallery } from './ArcGallery.jsx'

export function Work() {
  const ref = useReveal(0.08)
  const { lang, t } = useLang()
  const L = (v) => localize(lang, v)
  const [active, setActive] = useState(null)
  const [zoomed, setZoomed] = useState(false)
  const [filter, setFilter] = useState('all')
  const [techFilter, setTechFilter] = useState(null)
  const total = PROJECTS.length

  useEffect(() => {
    const onTech = (e) => {
      const name = e.detail
      if (typeof name === 'string' && name) {
        setTechFilter(name)
        safeTrack('filter_tech', { tech: name, source: 'skills' })
      }
    }
    window.addEventListener('filter-tech', onTech)
    return () => window.removeEventListener('filter-tech', onTech)
  }, [])

  // Scroll-linked expansion & exit untuk galeri:
  // --work-enter 0→1 saat Work masuk, --work-exit 0→1 saat Work ditinggalkan menuju Skills.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      el.style.setProperty('--work-enter', '1')
      el.style.setProperty('--work-exit', '0')
      return
    }
    let raf = 0
    const update = () => {
      raf = 0
      const stage = document.querySelector('.hero-stage')
      const sticky = document.querySelector('.hero-sticky')
      const unit = stage && sticky ? Math.max(1, stage.offsetHeight - sticky.offsetHeight) : window.innerHeight || 1
      const p = Math.min(1, Math.max(0, window.scrollY / unit))
      const t = Math.min(1, Math.max(0, (p - 0.48) / 0.42))
      const enter = t * t * (3 - 2 * t)
      const vh = window.innerHeight || 1
      const rect = el.getBoundingClientRect()
      const out = Math.min(1, Math.max(0, (vh - rect.bottom) / (vh * 0.55)))
      const exit = out * out * (3 - 2 * out)
      el.style.setProperty('--work-enter', enter.toFixed(4))
      el.style.setProperty('--work-exit', exit.toFixed(4))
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
  }, [ref])

  // Kategori unik untuk tabs filter (kunci stabil: nilai EN)
  const filters = ['all', ...new Set(PROJECTS.map((p) => p.category.en))]
  const filterLabel = (f) => (f === 'all' ? t('filter_all') : L(PROJECTS.find((p) => p.category.en === f).category))

  // Item carousel: filter kategori + filter tech + bahasa.
  const items = useMemo(() => {
    const byCategory =
      filter === 'all'
        ? PROJECTS.map((p, i) => ({ p, i }))
        : PROJECTS.map((p, i) => ({ p, i })).filter(({ p }) => p.category.en === filter)
    const list = techFilter ? byCategory.filter(({ p }) => matchesTechFilter(p, techFilter)) : byCategory
    return list.map(({ p, i }) => {
      const cap = `${p.year} · ${localize(lang, p.category)} — ${localize(lang, p.desc)}`
      return {
        image: p.shot,
        title: p.short,
        caption: cap.length > 112 ? `${cap.slice(0, 109)}…` : cap,
        meta: `${p.year} · ${localize(lang, p.category)}`,
        projectIndex: i,
        short: p.short,
      }
    })
  }, [filter, techFilter, lang])

  return (
    <section
      id="work"
      ref={ref}
      className="work-scroll relative z-10 -mt-[100svh] w-full scroll-mt-16 overflow-x-clip bg-white dark:bg-[#0b0b0d]"
    >
      <div className="relative mx-auto w-full max-w-[1400px] px-6 md:px-12 py-16 md:py-24">
        <span data-reveal="fade" aria-hidden className="watermark absolute top-6 left-1/2 -translate-x-1/2 text-[clamp(3rem,10vw,7rem)] font-black tracking-tight text-black/[0.05] dark:text-white/[0.06]">
          PORTFOLIO
        </span>
        <div data-reveal className="relative flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl md:text-4xl font-black tracking-tight">{t('work_title')}</h2>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/40 dark:text-white/40">
            {String(total).padStart(2, '0')} {t('work_meta')}
          </p>
        </div>
        <p data-reveal className="relative mt-4 max-w-xl text-sm leading-relaxed text-black/55 dark:text-white/55">
          {t('work_sub')}
        </p>
        {/* Filter kategori: state lokal, tanpa backend */}
        <div data-reveal className="relative mt-6 flex flex-wrap items-center gap-2">
          {filters.map((f) => {
            const on = filter === f
            const count = f === 'all' ? total : PROJECTS.filter((p) => p.category.en === f).length
            return (
              <button
                key={f}
                onClick={() => {
                  setFilter(f)
                  safeTrack('filter_category', { category: f })
                }}
                aria-pressed={on}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[12px] font-medium transition-all duration-300 ${
                  on
                    ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                    : 'border-black/10 bg-transparent text-black/55 hover:border-black/30 hover:text-black dark:border-white/10 dark:text-white/55 dark:hover:border-white/30 dark:hover:text-white'
                }`}
              >
                {filterLabel(f)}
                <span aria-hidden className={`font-mono text-[10px] ${on ? 'opacity-70' : 'opacity-40'}`}>
                  {String(count).padStart(2, '0')}
                </span>
              </button>
            )
          })}
          {techFilter && (
            <span className="inline-flex items-center gap-2 rounded-full border border-black bg-black px-4 py-1.5 text-[12px] font-medium text-white dark:border-white dark:bg-white dark:text-black">
              {fill(t('tech_filter'), { x: techFilter })}
              <button
                onClick={() => setTechFilter(null)}
                aria-label={t('clear_filter')}
                className="font-mono text-[12px] leading-none opacity-70 hover:opacity-100"
              >
                ✕
              </button>
            </span>
          )}
        </div>
        {techFilter && items.length === 0 && (
          <p className="relative mt-4 text-sm text-black/55 dark:text-white/55">
            {fill(t('tech_filter'), { x: techFilter })} — 00.{' '}
            <button onClick={() => setTechFilter(null)} className="font-semibold underline underline-offset-4">
              {t('clear_filter')}
            </button>
          </p>
        )}

        <div className="relative mt-8 md:mt-10">
          {items.length > 0 && (
            <div className="work-exit">
              {/* Full-bleed: galeri keluar dari grid konten dan memenuhi lebar viewport */}
              <div className="relative left-1/2 w-screen -translate-x-1/2">
                <div className="arc-expand">
                  <ArcGallery
                    items={items}
                    curve={1}
                    split={1}
                    parallax={1}
                    ratio={1.32}
                    titleWeight={800}
                    captionWeight={400}
                    scrollReveal
                    onSelect={(item) => {
                      setActive(item.projectIndex)
                      safeTrack('open_project', { project: item.short, source: 'arc_gallery' })
                    }}
                    cursor={
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black px-2 text-center text-[9px] font-bold uppercase leading-tight tracking-[0.08em] text-white shadow-[0_16px_36px_-12px_rgba(0,0,0,0.55)] dark:bg-white dark:text-black">
                        {t('view_details_short')}
                      </span>
                    }
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <p className="flex items-center justify-center gap-3 pt-8 pb-2 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-black/30 dark:text-white/30">
          <span aria-hidden className="h-px w-8 bg-black/15 dark:bg-white/15" />
          {t('work_foot')}
          <span aria-hidden className="h-px w-8 bg-black/15 dark:bg-white/15" />
        </p>
      </div>
      {/* Portal ke body: keluar dari stacking context <main>, jadi tidak ketutup navbar */}
      {active !== null &&
        createPortal(
          <ProjectModal
            p={PROJECTS[active]}
            index={active}
            total={total}
            onClose={() => setActive(null)}
            onZoom={() => setZoomed(true)}
            onPrev={() => setActive((a) => (a - 1 + total) % total)}
            onNext={() => setActive((a) => (a + 1) % total)}
            paused={zoomed}
          />,
          document.body
        )}
      {zoomed &&
        active !== null &&
        createPortal(<Lightbox p={PROJECTS[active]} onClose={() => setZoomed(false)} />, document.body)}
    </section>
  )
}
