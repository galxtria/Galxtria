import { useCallback, useEffect, useState } from 'react'
import { useScrollFx } from './hooks/hooks.js'
import { SectionDots, Splash } from './components/chrome.jsx'
import { NotFound } from './components/NotFound.jsx'
import { Navbar } from './components/Navbar.jsx'
import { Hero } from './components/Hero.jsx'
import { Skills } from './components/Skills.jsx'
import { Work } from './components/Work.jsx'
import { Experience } from './components/Experience.jsx'
import { BackToTop, Contact } from './components/Contact.jsx'
import { HalftoneWipe } from './components/HalftoneWipe.jsx'

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const [splashDone, setSplashDone] = useState(false)
  const [path, setPath] = useState(() => {
    try {
      return window.location.pathname
    } catch {
      return '/'
    }
  })
  useScrollFx()

  const finish = useCallback(() => setLoaded(true), [])
  const finishSplash = useCallback(() => setSplashDone(true), [])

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
      {!splashDone && <Splash onReveal={finish} onFinish={finishSplash} />}
      {isNotFound ? (
        <main className="relative z-10">
          <NotFound />
        </main>
      ) : (
        <>
          <Navbar loaded={loaded} />
          <main className="relative z-10">
            <div className="hero-stage relative">
              <div className="hero-sticky sticky top-0 h-[100svh] overflow-hidden">
                <Hero visible={loaded} />
              </div>
            </div>
            <Work />
            <Skills />
            <Experience />
            <Contact />
          </main>
          <SectionDots visible={loaded} />
          <BackToTop visible={loaded} />
          <HalftoneWipe />
        </>
      )}
    </div>
  )
}
