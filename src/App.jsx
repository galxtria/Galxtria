import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROJECTS } from './data/portfolio.js'
import { SmoothScroll } from './components/site/SmoothScroll.jsx'
import { CustomCursor } from './components/site/CustomCursor.jsx'
import { OpticalPreloader } from './components/site/OpticalPreloader.jsx'
import { TopNav } from './components/site/TopNav.jsx'
import { HeroPortalSection } from './components/site/HeroPortalSection.jsx'
import { CurvedShowcase3D } from './components/site/CurvedShowcase3D.jsx'
import { EditorialStatementSection } from './components/site/EditorialStatementSection.jsx'
import { HorizontalCapabilitiesSection } from './components/site/HorizontalCapabilitiesSection.jsx'
import { ExperienceStudySection } from './components/site/ExperienceStudySection.jsx'
import { ContactBlurSection } from './components/site/ContactBlurSection.jsx'
import { ContactsFooter } from './components/site/ContactsFooter.jsx'
import { ProjectPage } from './components/site/ProjectPage.jsx'
import { CookiePolicyPage } from './components/site/CookiePolicyPage.jsx'

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname || '/')
  const [isExiting, setIsExiting] = useState(false)
  const [isNavDark, setIsNavDark] = useState(false)
  const [showSplash, setShowSplash] = useState(() => {
    const p = window.location.pathname || '/'
    return !p.startsWith('/projects/') && p !== '/cookie-policy'
  })
  const savedHomeScrollRef = useRef(0)
  const pendingScrollRef = useRef(null)
  const prevIsHomeRef = useRef(true)

  const projectMatch = pathname.startsWith('/projects/')
    ? PROJECTS.find((p) => `/projects/${p.slug}` === pathname)
    : null
  const isCookiePage = pathname === '/cookie-policy'
  const isHome = !projectMatch && !isCookiePage

  useEffect(() => {
    prevIsHomeRef.current = isHome
  }, [isHome])

  useEffect(() => {
    const onPopState = () => {
      const nextPath = window.location.pathname || '/'
      const nextIsHome = !nextPath.startsWith('/projects/') && nextPath !== '/cookie-policy'
      if (prevIsHomeRef.current && !nextIsHome) {
        savedHomeScrollRef.current = window.__lenis ? window.__lenis.scroll : window.scrollY
      }
      if (showSplash) setShowSplash(false)
      pendingScrollRef.current = nextIsHome ? savedHomeScrollRef.current : 0
      setIsExiting(false)
      setPathname(nextPath)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [showSplash])

  useLayoutEffect(() => {
    if (pendingScrollRef.current === null) return undefined
    const targetY = pendingScrollRef.current
    pendingScrollRef.current = null

    const applyScroll = () => {
      window.__lenis?.resize?.()
      window.scrollTo(0, targetY)
      window.__lenis?.scrollTo(targetY, { immediate: true, force: true })
      ScrollTrigger.refresh()
      window.dispatchEvent(new Event('scroll'))
    }

    applyScroll()
    const raf = requestAnimationFrame(() => {
      applyScroll()
      setIsExiting(false)
    })
    return () => cancelAnimationFrame(raf)
  }, [pathname])

  useEffect(() => {
    let raf = 0
    const updateRail = () => {
      raf = 0
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
      const p = Math.max(0, Math.min(1, window.scrollY / max))
      document.documentElement.style.setProperty('--scroll-progress', p.toFixed(4))

      const workEl = document.getElementById('work')
      const capEl = document.getElementById('capabilities')
      const journeyEl = document.getElementById('journey')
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
        const maxW = Math.max(wr.height - window.innerHeight, 1)
        const wp = -wr.top / maxW
        if (wr.top <= yProbe && wp < 0.962 && wr.bottom >= yProbe + 120) dark = true
      }
      let navDiff = false
      if (capEl) {
        const cpr = capEl.getBoundingClientRect()
        const maxCp = Math.max(cpr.height - window.innerHeight, 1)
        const cpp = -cpr.top / maxCp
        if (cpp >= 0.44 && cpp < 0.72 && cpr.bottom > yProbe) navDiff = true
        if (cpp >= 0.69 && cpr.bottom > yProbe) dark = true
      }
      if (navDiff) document.documentElement.dataset.navDiff = 'true'
      else delete document.documentElement.dataset.navDiff
      if (journeyEl) {
        const jr = journeyEl.getBoundingClientRect()
        if (jr.top <= yProbe && jr.bottom >= yProbe + 60) dark = true
      }
      if (contactEl) {
        const cr = contactEl.getBoundingClientRect()
        const maxC = Math.max(cr.height - window.innerHeight, 1)
        const cp = -cr.top / maxC
        if (cp >= 0.45 && cr.bottom > yProbe) dark = true
      }
      const footerEl = document.querySelector('.g-footer')
      if (footerEl && footerEl.getBoundingClientRect().top <= yProbe + 12) {
        dark = false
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
      const nextIsHome = !to.startsWith('/projects/') && to !== '/cookie-policy'
      if (isHome && !nextIsHome) {
        savedHomeScrollRef.current = window.__lenis ? window.__lenis.scroll : window.scrollY
      }
      if (showSplash) setShowSplash(false)
      setIsExiting(true)
      window.setTimeout(() => {
        pendingScrollRef.current = nextIsHome ? savedHomeScrollRef.current : 0
        window.history.pushState(null, '', to)
        setPathname(to)
      }, 240)
    },
    [pathname, isHome, showSplash]
  )

  return (
    <>
      <SmoothScroll />
      {isHome && (
        <div className="g-scroll-rail" aria-hidden="true">
          <div className="g-scroll-rail-fill" />
        </div>
      )}
      {showSplash && isHome && <OpticalPreloader onComplete={() => setShowSplash(false)} />}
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
            <ExperienceStudySection />
            <ContactBlurSection />
            <ContactsFooter onNavigate={navigate} onScrollTo={scrollToTarget} />
          </div>
        )}
      </main>

      <CustomCursor />
    </>
  )
}
