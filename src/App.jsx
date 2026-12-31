import { useCallback, useEffect, useState } from 'react'
import { PROJECTS } from './data/portfolio.js'
import { SmoothScroll } from './components/site/SmoothScroll.jsx'
import { CustomCursor } from './components/site/CustomCursor.jsx'
import { OpticalPreloader } from './components/site/OpticalPreloader.jsx'
import { TopNav } from './components/site/TopNav.jsx'
import { HeroPortalSection } from './components/site/HeroPortalSection.jsx'
import { CurvedShowcase3D } from './components/site/CurvedShowcase3D.jsx'
import { EditorialStatementSection } from './components/site/EditorialStatementSection.jsx'
import { HorizontalCapabilitiesSection } from './components/site/HorizontalCapabilitiesSection.jsx'
import { ContactBlurSection } from './components/site/ContactBlurSection.jsx'
import { ContactsFooter } from './components/site/ContactsFooter.jsx'
import { ProjectPage } from './components/site/ProjectPage.jsx'
import { CookiePolicyPage } from './components/site/CookiePolicyPage.jsx'

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname || '/')
  const [isExiting, setIsExiting] = useState(false)
  const [isNavDark, setIsNavDark] = useState(false)

  useEffect(() => {
    const onPopState = () => {
      setIsExiting(false)
      setPathname(window.location.pathname || '/')
      window.scrollTo(0, 0)
      window.__lenis?.scrollTo(0, { immediate: true })
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    let raf = 0
    const updateRail = () => {
      raf = 0
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
      const p = Math.max(0, Math.min(1, window.scrollY / max))
      document.documentElement.style.setProperty('--scroll-progress', p.toFixed(4))

      const workEl = document.getElementById('work')
      const contactEl = document.getElementById('contact')
      const heroWrap = document.querySelector('.g-hero-portal-wrap')
      const yProbe = 32
      let dark = false

      if (heroWrap) {
        const hr = heroWrap.getBoundingClientRect()
        const maxH = Math.max(hr.height - window.innerHeight, 1)
        const hp = -hr.top / maxH
        if (hp >= 0.72 && hr.bottom > yProbe) dark = true
      }
      if (workEl) {
        const wr = workEl.getBoundingClientRect()
        if (wr.top <= yProbe && wr.bottom >= yProbe + 120) dark = true
      }
      if (contactEl) {
        const cr = contactEl.getBoundingClientRect()
        const maxC = Math.max(cr.height - window.innerHeight, 1)
        const cp = -cr.top / maxC
        if (cp >= 0.45 && cr.bottom > yProbe) dark = true
      }
      setIsNavDark((prev) => (prev === dark ? prev : dark))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateRail)
    }
    updateRail()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [pathname])

  const scrollToTarget = useCallback((target) => {
    let y = 0
    if (typeof target === 'number') {
      y = target
    } else if (typeof target === 'string') {
      const el = document.querySelector(target)
      if (!el) return
      const rect = el.getBoundingClientRect()
      y = rect.top + window.scrollY
      if (target === '#work') {
        y += window.innerHeight * 0.14
      } else if (target === '#contact') {
        y += Math.max(0, el.offsetHeight - window.innerHeight * 1.15)
      }
    }
    if (window.__lenis) {
      window.__lenis.scrollTo(y, { duration: 1.25 })
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' })
    }
  }, [])

  const navigate = useCallback(
    (to) => {
      if (to === pathname) return
      setIsExiting(true)
      window.setTimeout(() => {
        window.history.pushState(null, '', to)
        setPathname(to)
        window.scrollTo(0, 0)
        window.__lenis?.scrollTo(0, { immediate: true })
        setIsExiting(false)
        requestAnimationFrame(() => window.__lenis?.resize())
      }, 280)
    },
    [pathname]
  )

  const projectMatch = pathname.startsWith('/projects/')
    ? PROJECTS.find((p) => `/projects/${p.slug}` === pathname)
    : null
  const isCookiePage = pathname === '/cookie-policy'
  const isHome = !projectMatch && !isCookiePage

  return (
    <>
      <SmoothScroll />
      {isHome && (
        <div className="g-scroll-rail" aria-hidden="true">
          <div className="g-scroll-rail-fill" />
        </div>
      )}
      {isHome && <OpticalPreloader />}
      <TopNav isHome={isHome} isDark={isHome && isNavDark} onNavigate={navigate} onScrollTo={scrollToTarget} />

      <main
        style={{
          opacity: isExiting ? 0 : 1,
          transition: 'opacity 0.28s ease-in-out',
        }}
      >
        {isCookiePage ? (
          <CookiePolicyPage onNavigate={navigate} />
        ) : projectMatch ? (
          <ProjectPage project={projectMatch} onNavigate={navigate} />
        ) : (
          <div>
            <HeroPortalSection onEnterWork={() => scrollToTarget('#work')} />
            <CurvedShowcase3D projects={PROJECTS} onNavigate={navigate} />
            <EditorialStatementSection projects={PROJECTS} onNavigate={navigate} />
            <HorizontalCapabilitiesSection projects={PROJECTS} onNavigate={navigate} />
            <ContactBlurSection />
            <ContactsFooter onNavigate={navigate} onScrollTo={scrollToTarget} />
          </div>
        )}
      </main>

      <CustomCursor />
    </>
  )
}
