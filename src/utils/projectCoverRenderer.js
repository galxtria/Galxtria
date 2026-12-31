/**
 * Full-bleed editorial 16:9 poster covers (1280x720) tailored for the panoramic 3D drum.
 * Baked once per card; dynamic cursor sheen, rim speculars, and breath run in WebGL GLSL.
 */

const roundRectPath = (ctx, x, y, w, h, r) => {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

const drawImageCover = (ctx, img, x, y, w, h, alignY = 0.5) => {
  if (!img || !img.complete || img.naturalWidth <= 0) return false
  const iw = img.naturalWidth
  const ih = img.naturalHeight
  const imgRatio = iw / ih
  const boxRatio = w / h

  let sx = 0
  let sy = 0
  let sw = iw
  let sh = ih

  if (imgRatio > boxRatio) {
    sw = ih * boxRatio
    sx = (iw - sw) * 0.5
  } else {
    sh = iw / boxRatio
    sy = (ih - sh) * alignY
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h)
  return true
}

const drawMoneyTrackerFullBleed = (ctx, w, h, img) => {
  // Electric cobalt-blue full-bleed stage (mirrors the vibrant blue contrast card in the reel)
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#0E37A8')
  bg.addColorStop(0.5, '#1D5EFF')
  bg.addColorStop(1, '#0F369E')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Luminous radial studio glow
  const aura = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.04, w * 0.5, h * 0.44, w * 0.58)
  aura.addColorStop(0, 'rgba(147, 197, 253, 0.55)')
  aura.addColorStop(0.65, 'rgba(37, 99, 235, 0.18)')
  aura.addColorStop(1, 'rgba(12, 34, 96, 0.35)')
  ctx.fillStyle = aura
  ctx.fillRect(0, 0, w, h)

  // Giant full-width backdrop typography
  ctx.save()
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `800 ${Math.round(w * 0.155)}px "Bricolage Grotesque", sans-serif`
  ctx.fillText('SAFE-SPEND', w * 0.5, h * 0.44)
  ctx.restore()

  // Large hero angled phone bleeding dynamically out of lower horizon
  const pw = w * 0.295
  const ph = h * 0.88
  const px = w * 0.5 - pw * 0.5
  const py = h * 0.11

  ctx.save()
  ctx.translate(w * 0.5, py + ph * 0.5)
  ctx.rotate(-0.055)
  ctx.translate(-w * 0.5, -(py + ph * 0.5))

  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)'
  ctx.shadowBlur = w * 0.06
  ctx.shadowOffsetY = h * 0.04
  ctx.fillStyle = '#0B0F1A'
  roundRectPath(ctx, px, py, pw, ph, w * 0.032)
  ctx.fill()
  ctx.shadowColor = 'transparent'

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)'
  ctx.lineWidth = 2.5
  roundRectPath(ctx, px, py, pw, ph, w * 0.032)
  ctx.stroke()

  const inset = w * 0.009
  roundRectPath(ctx, px + inset, py + inset, pw - inset * 2, ph - inset * 2, w * 0.025)
  ctx.save()
  ctx.clip()
  drawImageCover(ctx, img, px + inset, py + inset, pw - inset * 2, ph - inset * 2, 0.06)
  ctx.restore()

  // Dynamic island
  const dw = pw * 0.28
  const dh = ph * 0.03
  ctx.fillStyle = '#06080E'
  roundRectPath(ctx, px + (pw - dw) * 0.5, py + inset * 1.8, dw, dh, dh * 0.5)
  ctx.fill()
  ctx.restore()

  // Crisp left-right editorial poster typography flanking the phone
  ctx.save()
  ctx.fillStyle = 'rgba(244, 247, 255, 0.92)'
  ctx.font = `700 ${Math.round(w * 0.028)}px "Bricolage Grotesque", sans-serif`
  ctx.textAlign = 'left'
  ctx.fillText('LOCAL-FIRST', w * 0.065, h * 0.28)
  ctx.font = `500 ${Math.round(w * 0.016)}px "IBM Plex Mono", monospace`
  ctx.fillStyle = 'rgba(219, 234, 254, 0.78)'
  ctx.fillText('DEXIE.JS · INDEXEDDB', w * 0.065, h * 0.335)

  ctx.textAlign = 'right'
  ctx.fillStyle = 'rgba(244, 247, 255, 0.92)'
  ctx.font = `700 ${Math.round(w * 0.028)}px "Bricolage Grotesque", sans-serif`
  ctx.fillText('SAFE-SPEND', w * 0.935, h * 0.56)
  ctx.font = `500 ${Math.round(w * 0.016)}px "IBM Plex Mono", monospace`
  ctx.fillStyle = 'rgba(219, 234, 254, 0.78)'
  ctx.fillText('OFFLINE PWA · 2026', w * 0.935, h * 0.615)
  ctx.restore()
}

const drawTamiangFullBleed = (ctx, w, h, img) => {
  // Dramatic bright-crimson studio wall so ') (' outer edges read sharply against #000000
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.06, w * 0.5, h * 0.5, w * 0.78)
  bg.addColorStop(0, '#B9241B')
  bg.addColorStop(0.6, '#6E1410')
  bg.addColorStop(1, '#320909')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Monumental TAMIANG display word across the back
  ctx.save()
  ctx.fillStyle = 'rgba(255, 236, 226, 0.14)'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `800 ${Math.round(w * 0.18)}px "Bricolage Grotesque", sans-serif`
  ctx.fillText('TAMIANG', w * 0.5, h * 0.42)
  ctx.restore()

  // Wide edge-commanding keyboard render stage
  const kw = w * 0.84
  const kh = kw * (img && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 0.425)
  const clampedH = Math.min(h * 0.66, kh)
  const kx = (w - kw) * 0.5
  const ky = h * 0.44 - clampedH * 0.5

  ctx.save()
  ctx.translate(w * 0.5, ky + clampedH * 0.5)
  ctx.rotate(-0.022)
  ctx.translate(-w * 0.5, -(ky + clampedH * 0.5))

  ctx.shadowColor = 'rgba(0, 0, 0, 0.78)'
  ctx.shadowBlur = w * 0.06
  ctx.shadowOffsetY = h * 0.045
  ctx.fillStyle = '#180909'
  roundRectPath(ctx, kx - w * 0.012, ky - w * 0.012, kw + w * 0.024, clampedH + w * 0.024, w * 0.024)
  ctx.fill()
  ctx.shadowColor = 'transparent'

  roundRectPath(ctx, kx, ky, kw, clampedH, w * 0.018)
  ctx.save()
  ctx.clip()
  drawImageCover(ctx, img, kx, ky, kw, clampedH, 0.5)
  ctx.restore()

  ctx.strokeStyle = 'rgba(255, 226, 214, 0.28)'
  ctx.lineWidth = 2
  roundRectPath(ctx, kx, ky, kw, clampedH, w * 0.018)
  ctx.stroke()
  ctx.restore()
}

const drawKostHubFullBleed = (ctx, w, h, img) => {
  // Crisp full-bleed bright KostHub UI without heavy dark overlay (matches reel's bright card contrast!)
  ctx.fillStyle = '#F2F4F5'
  ctx.fillRect(0, 0, w, h)

  drawImageCover(ctx, img, 0, 0, w, h, 0.14)

  // Only a subtle bottom feather for white title/button contrast
  const vignette = ctx.createLinearGradient(0, h * 0.62, 0, h)
  vignette.addColorStop(0, 'rgba(9, 12, 11, 0)')
  vignette.addColorStop(1, 'rgba(9, 12, 11, 0.72)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, h * 0.62, w, h * 0.38)
}

const drawCampusCareCollage = (ctx, w, h, img) => {
  // Crisp alabaster/stone editorial contrast card matching the reel's white contrast plates (e.g. ECHO STUDIO)
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#F4F5F7')
  bg.addColorStop(1, '#DFE3EA')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Subtle architectural header hairlines
  ctx.strokeStyle = 'rgba(17, 18, 20, 0.08)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(w * 0.06, h * 0.14)
  ctx.lineTo(w * 0.94, h * 0.14)
  ctx.stroke()

  ctx.save()
  ctx.fillStyle = 'rgba(17, 18, 20, 0.56)'
  ctx.font = `500 ${Math.round(w * 0.0135)}px "IBM Plex Mono", monospace`
  ctx.textAlign = 'left'
  ctx.fillText('03 · CAMPUS INFRASTRUCTURE', w * 0.06, h * 0.105)
  ctx.textAlign = 'right'
  ctx.fillText('JSQR · LIVE SLA TRIAGE', w * 0.94, h * 0.105)
  ctx.restore()

  // Framed dark visual centerpiece floating over crisp light studio background
  const fx = w * 0.11
  const fy = h * 0.2
  const fw = w * 0.78
  const fh = h * 0.52
  ctx.save()
  ctx.shadowColor = 'rgba(17, 18, 20, 0.22)'
  ctx.shadowBlur = 36
  ctx.shadowOffsetY = 16
  ctx.fillStyle = '#0B101D'
  roundRectPath(ctx, fx, fy, fw, fh, w * 0.016)
  ctx.fill()
  ctx.shadowColor = 'transparent'

  roundRectPath(ctx, fx, fy, fw, fh, w * 0.016)
  ctx.save()
  ctx.clip()
  drawImageCover(ctx, img, fx, fy, fw, fh, 0.44)
  ctx.restore()
  ctx.strokeStyle = 'rgba(17, 18, 20, 0.16)'
  ctx.lineWidth = 2
  roundRectPath(ctx, fx, fy, fw, fh, w * 0.016)
  ctx.stroke()
  ctx.restore()

  const scrim = ctx.createLinearGradient(0, h * 0.68, 0, h)
  scrim.addColorStop(0, 'rgba(12, 14, 18, 0)')
  scrim.addColorStop(1, 'rgba(12, 14, 18, 0.52)')
  ctx.fillStyle = scrim
  ctx.fillRect(0, h * 0.68, w, h * 0.32)
}

const drawMyMusicFullBleed = (ctx, w, h, img) => {
  // Vibrant violet-to-obsidian stage so curved side wings stay crisp against #000000
  ctx.fillStyle = '#1E113A'
  ctx.fillRect(0, 0, w, h)

  ctx.save()
  ctx.globalAlpha = 0.76
  drawImageCover(ctx, img, 0, 0, w, h, 0.35)
  ctx.restore()

  const wash = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.1, w * 0.5, h * 0.45, w * 0.7)
  wash.addColorStop(0, 'rgba(167, 139, 250, 0.36)')
  wash.addColorStop(0.65, 'rgba(46, 16, 101, 0.48)')
  wash.addColorStop(1, 'rgba(20, 12, 42, 0.76)')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, w, h)

  // Center sleek square vinyl + protruding disc
  const sleeve = h * 0.56
  const sx = w * 0.5 - sleeve * 0.76
  const sy = h * 0.14
  const discR = sleeve * 0.48
  const discCx = sx + sleeve * 0.98
  const discCy = sy + sleeve * 0.5

  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.72)'
  ctx.shadowBlur = 42
  ctx.fillStyle = '#09090D'
  ctx.beginPath()
  ctx.arc(discCx, discCy, discR, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowColor = 'transparent'

  for (let r = discR * 0.4; r < discR * 0.95; r += 8) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(discCx, discCy, r, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.fillStyle = '#8B5CF6'
  ctx.beginPath()
  ctx.arc(discCx, discCy, discR * 0.27, 0, Math.PI * 2)
  ctx.fill()

  ctx.shadowColor = 'rgba(0,0,0,0.78)'
  ctx.shadowBlur = 44
  roundRectPath(ctx, sx, sy, sleeve, sleeve, 14)
  ctx.fill()
  ctx.shadowColor = 'transparent'

  roundRectPath(ctx, sx, sy, sleeve, sleeve, 14)
  ctx.save()
  ctx.clip()
  drawImageCover(ctx, img, sx, sy, sleeve, sleeve, 0.28)
  ctx.restore()
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'
  ctx.lineWidth = 2
  roundRectPath(ctx, sx, sy, sleeve, sleeve, 14)
  ctx.stroke()
  ctx.restore()
}

const drawNusaArchiveEditorial = (ctx, w, h, img) => {
  ctx.fillStyle = '#0D0B0E'
  ctx.fillRect(0, 0, w, h)

  // Real NusaArchive 3D Topeng Raja Naga landing hero fills the curved 3D screen cleanly
  drawImageCover(ctx, img, 0, 0, w, h, 0.5)

  // Subtle bottom dark feather so bottom HUD title integrates cleanly without obscuring the 3D mask
  const scrim = ctx.createLinearGradient(0, h * 0.58, 0, h)
  scrim.addColorStop(0, 'rgba(9, 9, 11, 0)')
  scrim.addColorStop(1, 'rgba(9, 9, 11, 0.84)')
  ctx.fillStyle = scrim
  ctx.fillRect(0, h * 0.58, w, h * 0.42)
}

const drawCardReferenceHud = (ctx, w, h, project) => {
  const title = (project?.short || 'PROJECT').toUpperCase()

  // Subtle bottom feather so white echo typography reads effortlessly over any cover brightness
  const veil = ctx.createLinearGradient(0, h * 0.72, 0, h)
  veil.addColorStop(0, 'rgba(6, 7, 10, 0)')
  veil.addColorStop(0.65, 'rgba(6, 7, 10, 0.36)')
  veil.addColorStop(1, 'rgba(6, 7, 10, 0.68)')
  ctx.fillStyle = veil
  ctx.fillRect(0, h * 0.72, w, h * 0.28)

  const titleY = h * 0.815
  const btnY = h * 0.908
  const fontSize = Math.round(w * 0.042)

  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `800 ${fontSize}px "Bricolage Grotesque", sans-serif`

  // Reference-matched double vertical echo trails behind crisp bold white display title
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)'
  ctx.fillText(title, w * 0.5, titleY - 11)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)'
  ctx.fillText(title, w * 0.5, titleY + 9)

  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)'
  ctx.shadowBlur = 18
  ctx.shadowOffsetY = 4
  ctx.fillStyle = 'rgba(255, 255, 255, 0.98)'
  ctx.fillText(title, w * 0.5, titleY)
  ctx.shadowColor = 'transparent'

  // Crisp pill button with soft echo shadow matching reference ("VIEW PROJECT ↗")
  const btnLabel = 'VIEW PROJECT  ↗'
  ctx.font = `600 ${Math.round(w * 0.0125)}px "IBM Plex Mono", monospace`
  const textW = ctx.measureText(btnLabel).width
  const bw = textW + w * 0.044
  const bh = h * 0.056
  const bx = w * 0.5 - bw * 0.5
  const by = btnY - bh * 0.5

  // Ghost echo outline just below button
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)'
  ctx.lineWidth = 1
  roundRectPath(ctx, bx, by + 5, bw, bh, bh * 0.5)
  ctx.stroke()

  ctx.fillStyle = 'rgba(10, 12, 16, 0.66)'
  roundRectPath(ctx, bx, by, bw, bh, bh * 0.5)
  ctx.fill()

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)'
  ctx.lineWidth = 1.5
  roundRectPath(ctx, bx, by, bw, bh, bh * 0.5)
  ctx.stroke()

  ctx.fillStyle = 'rgba(255, 255, 255, 0.98)'
  ctx.fillText(btnLabel, w * 0.5, btnY + 0.5)
  ctx.restore()
}

export function renderProjectCover(ctx, w, h, project, img) {
  const slug = project?.slug || 'moneytrackerv2'
  ctx.clearRect(0, 0, w, h)

  if (slug === 'moneytrackerv2') {
    drawMoneyTrackerFullBleed(ctx, w, h, img)
  } else if (slug === 'tamiang-keyboard') {
    drawTamiangFullBleed(ctx, w, h, img)
  } else if (slug === 'kosthub-web') {
    drawKostHubFullBleed(ctx, w, h, img)
  } else if (slug === 'campuscare') {
    drawCampusCareCollage(ctx, w, h, img)
  } else if (slug === 'my-music') {
    drawMyMusicFullBleed(ctx, w, h, img)
  } else {
    drawNusaArchiveEditorial(ctx, w, h, img)
  }

  drawCardReferenceHud(ctx, w, h, project)
}
