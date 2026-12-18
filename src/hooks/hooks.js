import { useEffect, useRef } from 'react'

export function useReveal(threshold = 0.12) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Munculkan semua [data-reveal] yang belum tampil (dengan stagger).
    // Dijalankan ulang setiap ada elemen baru — mis. kartu hasil ganti filter.
    const revealNew = () => {
      const fresh = [...el.querySelectorAll('[data-reveal]:not(.revealed)')]
      fresh.forEach((c, i) => {
        const delay = i * 90
        c.style.transitionDelay = `${delay}ms`
        requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('revealed')))
        // Hapus delay setelah animasi selesai agar transisi hover tidak ikut tertunda.
        setTimeout(() => {
          c.style.transitionDelay = ''
        }, 1000 + delay)
      })
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          revealNew()
          obs.unobserve(el)
        }
      },
      { threshold }
    )
    obs.observe(el)
    const mo = new MutationObserver(revealNew)
    mo.observe(el, { childList: true, subtree: true })
    return () => {
      obs.disconnect()
      mo.disconnect()
    }
  }, [threshold])
  return ref
}

// ── Efek scroll global: watermark parallax + parallax gambar + garis timeline ──
// Semua properti transform/translate saja (60fps), mati total saat reduced-motion.

export function useScrollFx() {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    document.documentElement.classList.add('js-parallax')
    let raf = 0
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      const mobile = window.innerWidth < 768
      document.querySelectorAll('.watermark').forEach((el) => {
        if (mobile) {
          if (el.style.translate) el.style.translate = ''
          return
        }
        const r = el.getBoundingClientRect()
        const off = (r.top + r.height / 2 - vh / 2) / vh
        el.style.translate = `calc(-50% + ${(-off * 60).toFixed(1)}px) 0px`
      })
      if (!mobile) {
        document.querySelectorAll('.parallax-img').forEach((el) => {
          const frame = el.closest('.parallax-frame') || el
          const r = frame.getBoundingClientRect()
          if (r.bottom < -100 || r.top > vh + 100) return
          const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)
          const c = Math.max(-1, Math.min(1, p))
          el.style.transform = `translateY(${(c * -6).toFixed(2)}%)`
        })
      }
      document.querySelectorAll('.ghost-year').forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.bottom < -100 || r.top > vh + 100) return
        const off = (r.top + r.height / 2 - vh / 2) / vh
        el.style.translate = `0 ${(-off * 28).toFixed(1)}px`
      })
      // Hero pinned stage: konten hero zoom-in & larut fokus, lalu lembar Work mengisi layar.
      const stage = document.querySelector('.hero-stage')
      const sticky = document.querySelector('.hero-sticky')
      const hero = document.getElementById('home')
      if (stage && sticky && hero) {
        const unit = Math.max(1, stage.offsetHeight - sticky.offsetHeight)
        const p = Math.max(0, Math.min(1, window.scrollY / unit))
        const sm = (t) => t * t * (3 - 2 * t)
        const zoom = sm(Math.max(0, Math.min(1, p / 0.62)))
        const fade = sm(Math.max(0, Math.min(1, (p - 0.04) / 0.46)))
        hero.style.setProperty('--hero-zoom', zoom.toFixed(4))
        hero.style.setProperty('--hero-fade', fade.toFixed(4))
        hero.style.removeProperty('--hero-recede')
      } else if (hero) {
        hero.style.removeProperty('--hero-zoom')
        hero.style.removeProperty('--hero-fade')
        hero.style.removeProperty('--hero-recede')
      }
      document.querySelectorAll('[data-timeline]').forEach((col) => {
        const bar = col.querySelector('.timeline-progress')
        if (!bar) return
        const r = col.getBoundingClientRect()
        const p = (vh * 0.8 - r.top) / (r.height || 1)
        bar.style.transform = `scaleY(${Math.max(0, Math.min(1, p)).toFixed(3)})`
      })
      // Background: scrub horizontal — header dari kiri, kolom kiri/kanan dari sisi masing-masing.
      document.querySelectorAll('[data-exp-head], [data-exp-item]').forEach((el) => {
        const r = el.getBoundingClientRect()
        const item = el.hasAttribute('data-exp-item')
        const raw = (vh * (item ? 0.86 : 0.82) - r.top) / Math.max(1, vh * (item ? 0.34 : 0.42))
        const t = Math.max(0, Math.min(1, raw))
        el.style.setProperty('--exp-in', (t * t * (3 - 2 * t)).toFixed(4))
      })
      // Tirai miring Background: tinggi slant mengecil saat section naik ke atas viewport.
      const expSection = document.getElementById('experience')
      if (expSection) {
        const r = expSection.getBoundingClientRect()
        const enter = Math.max(0, Math.min(1, (vh - r.top) / Math.max(1, vh)))
        expSection.style.setProperty('--exp-slant', `${((1 - enter) * vh * 0.24).toFixed(1)}px`)
        const contact = document.getElementById('contact')
        if (contact) {
          const cr = contact.getBoundingClientRect()
          const out = Math.max(0, Math.min(1, (vh - cr.top) / Math.max(1, vh * 0.55)))
          const e = out * out * (3 - 2 * out)
          expSection.style.setProperty('--exp-exit', e.toFixed(4))
          // Contact naik sebagai kubah lembut lalu sudutnya merata menjadi rounded sheet.
          const dome = Math.max(0, Math.min(1, (vh - cr.top) / Math.max(1, vh * 0.9)))
          const de = dome * dome * (3 - 2 * dome)
          const inv = 1 - de
          const base = window.innerWidth >= 768 ? 56 : 32
          const rx = base + inv * inv * Math.min(window.innerWidth * 0.45, 720)
          const ry = base + inv * inv * vh * 0.16
          contact.style.setProperty('--contact-rx', `${rx.toFixed(1)}px`)
          contact.style.setProperty('--contact-ry', `${ry.toFixed(1)}px`)
        }
      }
      // Skills: garis tepi section tergambar dari tengah saat Work ditinggalkan.
      const skillsSection = document.getElementById('skills')
      if (skillsSection) {
        const r = skillsSection.getBoundingClientRect()
        const raw = (vh * 0.95 - r.top) / Math.max(1, vh * 0.5)
        const t = Math.max(0, Math.min(1, raw))
        skillsSection.style.setProperty('--skills-edge', (t * t * (3 - 2 * t)).toFixed(4))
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
      document.documentElement.classList.remove('js-parallax')
    }
  }, [])
}

// ── Magnetic: tombol tertarik ringan ke kursor (max 6px), kembali springy ──
