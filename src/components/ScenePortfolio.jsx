import { useEffect, useRef } from 'react'
import { ParticleField } from './ParticleField.jsx'
import { PROJECTS, SKILLS, SOCIALS, WORK_EXPERIENCE } from '../data/portfolio.js'

const copy = {
  hero: 'I don’t just execute what’s handed to me - I bring my own creative instinct into the mix, pushing interactions, animation and visual ideas wherever they’d genuinely elevate the work.',
  about: 'I work across frontend engineering, motion, and product thinking. The goal is simple: make useful things feel unmistakably human.',
}

function Kicker({ children }) { return <p className="kicker">{children}</p> }
function Arrow() { return <span className="arrow" aria-hidden="true">↗</span> }

export function ScenePortfolio() {
  const progressRef = useRef(0)
  const heroRef = useRef(null)
  const manifestoRef = useRef(null)
  const workRef = useRef(null)
  const contactRef = useRef(null)
  const cardRefs = useRef([])
  const galleryRef = useRef(null)
  const transitionRef = useRef(null)
  const displayProjects = PROJECTS.length >= 4 ? PROJECTS : [...PROJECTS, { ...PROJECTS[2], title: 'Fratelli Simonetti', short: 'Fratelli Simonetti', year: '2025' }]

  useEffect(() => {
    const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value))
    const ease = (value) => value * value * (3 - 2 * value)
    let frame = 0

    const setStyle = (node, name, value) => {
      if (node) node.style.setProperty(name, String(value))
    }

    const updateSequence = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? clamp(window.scrollY / max) : 0
      progressRef.current = progress

      const heroExit = clamp(1 - progress / 0.22)
      setStyle(heroRef.current, '--hero-opacity', ease(heroExit))
      setStyle(heroRef.current, '--hero-shift', `${(1 - heroExit) * -56}px`)

      const manifestoEnter = ease(clamp((progress - 0.035) / 0.015))
      const manifestoExit = clamp((0.12 - progress) / 0.03)
      const manifestoMix = manifestoEnter * manifestoExit
      setStyle(manifestoRef.current, '--manifesto-opacity', manifestoMix)
      setStyle(manifestoRef.current, '--manifesto-scale', 0.92 + manifestoMix * 0.08)
      setStyle(manifestoRef.current, '--manifesto-shift', `${(1 - manifestoEnter) * 80}px`)
      const manifestoSlide = clamp((progress - 0.05) / 0.045)
      setStyle(manifestoRef.current, '--manifesto-top', `${80 - manifestoSlide * 68}vh`)

      const middleCopy = ease(clamp((progress - 0.34) / 0.06)) * clamp((0.48 - progress) / 0.07)
      const locationCopy = ease(clamp((progress - 0.20) / 0.05)) * clamp((0.30 - progress) / 0.05)
      setStyle(heroRef.current, '--copy-opacity', middleCopy)
      setStyle(heroRef.current, '--location-opacity', locationCopy)

      const workEnter = ease(clamp((progress - 0.42) / 0.08))
      const workExit = clamp((0.94 - progress) / 0.10)
      setStyle(workRef.current, '--work-opacity', workEnter * workExit)
      setStyle(workRef.current, '--work-head-opacity', ease(clamp((progress - 0.42) / 0.06)) * clamp((0.70 - progress) / 0.04))
      setStyle(workRef.current, '--work-shift', `${(1 - workEnter) * 70}px`)

      const workLocal = clamp((progress - 0.45) / 0.41)
      const preAdvance = progress <= 0.64
        ? 0
        : Math.min(1, (progress - 0.64) / 0.05) * window.innerWidth * 0.12
      const projectAdvance = progress <= 0.70
        ? 0
        : progress <= 0.74
          ? ((progress - 0.70) / 0.04) * window.innerWidth * 0.937
          : window.innerWidth * 0.937 + ((progress - 0.74) / 0.10) * window.innerWidth * 5.2
      setStyle(galleryRef.current, '--gallery-shift', `${-workLocal * window.innerWidth * 1.02 + projectAdvance + preAdvance + (progress > 0.62 ? window.innerWidth * 0.47 : 0)}px`)

      const starts = [0.45, 0.50, 0.55, 0.60]
      cardRefs.current.forEach((card, index) => {
        if (!card) return
        const enter = ease(clamp((progress - starts[index]) / 0.14))
        const exit = progress > 0.84 ? clamp((0.94 - progress) / 0.10) : 1
        setStyle(card, '--card-opacity', enter * exit)
        setStyle(card, '--card-scale', 0.94 + enter * 0.06)
        setStyle(card, '--card-lift', `${(1 - enter) * 90}px`)
      })

      const contactEnter = ease(clamp((progress - 0.91) / 0.09))
      setStyle(contactRef.current, '--contact-opacity', contactEnter)
      setStyle(contactRef.current, '--contact-shift', `${(1 - contactEnter) * 80}px`)
      setStyle(contactRef.current, '--lead-opacity', ease(clamp((progress - 0.69) / 0.05)) * clamp((0.985 - progress) / 0.055))
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(updateSequence)
    }

    const startTransition = (label = 'GALXTRIA') => {
      const transition = transitionRef.current
      if (!transition) return
      const text = transition.querySelector('span')
      if (text) text.textContent = label
      transition.classList.remove('is-active')
      void transition.offsetWidth
      transition.classList.add('is-active')
      window.setTimeout(() => transition.classList.remove('is-active'), 920)
    }

    const onAnchorClick = (event) => {
      const anchor = event.target.closest('a[href^="#"]')
      if (!anchor) return
      const hash = anchor.getAttribute('href')
      const target = hash && document.querySelector(hash)
      if (!target) return
      event.preventDefault()
      startTransition('GALXTRIA')
      window.setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        window.history.replaceState(null, '', hash)
      }, 260)
      window.setTimeout(() => transitionRef.current?.classList.remove('is-active'), 920)
    }

    const onProjectClick = (event) => {
      const card = event.target.closest('.gallery-card')
      if (!card) return
      const href = card.getAttribute('href')
      if (!href) return
      event.preventDefault()
      startTransition(card.querySelector('.gallery-meta strong')?.textContent || 'GALXTRIA')
      window.setTimeout(() => { window.location.assign(href) }, 360)
    }

    updateSequence()
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('click', onAnchorClick)
    document.addEventListener('click', onProjectClick)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('click', onAnchorClick)
      document.removeEventListener('click', onProjectClick)
    }
  }, [progressRef])

  return (
    <div className="galxtria-shell">
      <ParticleField progressRef={progressRef} />
      <div className="noise" aria-hidden="true" />
      <div className="page-transition" ref={transitionRef} aria-hidden="true"><span>GALXTRIA</span></div>
      <header className="site-header">
        <a className="brand-mark" href="#home" aria-label="Galxtria home"><span>G</span><b>ALXTRIA</b></a>
        <div className="header-status"><i /> Available for selected collaborations</div>
        <a className="header-link" href="mailto:utamapradita5@gmail.com">Let’s talk <Arrow /></a>
      </header>

      <main>
        <section className="hero-section reference-hero section-frame" id="home" ref={heroRef}>
          <div className="reference-name">Galxtria</div>
          <div className="reference-role">Creative Frontend Developer</div>
          <div className="reference-copy">{copy.hero}</div>
          <div className="reference-location">Based in Bali, Indonesia</div>
          <a className="reference-scroll" href="#work">Scroll to explore <span>↓</span></a>
        </section>

        <section className="manifesto-section reference-manifesto section-frame" id="about" ref={manifestoRef}>
          <div className="manifesto-ring" aria-hidden="true"><span>Available everywhere</span><span>Working globally</span></div>
          <div className="reference-manifesto-copy">I turn ambitious designs into fast, interactive web experiences. Frontend, motion, performance - as a technical partner for agencies, designers and creative teams.</div>
        </section>

        <section className="work-section reference-work section-frame" id="work" ref={workRef}>
          <div className="reference-work-head"><Kicker>Some selected works</Kicker><span>And still working on plenty more.</span></div>
          <div className="reference-gallery" ref={galleryRef}>{displayProjects.map((project, index) => <a key={`${project.title}-${index}`} ref={(node) => { cardRefs.current[index] = node }} className={`gallery-card gallery-card-${index}`} href={project.demo || project.github} target="_blank" rel="noreferrer"><div className="gallery-media"><img src={project.shot} alt={project.title} /><div className="gallery-border" /></div><div className="gallery-meta"><strong>{project.short}</strong><span>{project.year}</span></div></a>)}</div>
        </section>

        <section className="stack-section section-frame">
          <div className="section-heading compact"><div><Kicker>04 / Toolkit</Kicker><h2>Make it<br /><em>move.</em></h2></div><p>Tools are only useful<br />when they serve the idea.</p></div>
          <div className="stack-grid">{SKILLS.flatMap((group) => group.items || group.subs?.flatMap((sub) => sub.items) || []).slice(0, 12).map((skill) => <span className="stack-chip" key={skill.name}><i className={skill.core ? 'is-core' : ''} />{skill.name}</span>)}</div>
          <div className="experience-strip">{WORK_EXPERIENCE.map((item) => <div className="experience-item" key={item.id}><span>{item.period}</span><div><strong>{typeof item.role === 'string' ? item.role : item.role.en}</strong><small>{item.place}</small></div></div>)}</div>
        </section>

        <section className="contact-section reference-contact section-frame" id="contact" ref={contactRef}>
          <div className="contact-lead">And still working on plenty more.</div>
          <div className="contact-card"><Kicker>Get in touch</Kicker><a className="contact-email" href="mailto:utamapradita5@gmail.com">utamapradita5@gmail.com</a><p>or reach out on <a href="https://www.linkedin.com/in/praditautama25" target="_blank" rel="noreferrer">LinkedIn</a></p></div>
          <div className="contact-footer"><span>GALXTRIA® — FRONTEND DEVELOPER · © 2026</span><div>{SOCIALS.map((social) => <a key={social.label} href={social.href} target={social.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{social.label}</a>)}</div><span>NO COOKIES</span></div>
        </section>
      </main>
    </div>
  )
}
