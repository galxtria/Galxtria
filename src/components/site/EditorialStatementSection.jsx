import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smoothstep01 = (v) => v * v * (3 - 2 * v)

const TOKENS = [
  { type: 'text', value: 'I' },
  { type: 'text', value: 'design' },
  { type: 'text', value: 'and' },
  { type: 'text', value: 'engineer' },
  { type: 'text', value: 'tactile' },
  { type: 'pill', slug: 'moneytrackerv2', shot: '/shots/pill-craft.jpg', label: 'Architecture & Craft' },
  { type: 'text', value: 'frontend' },
  { type: 'text', value: 'products' },
  { type: 'text', value: 'from' },
  { type: 'text', value: 'offline-first' },
  { type: 'text', value: 'React' },
  { type: 'text', value: 'apps' },
  { type: 'text', value: 'to' },
  { type: 'pill', slug: 'tamiang-keyboard', shot: '/shots/pill-spatial.jpg', label: 'Spatial 3D Interfaces' },
  { type: 'text', value: 'interactive' },
  { type: 'text', value: '3D' },
  { type: 'text', value: 'scenes' },
  { type: 'text', value: 'and' },
  { type: 'text', value: 'kinetic' },
  { type: 'text', value: 'UI' },
  { type: 'pill', slug: 'my-music', shot: '/shots/pill-kinetic.jpg', label: 'Kinetic Audio Systems' },
  { type: 'text', value: 'experiences.' },
]

const PILLARS = [
  {
    id: 'local-first',
    tag: 'LOCAL-FIRST',
    title: 'Local-First Interfaces',
    copy: 'Architecting React and TypeScript applications that run instantaneously without waiting on a server—using IndexedDB, Zustand, and deterministic UI state.',
    metric: '< 1ms state',
    stack: 'React 19 · Dexie.js · Zustand',
  },
  {
    id: 'systems',
    tag: 'DESIGN TOKENS',
    title: 'Component Systems',
    copy: 'Structuring modular React UI architecture, interactive maps with Leaflet, camera QR workflows, and responsive Tailwind CSS design tokens.',
    metric: 'Modular UI',
    stack: 'TypeScript · Tailwind · Leaflet',
  },
  {
    id: 'webgl',
    tag: 'GPU MOTION',
    title: 'WebGL & Kinetic Motion',
    copy: 'Pairing Three.js shaders, Lenis inertia, and editorial typography so every scroll transition and hover gesture feels tactile and responsive.',
    metric: '60fps WebGL',
    stack: 'Three.js · GLSL · Lenis',
  },
]

export function EditorialStatementSection({ projects, onNavigate }) {
  const sectionRef = useRef(null)
  const tokenRefs = useRef([])
  const colsRef = useRef(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.g-proof-card', {
          y: 28,
          opacity: 0,
          duration: 0.72,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.g-statement-columns',
            start: 'top 84%',
            toggleActions: 'play none none reverse',
          },
        })
      }, section)

      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    const cols = colsRef.current
    if (!section) return undefined

    let raf = 0
    const count = TOKENS.length

    const update = () => {
      raf = 0
      const rect = section.getBoundingClientRect()
      const vh = Math.max(window.innerHeight, 1)

      const sweep = clamp01((vh * 0.86 - rect.top) / (vh * 0.68 + rect.height * 0.36))
      const cursorPos = sweep * (count - 1)

      for (let i = 0; i < count; i += 1) {
        const el = tokenRefs.current[i]
        if (!el) continue

        const tokenStart = (i / count) * 0.72
        const revealed = smoothstep01(clamp01((sweep - tokenStart) / 0.14))
        const distFromSweep = Math.abs(i - cursorPos)
        const crest = clamp01(1 - distFromSweep / 2.6)

        if (TOKENS[i].type === 'pill') {
          const pillScale = 0.86 + 0.14 * revealed + 0.14 * crest
          el.style.opacity = String(0.32 + 0.68 * revealed)
          el.style.transform = `scale(${pillScale.toFixed(3)}) rotate(${(-2.5 * crest).toFixed(2)}deg)`
        } else {
          el.style.opacity = String(0.2 + 0.8 * revealed)
          el.style.transform = `translate3d(0, ${(-3.5 * crest).toFixed(2)}px, 0)`
          if (crest > 0.35 && sweep > 0.04 && sweep < 0.96) {
            el.classList.add('is-scroll-hover')
          } else {
            el.classList.remove('is-scroll-hover')
          }
        }
      }

      if (cols) {
        const colP = smoothstep01(clamp01((vh * 0.84 - rect.top) / (vh * 0.5)))
        cols.style.opacity = String(0.25 + 0.75 * colP)
      }
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  const onCardPointerMove = (e) => {
    const card = e.currentTarget
    const r = card.getBoundingClientRect()
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    const nx = (x / Math.max(r.width, 1) - 0.5) * 2
    const ny = (y / Math.max(r.height, 1) - 0.5) * 2
    card.style.setProperty('--mx', `${x.toFixed(0)}px`)
    card.style.setProperty('--my', `${y.toFixed(0)}px`)
    card.style.setProperty('--rx', `${(-ny * 3.5).toFixed(2)}deg`)
    card.style.setProperty('--ry', `${(nx * 4).toFixed(2)}deg`)
  }

  const onCardPointerLeave = (e) => {
    const card = e.currentTarget
    card.style.setProperty('--rx', '0deg')
    card.style.setProperty('--ry', '0deg')
  }

  return (
    <section ref={sectionRef} className="g-statement-section">
      <div className="g-statement-inner">
        <h2
          className="g-statement-headline"
          aria-label="I design and engineer tactile frontend products from offline-first React apps to interactive 3D scenes and kinetic UI experiences."
        >
          {TOKENS.map((tok, idx) => {
            if (tok.type === 'pill') {
              const proj = projects.find((p) => p.slug === tok.slug)
              return (
                <span key={`${tok.slug}-${idx}`} className="g-statement-pill-wrap">
                  <button
                    ref={(el) => {
                      tokenRefs.current[idx] = el
                    }}
                    type="button"
                    className="g-inline-pill"
                    onClick={() => proj && onNavigate(`/projects/${proj.slug}`)}
                    title={`Open ${proj?.short || tok.label}`}
                    data-cursor="open"
                  >
                    <img src={tok.shot} alt={tok.label} loading="lazy" decoding="async" />
                    <span className="g-inline-pill-tip" aria-hidden="true">
                      {proj?.short || tok.label} ↗
                    </span>
                  </button>{' '}
                </span>
              )
            }
            return (
              <span
                key={`${tok.value}-${idx}`}
                ref={(el) => {
                  tokenRefs.current[idx] = el
                }}
                className="g-statement-word"
              >
                {tok.value}{' '}
              </span>
            )
          })}
        </h2>

        <div ref={colsRef} className="g-statement-columns">
          {PILLARS.map((item) => (
            <div
              key={item.id}
              className="g-proof-col g-proof-card"
              onPointerMove={onCardPointerMove}
              onPointerLeave={onCardPointerLeave}
            >
              <div className="g-proof-spotlight" aria-hidden="true" />
              <div className="g-proof-head">
                <span className="g-proof-tag">{item.tag}</span>
                <span className="g-proof-badge">{item.metric}</span>
              </div>
              <p className="g-proof-title">{item.title}</p>
              <p className="g-proof-copy">{item.copy}</p>
              <div className="g-proof-foot">
                <span className="g-proof-stack">{item.stack}</span>
                <span className="g-proof-bar" aria-hidden="true" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
