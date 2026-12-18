import { useEffect, useRef, useState } from 'react'
import { useLang, localize, fill } from '../LanguageContext.jsx'
import { readingMinutes, safeTrack } from '../utils/helpers.js'
import { Thumbnail } from './primitives.jsx'

export function ProjectModal({ p, index, total, onClose, onZoom, onPrev, onNext, paused }) {
  const { lang, t } = useLang()
  const L = (v) => localize(lang, v)
  const scrollRef = useRef(null)
  const barRef = useRef(null)
  const [copiedCmd, setCopiedCmd] = useState(false)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (paused) return
      if (e.key === 'ArrowLeft') onPrev()
      if (e.key === 'ArrowRight') onNext()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    safeTrack('project_open', { project: p.short })
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, onPrev, onNext, paused, p.short])

  // Reset scroll + progress when switching projects.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
    if (barRef.current) barRef.current.style.transform = 'scaleX(0)'
  }, [p.short])

  const copyRunLocal = async () => {
    if (!p.runLocal) return
    try {
      await navigator.clipboard.writeText(p.runLocal.replace(/; /g, '\n'))
    } catch {
      /* abaikan */
    }
    safeTrack('copy_run_local', { project: p.short })
    setCopiedCmd(true)
    setTimeout(() => setCopiedCmd(false), 1500)
  }

  const sections = [
    { id: 'overview', title: t('toc_overview'), body: L(p.fullDesc) },
    { id: 'stack', title: t('toc_stack'), body: `${p.tech.join(' · ')} — ${t('role_prefix')}: ${p.role}` },
    { id: 'outcome', title: t('toc_outcome'), body: L(p.desc) },
    ...(p.highlights ? [{ id: 'highlights', title: t('toc_highlights'), list: L(p.highlights) }] : []),
    ...(p.challenge ? [{ id: 'challenge', title: t('toc_challenge'), body: L(p.challenge) }] : []),
    ...(p.learning ? [{ id: 'learning', title: t('toc_learning'), body: L(p.learning) }] : []),
  ]
  const minutes = readingMinutes(
    `${L(p.fullDesc)} ${L(p.desc)} ${(L(p.highlights) || []).join(' ')} ${p.tech.join(' ')} ${p.role}`,
    lang
  )
  const goSection = (id) => {
    const root = scrollRef.current
    if (!root) return
    const el = root.querySelector(`[data-sec="${id}"]`)
    if (!el) return
    const top = el.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - 12
    root.scrollTo({ top, behavior: 'smooth' })
  }
  const onContentScroll = (e) => {
    const el = e.currentTarget
    const max = el.scrollHeight - el.clientHeight
    const progress = max > 0 ? el.scrollTop / max : 0
    if (barRef.current) barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`
  }

  return (
    <div
      className="backdrop-in fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-0 backdrop-blur-md sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={p.title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="modal-in relative flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-t-[2rem] border border-black/10 bg-white shadow-[0_40px_100px_-24px_rgba(0,0,0,0.65)] dark:border-white/10 dark:bg-[#111113] sm:max-h-[92vh] sm:rounded-[2rem] md:grid md:h-[min(88vh,820px)] md:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]"
      >
        <button
          onClick={onClose}
          aria-label={t('modal_close_details')}
          className="absolute top-4 right-4 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white/90 text-black/70 shadow-lg backdrop-blur transition-colors hover:border-black hover:text-black dark:border-white/15 dark:bg-black/60 dark:text-white/70 dark:hover:border-white dark:hover:text-white"
        >
          ✕
        </button>

        {/* Visual: panel gelap dengan dot field + frame cover mengambang */}
        <div className="modal-visual relative flex h-[240px] shrink-0 items-center justify-center overflow-hidden bg-[#0b0b0e] sm:h-[300px] md:h-full md:border-r md:border-white/10">
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-10 -left-4 select-none text-[11rem] leading-none font-black tracking-tighter text-white/[0.045]"
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <div aria-hidden className="modal-visual-dots pointer-events-none absolute inset-0" />
          <span
            aria-hidden
            className="absolute top-4 left-4 z-20 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/80 backdrop-blur sm:top-5 sm:left-5"
          >
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} · {p.year}
          </span>

          <button
            onClick={onZoom}
            title={t('modal_enlarge_title')}
            className="group/img relative z-10 mx-5 block w-[calc(100%-2.5rem)] max-w-[540px] cursor-zoom-in text-left sm:mx-8 md:mx-7"
          >
            <div
              key={p.short}
              className={`modal-swap project-vt relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br ${
                p.frame === 'phone' ? p.tint || 'from-zinc-800 to-zinc-900' : 'from-zinc-800 to-zinc-900'
              } shadow-[0_36px_70px_-24px_rgba(0,0,0,0.9)] transition-transform duration-500 group-hover/img:-translate-y-1`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Thumbnail
                  p={p}
                  zoom={false}
                  vivid
                  fill
                  fit={p.frame === 'phone' ? 'object-contain object-center p-3' : 'object-cover object-top'}
                />
                <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/[0.04]" />
                <span aria-hidden className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
              </div>
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-white/90 opacity-100 backdrop-blur transition-opacity sm:opacity-0 sm:group-hover/img:opacity-100">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 3h6v6" />
                  <path d="M9 21H3v-6" />
                  <path d="M21 3l-7 7" />
                  <path d="M3 21l7-7" />
                </svg>
                {t('modal_enlarge')}
              </span>
            </div>
          </button>

          <div className="absolute bottom-4 left-4 z-20 hidden items-center gap-2 md:flex">
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/65">
              {L(p.tags)[0]}
            </span>
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/65">
              {p.role}
            </span>
          </div>
        </div>

        {/* Detail panel: header tetap, konten scroll, footer aksi tetap */}
        <div className="flex min-h-0 flex-1 flex-col md:h-full">
          <div className="shrink-0 border-b border-black/10 px-6 pt-6 pb-4 dark:border-white/10 sm:px-8 md:px-9">
            <div className="flex flex-wrap items-center gap-2.5 pr-10">
              <span className="rounded-full bg-black px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white dark:bg-white dark:text-black">
                {L(p.category)}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-black/45 dark:text-white/45">
                {p.year} · {L(p.tags)[0]} · {fill(t('min_read'), { n: minutes })}
              </span>
            </div>
            <h3 key={`t-${p.short}`} className="modal-swap mt-2.5 text-2xl leading-[1.05] font-black tracking-tight md:text-[2.15rem]">
              {p.title}
            </h3>
            <nav aria-label="TOC" className="no-scrollbar mt-4 flex gap-1.5 overflow-x-auto pb-1">
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => goSection(s.id)}
                  className="shrink-0 rounded-full border border-black/10 px-3.5 py-1.5 text-[11px] font-medium text-black/60 transition-colors hover:border-black hover:text-black dark:border-white/10 dark:text-white/60 dark:hover:border-white dark:hover:text-white"
                >
                  {s.title}
                </button>
              ))}
            </nav>
          </div>

          <div
            ref={scrollRef}
            onScroll={onContentScroll}
            className="relative min-h-0 flex-1 overflow-y-auto px-6 py-5 sm:px-8 md:px-9"
          >
            <span aria-hidden className="pointer-events-none sticky top-0 z-10 -mx-6 mb-4 block h-[2px] -translate-y-5 overflow-hidden bg-black/5 sm:-mx-8 md:-mx-9 dark:bg-white/10">
              <span ref={barRef} className="block h-full w-full origin-left scale-x-0 bg-black dark:bg-white" />
            </span>
            <div key={`b-${p.short}`} className="modal-swap">
              <p className="max-w-xl text-sm leading-relaxed text-black/60 dark:text-white/60">{L(p.desc)}</p>

              <div className="mt-5 space-y-5">
                {sections.map((s, si) => (
                  <section key={s.id} data-sec={s.id} className="scroll-mt-4 border-t border-black/10 pt-5 dark:border-white/10">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[10px] tracking-[0.2em] text-black/35 dark:text-white/35">
                        {String(si + 1).padStart(2, '0')}
                      </span>
                      <h4 className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-black/55 dark:text-white/55">
                        {s.title}
                      </h4>
                    </div>
                    {s.list ? (
                      <ul className="mt-2.5 space-y-2">
                        {s.list.map((li) => (
                          <li key={li} className="flex gap-2.5 text-sm leading-relaxed text-black/65 dark:text-white/65">
                            <span aria-hidden className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-black/45 dark:bg-white/45" />
                            {li}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2.5 text-sm leading-relaxed text-black/65 dark:text-white/65">{s.body}</p>
                    )}
                  </section>
                ))}

                {p.runLocal && (
                  <section data-sec="run" className="scroll-mt-4 border-t border-black/10 pt-5 dark:border-white/10">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[10px] tracking-[0.2em] text-black/35 dark:text-white/35">
                        {String(sections.length + 1).padStart(2, '0')}
                      </span>
                      <h4 className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-black/55 dark:text-white/55">
                        {t('run_local')}
                      </h4>
                    </div>
                    <div className="mt-2.5 flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-[#0c0c0f] p-4 text-white/80 shadow-inner">
                      <code className="min-w-0 flex-1 font-mono text-[11px] leading-relaxed break-all whitespace-pre-wrap text-white/80">
                        {p.runLocal.replace(/; /g, '\n')}
                      </code>
                      <button
                        onClick={copyRunLocal}
                        className="shrink-0 rounded-full border border-white/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-white/75 transition-colors hover:border-white hover:text-white"
                      >
                        {copiedCmd ? t('copied_cmd') : t('copy_cmd')}
                      </button>
                    </div>
                  </section>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-black/10 pt-5 dark:border-white/10">
                {p.tech.map((tech) => {
                  const href = p.stackLinks?.[tech]
                  const pillCls =
                    'inline-flex items-center gap-2 rounded-full border border-black/10 bg-zinc-50 px-3.5 py-1.5 text-[12px] font-medium text-black/75 dark:border-white/10 dark:bg-white/10 dark:text-white/80'
                  const inner = (
                    <>
                      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-black dark:bg-white" />
                      {tech}
                    </>
                  )
                  return href ? (
                    <a
                      key={tech}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => safeTrack('stack_doc_click', { project: p.short, stack: tech })}
                      title={`${tech} docs`}
                      className={`${pillCls} transition-colors hover:border-black/30 dark:hover:border-white/30`}
                    >
                      {inner}
                      <span aria-hidden className="text-[10px] opacity-50">↗</span>
                    </a>
                  ) : (
                    <span key={tech} className={pillCls}>
                      {inner}
                    </span>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="shrink-0 border-t border-black/10 bg-white/95 px-6 py-4 backdrop-blur dark:border-white/10 dark:bg-[#111113]/95 sm:px-8 md:px-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={onPrev}
                  aria-label={t('modal_prev_aria')}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-black/60 transition-colors hover:border-black hover:text-black dark:border-white/15 dark:text-white/60 dark:hover:border-white dark:hover:text-white"
                >
                  ←
                </button>
                <button
                  onClick={onNext}
                  aria-label={t('modal_next_aria')}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-black/60 transition-colors hover:border-black hover:text-black dark:border-white/15 dark:text-white/60 dark:hover:border-white dark:hover:text-white"
                >
                  →
                </button>
                <span className="ml-1 font-mono text-[11px] tracking-[0.2em] text-black/40 dark:text-white/40">
                  {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {p.demo && (
                  <a
                    href={p.demo}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => safeTrack('demo_click', { project: p.short, source: 'modal' })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/15 px-4 py-2.5 text-[12px] font-semibold text-black/70 transition-colors hover:border-black hover:text-black dark:border-white/15 dark:text-white/70 dark:hover:border-white dark:hover:text-white"
                  >
                    {t('btn_demo')} <span aria-hidden>↗</span>
                  </a>
                )}
                <a
                  href={p.github}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => safeTrack('github_click', { project: p.short, source: 'modal' })}
                  className="btn-shine inline-flex items-center gap-1.5 rounded-full bg-black px-4 py-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
                >
                  {t('btn_github')} <span aria-hidden>↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Lightbox({ p, onClose }) {
  const { t } = useLang()
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[90] flex cursor-zoom-out flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('lightbox_of', { x: p.short })}
    >
      <button
        onClick={onClose}
        aria-label={t('modal_close')}
        className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/80 transition-colors hover:border-white hover:text-white"
      >
        ✕
      </button>
      <img
        src={p.shot}
        alt={p.short}
        onClick={onClose}
        className="modal-in max-h-[82vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl ring-1 ring-white/15"
      />
      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.22em] text-white/55">
        {p.short} · {t('lightbox_hint')}
      </p>
    </div>
  )
}
