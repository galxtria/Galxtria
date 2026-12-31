import { useEffect } from 'react'

function splitWords(el) {
  if (el.querySelector('.word')) return
  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.nodeValue ?? ''
      if (!text.trim()) continue
      const frag = document.createDocumentFragment()
      for (const token of text.split(/(\s+)/)) {
        if (!token) continue
        if (/^\s+$/.test(token)) {
          frag.append(token)
          continue
        }
        const wrap = document.createElement('span')
        wrap.className = 'word-wrapper'
        const word = document.createElement('span')
        word.className = 'word'
        word.textContent = token
        wrap.append(word)
        frag.append(wrap)
      }
      node.parentNode?.replaceChild(frag, node)
    } else if (node.nodeType === Node.ELEMENT_NODE && !node.classList.contains('no-anim')) {
      splitWords(node)
    }
  }
}

function splitChars(el) {
  if (el.querySelector('.char')) return
  const text = el.textContent ?? ''
  if (!text) return
  if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', text)
  const frag = document.createDocumentFragment()
  for (const ch of Array.from(text)) {
    const span = document.createElement('span')
    span.className = 'char'
    span.textContent = ch
    span.setAttribute('aria-hidden', 'true')
    frag.append(span)
  }
  el.replaceChildren(frag)
}

function assignStagger(el, selector) {
  const nodes = el.querySelectorAll(selector)
  if (!nodes.length) return
  const stagger = nodes.length > 15 ? 0.014 : 0.045
  el.style.setProperty('--anim-stagger', `${stagger}s`)
  nodes.forEach((node, index) => node.style.setProperty('--anim-index', `${index}`))
}

export function TextRevealController({ routeKey }) {
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll('.split, .blur-anim')).filter(
      (el) => !el.classList.contains('no-anim')
    )
    if (!targets.length) return undefined

    for (const el of targets) {
      const delay = 0.12 + parseFloat(el.getAttribute('data-delay') ?? '0')
      el.style.setProperty('--anim-delay', `${delay}s`)
      if (el.classList.contains('split')) {
        splitWords(el)
        assignStagger(el, '.word')
      } else if (el.classList.contains('blur-anim')) {
        splitChars(el)
        assignStagger(el, '.char')
      }
      el.classList.add('is-split')
    }

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach((el) => el.classList.add('is-visible'))
      return undefined
    }

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            obs.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    )

    const startObserving = () => {
      targets.forEach((el) => obs.observe(el))
    }

    let mo
    if (document.body.dataset.preloading === 'true') {
      mo = new MutationObserver(() => {
        if (document.body.dataset.preloading !== 'true') {
          mo?.disconnect()
          startObserving()
        }
      })
      mo.observe(document.body, { attributes: true, attributeFilter: ['data-preloading'] })
    } else {
      startObserving()
    }

    return () => {
      mo?.disconnect()
      obs.disconnect()
    }
  }, [routeKey])

  return null
}

export function Label({ children, as: Tag = 'span', size, muted = false, anim, delay, className = '' }) {
  const classes = [
    'mono-label',
    size ? `t-${size}` : '',
    muted ? 'mono-label-muted' : '',
    anim === 'blur' ? 'blur-anim' : anim ?? '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Tag className={classes} data-delay={delay}>
      {children}
    </Tag>
  )
}
