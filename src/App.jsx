import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useScrollFx } from './hooks/hooks.js'
import { SectionDots, Splash } from './components/chrome.jsx'
import { NotFound } from './components/NotFound.jsx'
import { Navbar } from './components/Navbar.jsx'
import { Hero } from './components/Hero.jsx'
import { Skills } from './components/Skills.jsx'
import { Work } from './components/Work.jsx'
import { Experience } from './components/Experience.jsx'
import { BackToTop, Contact } from './components/Contact.jsx'

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const [path, setPath] = useState(() => {
    try {
      return window.location.pathname
    } catch {
      return '/'
    }
  })
  useScrollFx()

  const finish = useCallback(() => setLoaded(true), [])

  const handleMorph = useCallback(() => {
    if (typeof document.startViewTransition !== 'function') return false
    let reduce = false
    try {
      reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch { /* abaikan */ }
    if (reduce) return false

    let transition
    try {
      transition = document.startViewTransition(() => {
        document.documentElement.classList.add('vt-splash')
        flushSync(() => setLoaded(true))
      })
    } catch {
      return false
    }
    transition.ready?.catch?.(() => {})
    transition.finished
      .catch(() => {})
      .finally(() => document.documentElement.classList.remove('vt-splash'))
    return true
  }, [])

  useEffect(() => {
    document.title = 'Galxtria'
  }, [])

  useEffect(() => {
    const onPop = () => {
      try {
        setPath(window.location.pathname)
      } catch { /* abaikan */ }
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const isNotFound = path !== '/' && path !== '/index.html'

  return (
    <div className="cloud-sky relative min-h-screen text-[#111] dark:text-[#f4f2ed]">
      {!loaded && <Splash onFinish={finish} onMorph={handleMorph} />}
      {isNotFound ? (
        <main className={`relative z-10 transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}>
          <NotFound />
        </main>
      ) : (
        <>
          <Navbar loaded={loaded} />
          <main className={`relative z-10 transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}>
            <Hero visible={loaded} />
            <Work />
            <Skills />
            <Experience />
            <Contact />
          </main>
          <SectionDots visible={loaded} />
          <BackToTop visible={loaded} />
        </>
      )}
    </div>
  )
}
