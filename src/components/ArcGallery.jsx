import { useEffect, useRef, useState } from 'react'
import { arcLayout } from '../utils/arcLayout.js'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

const VERT = `#version 300 es
in vec2 aPos;
uniform vec2 uView;
uniform vec2 uCenter;
uniform vec2 uSize;
uniform float uBend;
uniform float uDist;
uniform float uReveal;
out vec2 vUv;
out float vBack;
void main() {
  vec2 p = uCenter + aPos * uSize + vec2(0.0, (1.0 - uReveal) * uSize.y * 0.22);
  float nx = p.x / (uView.x * 0.5);
  float g = exp(-pow(nx / 0.5, 2.0));
  float z = uBend * uDist * (0.2 * g - 0.1);
  float s = uDist / (uDist - z);
  gl_Position = vec4(p.x * s / (uView.x * 0.5), -p.y * s / (uView.y * 0.5), 0.0, 1.0);
  vUv = aPos + 0.5;
  vBack = clamp(-z / (uDist * 0.2), 0.0, 1.0);
}`

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uText;
uniform sampler2D uPhoto;
uniform vec2 uSize;
uniform vec4 uImg;
uniform float uRadius;
uniform float uPhotoAspect;
uniform float uPar;
uniform float uSplit;
uniform float uReveal;
in vec2 vUv;
in float vBack;
out vec4 o;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec2 photoUv(vec2 local) {
  float rect = uImg.z / uImg.w;
  vec2 fit = rect > uPhotoAspect ? vec2(1.0, uPhotoAspect / rect) : vec2(rect / uPhotoAspect, 1.0);
  fit /= 1.1;
  return (local - 0.5) * fit + 0.5 + vec2(uPar * (1.0 - fit.x) * 0.5, 0.0);
}

void main() {
  if (uReveal <= 0.002) discard;
  // Aquarium build: the card is assembled from a dot grid that solidifies,
  // driven by scroll progress (uReveal).
  vec2 grid = vUv * vec2(44.0, 30.0);
  vec2 cell = floor(grid);
  vec2 cf = fract(grid) - 0.5;
  float n = hash21(cell);
  float order = (1.0 - vUv.y) * 0.55 + n * 0.45;
  float appear = smoothstep(order - 0.05, order + 0.05, uReveal * 1.08);
  float dotMask = smoothstep(0.38, 0.22, length(cf));
  float solid = smoothstep(0.68, 0.97, uReveal);
  float shown = appear * mix(dotMask, 1.0, solid);
  if (shown <= 0.002) discard;
  vec2 split = vec2(uSplit, 0.0);

  vec4 tc = texture(uText, vUv);
  vec4 text = vec4(texture(uText, vUv + split).r, tc.g, texture(uText, vUv - split).b, tc.a);
  text.a = max(text.a, max(text.r, text.b));

  vec2 px = vUv * uSize;
  vec2 hs = uImg.zw * 0.5;
  vec2 q = abs(px - (uImg.xy + hs)) - hs + uRadius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float inside = 1.0 - smoothstep(-0.75, 0.75, d);
  vec2 local = (px - uImg.xy) / uImg.zw;
  vec2 puv = photoUv(local);
  vec3 photo = vec3(
    texture(uPhoto, puv + split * 1.4).r,
    texture(uPhoto, puv).g,
    texture(uPhoto, puv - split * 1.4).b
  );

  // Text and gradient scrim sit ON TOP of the cover photo, inside the rounded card.
  vec4 photoCol = vec4(photo, 1.0) * inside;
  vec4 textCol = text * inside;
  vec4 col = textCol + photoCol * (1.0 - textCol.a);
  col.rgb *= 1.0 - vBack * 0.3;
  o = col * shown;
}`

/**
 * Endless WebGL carousel: panels glide across as you drag or swipe horizontally.
 * Adapted for Selected Work: vertical page scroll is never trapped, clicking a
 * panel opens the case modal, and a static grid fallback is shown without WebGL2.
 */
export function ArcGallery({
  items,
  curve = 1,
  split = 1,
  parallax = 1,
  ratio = 1.32,
  titleWeight = 800,
  captionWeight = 400,
  cursor,
  onSelect,
  scrollReveal = false,
  className = '',
}) {
  const panel = useRef(null)
  const canvas = useRef(null)
  const selectRef = useRef(onSelect)
  const settings = useRef({ curve, split, parallax, scrollReveal })
  const [fallback, setFallback] = useState(false)
  selectRef.current = onSelect
  useEffect(() => {
    settings.current = { curve, split, parallax, scrollReveal }
  })

  useEffect(() => {
    const pane = panel.current
    const el = canvas.current
    if (!pane || !el) return
    const dot = pane.querySelector('[data-cursor]')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const gl = el.getContext('webgl2', { premultipliedAlpha: true, antialias: true })
    if (!gl) {
      setFallback(true)
      return
    }
    const n = items.length
    if (!n) return

    const shader = (type, src) => {
      const s = gl.createShader(type)
      if (!s) return null
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn('ArcGallery shader:', gl.getShaderInfoLog(s))
        return null
      }
      return s
    }
    const vs = shader(gl.VERTEX_SHADER, VERT)
    const fs = shader(gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) {
      setFallback(true)
      return
    }
    const prog = gl.createProgram()
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFallback(true)
      return
    }

    const SX = 48
    const SY = 6
    const verts = []
    for (let j = 0; j <= SY; j++) for (let i = 0; i <= SX; i++) verts.push(i / SX - 0.5, j / SY - 0.5)
    const idx = []
    for (let j = 0; j < SY; j++) {
      for (let i = 0; i < SX; i++) {
        const a = j * (SX + 1) + i
        idx.push(a, a + 1, a + SX + 1, a + 1, a + SX + 2, a + SX + 1)
      }
    }
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    const vbo = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const ibo = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)
    const u = (name) => gl.getUniformLocation(prog, name)
    const U = {
      view: u('uView'),
      center: u('uCenter'),
      size: u('uSize'),
      bend: u('uBend'),
      dist: u('uDist'),
      split: u('uSplit'),
      reveal: u('uReveal'),
      text: u('uText'),
      photo: u('uPhoto'),
      img: u('uImg'),
      radius: u('uRadius'),
      aspect: u('uPhotoAspect'),
      par: u('uPar'),
    }

    const pictures = items.map((it) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = it.image
      return img
    })
    const textures = items.map(() => gl.createTexture())
    const photos = items.map(() => gl.createTexture())
    let disposed = false
    const upload = (i) => {
      const img = pictures[i]
      if (disposed || !img.complete || !img.naturalWidth) return
      gl.bindTexture(gl.TEXTURE_2D, photos[i])
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    }
    let W = 0
    let H = 0
    let dpr = 1
    let size = { w: 0, h: 0 }
    let gap = 0

    const paint = (i) => {
      if (disposed) return
      const it = items[i]
      const cw = Math.round(size.w * dpr)
      const ch = Math.round(size.h * dpr)
      if (!cw || !ch) return
      const c = document.createElement('canvas')
      c.width = cw
      c.height = ch
      const g = c.getContext('2d')
      if (!g) return
      g.scale(dpr, dpr)
      const Wc = size.w
      const Hc = size.h
      const pad = Math.max(15, Wc * 0.058)
      const radius = 18
      const arrowD = Math.max(30, Wc * 0.082)
      const textMaxW = Wc - pad * 2 - arrowD - 12

      // Bottom scrim + subtle top scrim so the overlaid type stays readable.
      const grad = g.createLinearGradient(0, Hc * 0.36, 0, Hc)
      grad.addColorStop(0, 'rgba(0,0,0,0)')
      grad.addColorStop(0.52, 'rgba(0,0,0,0.62)')
      grad.addColorStop(1, 'rgba(0,0,0,0.9)')
      g.fillStyle = grad
      g.fillRect(0, Hc * 0.36, Wc, Hc * 0.64)
      const topGrad = g.createLinearGradient(0, 0, 0, Hc * 0.22)
      topGrad.addColorStop(0, 'rgba(0,0,0,0.42)')
      topGrad.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = topGrad
      g.fillRect(0, 0, Wc, Hc * 0.22)

      // Meta pills: index left, year · category right.
      const metaSize = Math.max(9, Wc * 0.021)
      const pillH = Math.max(20, Wc * 0.055)
      const drawPill = (text, align) => {
        g.font = `600 ${metaSize}px ui-monospace, SFMono-Regular, Menlo, monospace`
        if ('letterSpacing' in g) g.letterSpacing = '0.12em'
        const tw = g.measureText(text).width
        const pw = tw + 16
        const bx = align === 'right' ? Wc - pad - pw : pad
        g.beginPath()
        g.roundRect(bx, pad, pw, pillH, pillH / 2)
        g.fillStyle = 'rgba(0,0,0,0.48)'
        g.fill()
        g.strokeStyle = 'rgba(255,255,255,0.22)'
        g.lineWidth = 1
        g.stroke()
        g.fillStyle = 'rgba(255,255,255,0.88)'
        g.textAlign = 'left'
        g.textBaseline = 'middle'
        g.fillText(text, bx + 8, pad + pillH / 2 + 0.5)
      }
      drawPill(`${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`, 'left')
      if (it.meta) drawPill(it.meta, 'right')
      if ('letterSpacing' in g) g.letterSpacing = '0px'

      // Title + 2-line caption.
      const capSize = Math.max(10, Math.min(Wc * 0.032, 15))
      const capFont = `${captionWeight} ${capSize}px Inter, system-ui, sans-serif`
      g.font = capFont
      const capLines = []
      if (it.caption) {
        let line = ''
        for (const word of it.caption.split(' ')) {
          const test = line ? `${line} ${word}` : word
          if (g.measureText(test).width > textMaxW && line) {
            capLines.push(line)
            line = word
            if (capLines.length === 2) break
          } else line = test
        }
        if (line && capLines.length < 2) capLines.push(line)
        else if (line && capLines.length === 2) {
          let last = capLines[1]
          while (last.length > 3 && g.measureText(`${last}…`).width > textMaxW) last = last.slice(0, -1)
          capLines[1] = `${last}…`
        }
      }
      const titleSize = Math.max(19, Math.min(Wc * 0.076, 42))
      g.font = `${titleWeight} ${titleSize}px Archivo, Inter, system-ui, sans-serif`
      let title = it.title
      let ts = titleSize
      while (ts > 16 && g.measureText(title).width > Wc - pad * 2) {
        ts -= 1
        g.font = `${titleWeight} ${ts}px Archivo, Inter, system-ui, sans-serif`
      }
      const capLineH = capSize * 1.34
      const capBlock = capLines.length * capLineH
      g.textAlign = 'left'
      g.textBaseline = 'alphabetic'
      const titleBase = Hc - pad - capBlock - ts * 0.14
      g.fillStyle = '#ffffff'
      g.fillText(title, pad, titleBase)
      g.font = capFont
      g.fillStyle = 'rgba(255,255,255,0.78)'
      let ly = titleBase + capSize * 1.3 + 4
      for (const line of capLines) {
        g.fillText(line, pad, ly)
        ly += capLineH
      }

      // Round arrow at the bottom right.
      const ax = Wc - pad - arrowD / 2
      const ay = Hc - pad - arrowD / 2
      g.beginPath()
      g.arc(ax, ay, arrowD / 2, 0, Math.PI * 2)
      g.fillStyle = 'rgba(255,255,255,0.14)'
      g.fill()
      g.strokeStyle = 'rgba(255,255,255,0.5)'
      g.lineWidth = 1
      g.stroke()
      g.fillStyle = '#ffffff'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = `600 ${Math.max(13, arrowD * 0.42)}px Inter, system-ui, sans-serif`
      g.fillText('↗', ax, ay + 0.5)

      // Inner hairline border matching the site's card edges.
      g.beginPath()
      g.roundRect(0.5, 0.5, Wc - 1, Hc - 1, radius - 0.5)
      g.strokeStyle = 'rgba(255,255,255,0.16)'
      g.lineWidth = 1
      g.stroke()

      gl.bindTexture(gl.TEXTURE_2D, textures[i])
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    }
    const paintAll = () => items.forEach((_, i) => paint(i))

    const layout = () => {
      W = pane.clientWidth
      H = pane.clientHeight
      dpr = Math.min(2, window.devicePixelRatio || 1)
      el.width = Math.round(W * dpr)
      el.height = Math.round(H * dpr)
      const m = arcLayout(W, H, ratio)
      size = { w: m.w, h: m.h }
      gap = m.gap
      paintAll()
    }

    let raf = 0
    let then = performance.now()
    let started = false
    let assetsReady = false
    let revealed = false
    let born = Infinity
    const pos = { x: 0, v: 0 }
    const bend = { x: 0, v: 0 }
    const drag = { off: 0, vel: 0, down: false, x: 0, t: 0, v: 0, moved: 0, id: -1 }
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0, inside: false }
    let hovered = -1
    const hits = []

    let running = false
    let visible = true

    const frame = (now) => {
      const dt = Math.min(0.05, (now - then) / 1000)
      then = now
      if (assetsReady && !revealed) {
        revealed = true
        born = performance.now()
      }
      const { curve: cv, split: sp, scrollReveal: scrollDrive } = settings.current
      const stepPx = size.w + gap
      if (!drag.down) {
        drag.off += drag.vel * dt
        drag.vel *= Math.exp(-dt * 2.2)
      }
      const goal = drag.off
      if (!started) {
        pos.x = goal
        started = true
      }
      const sub = Math.ceil(dt / 0.008)
      for (let q = 0; q < sub; q++) {
        const h = dt / sub
        pos.v += (34 * (goal - pos.x) - 2 * Math.sqrt(34) * 0.95 * pos.v) * h
        pos.x += pos.v * h
        const target = reduced ? 0 : Math.min(1.4, Math.abs(pos.v) * 0.55) * cv
        bend.v += (28 * (target - bend.x) - 2 * Math.sqrt(28) * 0.8 * bend.v) * h
        bend.x += bend.v * h
      }
      const spl = reduced ? 0 : clamp(pos.v * 0.0022, -0.008, 0.008) * sp

      gl.viewport(0, 0, el.width, el.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.useProgram(prog)
      gl.bindVertexArray(vao)
      gl.uniform2f(U.view, W, H)
      gl.uniform2f(U.size, size.w, size.h)
      gl.uniform1f(U.bend, bend.x)
      gl.uniform1f(U.dist, Math.max(900, W * 1.1))
      gl.uniform1f(U.split, spl)
      gl.uniform1i(U.text, 0)
      gl.uniform1i(U.photo, 1)
      gl.uniform4f(U.img, 0, 0, size.w, size.h)
      gl.uniform1f(U.radius, 18)
      const { parallax: par } = settings.current
      const cy = 0
      hovered = -1
      hits.length = 0
      let cursorMoving = false
      const since = reduced ? 99 : (performance.now() - born) / 1000
      let scrollRevealValue = null
      if (scrollDrive && !reduced) {
        const gr = pane.getBoundingClientRect()
        scrollRevealValue = clamp((window.innerHeight - gr.top) / Math.max(1, window.innerHeight * 0.58))
      }
      const base = Math.floor(pos.x)
      const reach = Math.ceil((W / 2 + size.w) / stepPx) + 1
      for (let k = base - reach; k <= base + reach; k++) {
        const i = ((k % n) + n) % n
        const x = (k - pos.x) * stepPx
        if (Math.abs(x) > W / 2 + size.w) continue
        let rv
        if (reduced) rv = 1
        else if (scrollRevealValue !== null) {
          const stagger = ((x + W / 2) / W) * 0.2
          const t = clamp((scrollRevealValue - stagger) / 0.8)
          rv = t * t * (3 - 2 * t)
          if (rv <= 0) continue
        } else {
          const t = clamp((since - 0.15 - ((x + W / 2) / W) * 0.45) / 1.1)
          rv = 1 - (1 - t) ** 3
          if (rv <= 0) continue
        }
        gl.uniform1f(U.reveal, rv)
        gl.uniform1f(U.par, reduced ? 0 : clamp(x / (W * 0.5), -1.4, 1.4) * par)
        gl.uniform1f(U.aspect, pictures[i].naturalWidth ? pictures[i].naturalWidth / pictures[i].naturalHeight : ratio)
        gl.activeTexture(gl.TEXTURE1)
        gl.bindTexture(gl.TEXTURE_2D, photos[i])
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, textures[i])
        gl.uniform2f(U.center, x, cy)
        hits.push({ x, i })
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0)
        if (ptr.inside && !drag.down && Math.abs(ptr.tx - x) < size.w / 2 && Math.abs(ptr.ty - cy) < size.h / 2) hovered = i
      }

      if (dot) {
        const k = 1 - Math.exp(-dt * 10)
        ptr.x += (ptr.tx - ptr.x) * k
        ptr.y += (ptr.ty - ptr.y) * k
        const onGoal = hovered >= 0 && !reduced ? 1 : 0
        if (Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) > 0.3 || Math.abs(onGoal - ptr.on) > 1e-3) cursorMoving = true
        ptr.on += (onGoal - ptr.on) * (1 - Math.exp(-dt * 9))
        dot.style.transform = `translate3d(${(W / 2 + ptr.x).toFixed(1)}px, ${(H / 2 + ptr.y).toFixed(1)}px, 0) translate(-50%, -50%) scale(${ptr.on.toFixed(3)})`
      }
      el.style.cursor = hovered >= 0 ? 'pointer' : ''

      const revealRunning = scrollDrive
        ? !reduced && scrollRevealValue !== null && scrollRevealValue < 1
        : Number.isFinite(since) && since < 2
      const moving =
        revealRunning ||
        Math.abs(goal - pos.x) > 1e-4 ||
        Math.abs(pos.v) > 1e-3 ||
        bend.x > 1e-3 ||
        Math.abs(bend.v) > 1e-3 ||
        drag.down ||
        Math.abs(drag.vel) > 1e-3 ||
        cursorMoving
      if (visible && moving) raf = requestAnimationFrame(frame)
      else running = false
    }

    const wake = () => {
      if (running || !visible) return
      running = true
      then = performance.now()
      raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting
        wake()
      },
      { rootMargin: '100px' }
    )
    io.observe(pane)

    layout()
    const loaders = pictures.map((img, i) => {
      const fn = () => {
        upload(i)
        wake()
      }
      img.addEventListener('load', fn)
      return fn
    })
    Promise.all([
      document.fonts.ready,
      ...pictures.map((img) => (typeof img.decode === 'function' ? img.decode().catch(() => undefined) : Promise.resolve())),
    ]).then(() => {
      if (disposed) return
      paintAll()
      items.forEach((_, i) => upload(i))
      assetsReady = true
      wake()
    })
    let timer = 0
    const ro = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        layout()
        wake()
      }, 80)
    })
    ro.observe(pane)
    window.addEventListener('scroll', wake, { passive: true })
    wake()

    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      const b = pane.getBoundingClientRect()
      ptr.tx = e.clientX - b.left - b.width / 2
      ptr.ty = e.clientY - b.top - b.height / 2
      if (!ptr.inside) {
        ptr.x = ptr.tx
        ptr.y = ptr.ty
      }
      ptr.inside = true
      wake()
    }
    const onLeave = () => {
      ptr.inside = false
      wake()
    }
    const onDown = (e) => {
      if (reduced || e.button !== 0) return
      drag.down = true
      drag.id = e.pointerId
      drag.x = e.clientX
      drag.t = performance.now()
      drag.v = 0
      drag.vel = 0
      drag.moved = 0
      wake()
    }
    const onDrag = (e) => {
      if (!drag.down || e.pointerId !== drag.id) return
      const now = performance.now()
      const dx = e.clientX - drag.x
      drag.moved += Math.abs(dx)
      if (drag.moved > 6 && !pane.hasPointerCapture(e.pointerId)) pane.setPointerCapture(e.pointerId)
      const step = Math.max(1, size.w + gap)
      drag.off -= dx / step
      const v = -dx / step / Math.max(0.008, (now - drag.t) / 1000)
      drag.v += (v - drag.v) * 0.35
      drag.x = e.clientX
      drag.t = now
    }
    const onUp = (e) => {
      if (!drag.down || e.pointerId !== drag.id) return
      drag.down = false
      drag.vel = clamp(drag.v, -6, 6)
      wake()
    }
    const onClick = (e) => {
      if (drag.moved > 6) return
      let at = hovered
      if (at < 0) {
        const b = pane.getBoundingClientRect()
        const tx = e.clientX - b.left - b.width / 2
        const ty = e.clientY - b.top - b.height / 2
        const hit = hits.find((h) => Math.abs(tx - h.x) < size.w / 2 && Math.abs(ty) < size.h / 2)
        if (hit) at = hit.i
      }
      if (at >= 0) selectRef.current?.(items[at])
    }
    // Horizontal trackpad swipe or Shift+wheel only; vertical wheel keeps scrolling the page.
    const onWheel = (e) => {
      if (reduced) return
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY)
      if (!horizontal && !e.shiftKey) return
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1
      const raw = e.shiftKey && !horizontal ? e.deltaY : e.deltaX
      const d = raw * unit
      drag.vel = 0
      drag.off += (d / Math.max(1, size.w + gap)) * 0.9
      wake()
    }
    pane.addEventListener('wheel', onWheel, { passive: false })
    pane.addEventListener('pointermove', onMove)
    pane.addEventListener('pointerleave', onLeave)
    pane.addEventListener('pointerdown', onDown)
    pane.addEventListener('pointermove', onDrag)
    pane.addEventListener('pointerup', onUp)
    pane.addEventListener('pointercancel', onUp)
    el.addEventListener('click', onClick)
    return () => {
      disposed = true
      pictures.forEach((img, i) => img.removeEventListener('load', loaders[i]))
      cancelAnimationFrame(raf)
      io.disconnect()
      clearTimeout(timer)
      ro.disconnect()
      pane.removeEventListener('pointermove', onMove)
      pane.removeEventListener('pointerleave', onLeave)
      pane.removeEventListener('wheel', onWheel)
      pane.removeEventListener('pointerdown', onDown)
      pane.removeEventListener('pointermove', onDrag)
      pane.removeEventListener('pointerup', onUp)
      pane.removeEventListener('pointercancel', onUp)
      el.removeEventListener('click', onClick)
      window.removeEventListener('scroll', wake)
      textures.forEach((t) => gl.deleteTexture(t))
      photos.forEach((t) => gl.deleteTexture(t))
      gl.deleteBuffer(vbo)
      gl.deleteBuffer(ibo)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [items, titleWeight, captionWeight, ratio])

  if (fallback) {
    return (
      <div className={`grid gap-4 sm:grid-cols-2 ${className}`}>
        {items.map((it, i) => (
          <button
            key={`${it.title}-${i}`}
            onClick={() => selectRef.current?.(it)}
            className="group overflow-hidden rounded-2xl border border-black/10 bg-zinc-50 text-left dark:border-white/10 dark:bg-white/5"
          >
            <div className="overflow-hidden">
              <img src={it.image} alt={it.title} className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
            </div>
            <div className="p-4">
              <p className="text-lg font-extrabold tracking-tight">{it.title}</p>
              {it.caption && <p className="mt-1 text-xs leading-relaxed text-black/55 dark:text-white/55">{it.caption}</p>}
            </div>
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className={`relative ${className}`}>
      <div
        ref={panel}
        data-arc-panel
        className="relative h-[min(70svh,640px)] min-h-[420px] touch-pan-y select-none overflow-hidden"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
      >
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
        {cursor && (
          <div data-cursor aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-10 will-change-transform" style={{ transform: 'scale(0)' }}>
            {cursor}
          </div>
        )}
        <ul className="sr-only">
          {items.map((it, i) => (
            <li key={`${it.title}-${i}`}>
              <button onClick={() => selectRef.current?.(it)}>{`${it.title}. ${it.caption ?? ''}`}</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default ArcGallery
