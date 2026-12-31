import { useEffect, useRef, useState } from 'react'
import { ParticleFieldCore } from './ParticleFieldCore.jsx'
import { ReferenceSplash } from './ReferenceSplash.jsx'
import { PROJECTS, SOCIALS } from '../data/portfolio.js'

const projects = PROJECTS.length >= 4 ? PROJECTS : [...PROJECTS, { ...PROJECTS[2], title: 'Fratelli Simonetti', short: 'Fratelli Simonetti', year: '2025' }]

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const ease = (v) => v * v * (3 - 2 * v)
const TRACK_STOPS = [
  [0.42, 0.65],
  [0.46, 0.45],
  [0.50, -0.45],
  [0.55, -1.448],
  [0.60, -0.911],
  [0.65, -0.350],
  [0.69, 0.075],
  [0.74, 0.527],
  [0.80, 0.902],
  [0.86, 1.55],
]

const trackRatioAt = (progress) => {
  if (progress <= TRACK_STOPS[0][0]) return TRACK_STOPS[0][1]
  for (let index = 1; index < TRACK_STOPS.length; index += 1) {
    const [endProgress, endRatio] = TRACK_STOPS[index]
    const [startProgress, startRatio] = TRACK_STOPS[index - 1]
    if (progress <= endProgress) {
      const local = clamp((progress - startProgress) / (endProgress - startProgress))
      return startRatio + (endRatio - startRatio) * local
    }
  }
  return TRACK_STOPS[TRACK_STOPS.length - 1][1]
}

export function ScenePortfolioCore() {
  const rootRef = useRef(null)
  const [splashVisible, setSplashVisible] = useState(true)
  const progressRef = useRef(0)
  const targetProgressRef = useRef(0)
  const transitionRef = useRef(null)
  const cardsRef = useRef([])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const style = (name, value) => root.style.setProperty(name, String(value))
    const readScrollProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? clamp(window.scrollY / max) : 0
      targetProgressRef.current = p
    }
    const applyProgress = (p) => {
      progressRef.current = p
      style('--hero-alpha', ease(clamp(1 - p / 0.045)))
      style('--circle-alpha', ease(clamp((p - 0.12) / 0.03)) * clamp((0.22 - p) / 0.04))
      style('--circle-orbit', `${55 + clamp((p - 0.12) / 0.14) * 10}deg`)
      style('--intro-alpha', ease(clamp((p - 0.035) / 0.02)) * clamp((0.12 - p) / 0.03))
      style('--intro-top', `${80 - clamp((p - 0.05) / 0.05) * 60}vh`)
      style('--location-alpha', ease(clamp((p - 0.20) / 0.05)) * clamp((0.28 - p) / 0.04))
      style('--mid-alpha', ease(clamp((p - 0.33) / 0.05)) * clamp((0.42 - p) / 0.05))
      style('--work-head-alpha', ease(clamp((p - 0.42) / 0.06)) * clamp((0.88 - p) / 0.06))
      style('--lead-alpha', ease(clamp((p - 0.69) / 0.05)) * clamp((0.93 - p) / 0.06))
      style('--contact-alpha', ease(clamp((p - 0.91) / 0.09)))
      style('--contact-top', `${90 - (clamp((p - 0.96) / 0.04) ** 1.6) * 47}vh`)
      style('--footer-alpha', ease(clamp((p - 0.985) / 0.015)))
      const trackX = trackRatioAt(p) * window.innerWidth
      style('--track-x', `${trackX}px`)
      cardsRef.current.forEach((card) => {
        if (!card) return
        const enter = ease(clamp((p - 0.40) / 0.05))
        const exit = p > 0.84 ? clamp((0.94 - p) / 0.10) : 1
        card.style.setProperty('--card-alpha', String(enter * exit))
        card.style.setProperty('--card-scale', String(0.94 + enter * 0.06))
      })
    }
    let frame = 0
    const onScroll = () => readScrollProgress()
    readScrollProgress()
    const render = () => {
      const current = progressRef.current
      const target = targetProgressRef.current
      const next = Math.abs(target - current) < 0.00025 ? target : current + (target - current) * 0.55
      applyProgress(next)
      frame = requestAnimationFrame(render)
    }
    render()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll) }
  }, [])

  const handleProjectClick = (event, href, label) => {
    if (!href) return
    event.preventDefault()
    const transition = transitionRef.current
    const span = transition?.querySelector('span')
    if (span) span.textContent = label
    transition?.classList.remove('is-active')
    void transition?.offsetWidth
    transition?.classList.add('is-active')
    window.setTimeout(() => window.location.assign(href), 360)
  }

  return (
    <div className="reference-core" ref={rootRef}>
      {splashVisible && <ReferenceSplash onComplete={() => setSplashVisible(false)} />}
      <ParticleFieldCore progressRef={progressRef} />
      <div className="reference-core-noise" aria-hidden="true" />
      <div className="reference-core-transition" ref={transitionRef} aria-hidden="true"><span>GALXTRIA</span></div>
      <section className="reference-core-hero"><span className="reference-core-side reference-core-left">Galxtria</span><span className="reference-core-side reference-core-right">Creative Frontend Developer</span><span className="reference-core-circle-label reference-core-circle-left"><span>Available everywhere</span></span><span className="reference-core-circle-label reference-core-circle-right"><span>Working globally</span></span></section>
      <section className="reference-core-intro"><p>I turn ambitious designs into fast, interactive web experiences. Frontend, motion, performance - as a technical partner for agencies, designers and creative teams.</p></section>
      <section className="reference-core-mid"><p>I don’t just execute what’s handed to me - I bring my own creative instinct into the mix, pushing interactions, animation and visual ideas wherever they’d genuinely elevate the work.</p><span>Based in Bali, Indonesia</span></section>
      <section className="reference-core-work"><div className="reference-core-work-head">Some selected works</div><div className="reference-core-track">{projects.map((project, index) => <a key={`${project.title}-${index}`} ref={(node) => { cardsRef.current[index] = node }} className="reference-core-card" href={project.demo || project.github} onClick={(event) => handleProjectClick(event, project.demo || project.github, project.short)}><div className="reference-core-media"><img src={project.shot} alt={project.title} /></div><div className="reference-core-meta"><strong>{project.short}</strong><span>{project.year}</span></div></a>)}</div></section>
      <div className="reference-core-lead">And still working on plenty more.</div>
      <section className="reference-core-contact"><div className="reference-core-contact-card"><small>GET IN TOUCH</small><a href="mailto:utamapradita5@gmail.com">utamapradita5@gmail.com</a><p>or reach out on <a href="https://www.linkedin.com/in/praditautama25" target="_blank" rel="noreferrer">LinkedIn</a></p></div><footer><span>GALXTRIA® — FRONTEND DEVELOPER · © 2026</span><div>{SOCIALS.map((social) => <a key={social.label} href={social.href}>{social.label}</a>)}</div><span>NO COOKIES</span></footer></section>
    </div>
  )
}
