import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EDUCATION, WORK_EXPERIENCE } from '../../data/portfolio.js'

gsap.registerPlugin(ScrollTrigger)

const clamp01 = (v) => Math.max(0, Math.min(1, v))

function parseMilestoneMeta(period = '') {
  const years = period.match(/\d{4}/g) || []
  const isPresent = /present/i.test(period)
  const startYear = years.length ? parseInt(years[0], 10) : 2026
  const endYear = years.length ? parseInt(years[years.length - 1], 10) : startYear
  const displayYear = isPresent || endYear - startYear >= 2 ? String(startYear) : String(endYear)
  const sortOrder = startYear * 100 + (isPresent ? 50 : endYear % 100)
  return { displayYear, sortOrder, isPresent }
}

function createRoundedRectShape(w, h, r) {
  const s = new THREE.Shape()
  const hw = w * 0.5
  const hh = h * 0.5
  s.moveTo(-hw + r, -hh)
  s.lineTo(hw - r, -hh)
  s.quadraticCurveTo(hw, -hh, hw, -hh + r)
  s.lineTo(hw, hh - r)
  s.quadraticCurveTo(hw, hh, hw - r, hh)
  s.lineTo(-hw + r, hh)
  s.quadraticCurveTo(-hw, hh, -hw, hh - r)
  s.lineTo(-hw, -hh + r)
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh)
  return s
}

function createSlabFaceTexture(milestone, idx, total) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512)

    // Smoked obsidian-quartz sheen gradient
    const g = ctx.createLinearGradient(0, 0, 512, 512)
    g.addColorStop(0, 'rgba(38, 42, 52, 0.90)')
    g.addColorStop(0.45, 'rgba(17, 19, 25, 0.96)')
    g.addColorStop(1, 'rgba(10, 11, 16, 0.98)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 512)

    // Subtle studio reflection sweep across the top-left glass corner
    const sheen = ctx.createRadialGradient(90, 80, 12, 140, 140, 340)
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.11)')
    sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.02)')
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = sheen
    ctx.fillRect(0, 0, 512, 512)

    // Whisper-thin architectural corner crop brackets (no heavy full box)
    ctx.strokeStyle = 'rgba(244, 245, 247, 0.24)'
    ctx.lineWidth = 1.5
    const m = 34
    const arm = 22
    const drawCorner = (x, y, dx, dy) => {
      ctx.beginPath()
      ctx.moveTo(x + dx * arm, y)
      ctx.lineTo(x, y)
      ctx.lineTo(x, y + dy * arm)
      ctx.stroke()
    }
    drawCorner(m, m, 1, 1)
    drawCorner(512 - m, m, -1, 1)
    drawCorner(m, 512 - m, 1, -1)
    drawCorner(512 - m, 512 - m, -1, -1)

    // Delicate architectural coordinate & category top-left
    ctx.fillStyle = 'rgba(244, 245, 247, 0.50)'
    ctx.font = '400 18px "IBM Plex Mono", monospace'
    ctx.textBaseline = 'top'
    const numStr = `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
    ctx.fillText(`${numStr}  ${milestone.trackLabel}`, 54, 54)

    // Delicate subtle status mark top-right
    if (milestone.isPresent) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(450, 64, 5.5, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(450, 64, 2, 0, Math.PI * 2)
      ctx.fill()
    }

    // Thin hairline datum above sculptural year
    ctx.strokeStyle = 'rgba(244, 245, 247, 0.16)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(54, 294)
    ctx.lineTo(458, 294)
    ctx.stroke()

    // Etched role caption below datum
    ctx.fillStyle = 'rgba(244, 245, 247, 0.68)'
    ctx.font = '400 20px "Plus Jakarta Sans", sans-serif'
    ctx.textBaseline = 'top'
    const label = milestone.roleText.length > 28 ? `${milestone.roleText.slice(0, 27)}…` : milestone.roleText
    ctx.fillText(label, 54, 312)

    // Sculptural fine serif year bottom-left
    const yearGrad = ctx.createLinearGradient(0, 340, 0, 462)
    yearGrad.addColorStop(0, '#ffffff')
    yearGrad.addColorStop(1, 'rgba(244, 245, 247, 0.62)')
    ctx.fillStyle = yearGrad
    ctx.font = '300 124px "Cormorant Garamond", Georgia, serif'
    ctx.textBaseline = 'bottom'
    ctx.fillText(milestone.displayYear, 48, 468)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function ExperienceStudySection() {
  const sectionRef = useRef(null)
  const canvasHostRef = useRef(null)
  const topbarRef = useRef(null)
  const leftRef = useRef(null)
  const rightRef = useRef(null)
  const entryProgressRef = useRef(1)

  const [activeIndex, setActiveIndex] = useState(0)

  const visibleMilestones = useMemo(() => {
    const exp = WORK_EXPERIENCE.map((item) => {
      const meta = parseMilestoneMeta(item.period)
      return {
        ...item,
        ...meta,
        track: 'experience',
        trackLabel: 'Experience',
        roleText: typeof item.role === 'string' ? item.role : item.role.en,
        descText: typeof item.desc === 'string' ? item.desc : item.desc.en,
      }
    })

    const edu = EDUCATION.map((item) => {
      const meta = parseMilestoneMeta(item.period)
      return {
        ...item,
        ...meta,
        track: 'study',
        trackLabel: 'Study',
        roleText: typeof item.role === 'string' ? item.role : item.role.en,
        descText: typeof item.desc === 'string' ? item.desc : item.desc.en,
      }
    })

    return [...exp, ...edu].sort((a, b) => b.sortOrder - a.sortOrder)
  }, [])

  // Dynamic desktop scroll travel scales cleanly for any N milestones added later
  const sectionDesktopHeightVh = useMemo(
    () => Math.max(250, 175 + visibleMilestones.length * 28),
    [visibleMilestones.length]
  )

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        if (window.innerWidth > 900) {
          ScrollTrigger.create({
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.35,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = clamp01(self.progress)
              // First 18% unfolds 1 compressed cube into 4 floating glass strata while vault blades open
              const ep = clamp01(p / 0.18)
              const ease = ep * ep * (3 - 2 * ep)
              entryProgressRef.current = ease

              if (topbarRef.current) {
                topbarRef.current.style.transform = `translate3d(0, ${((1 - ease) * 18).toFixed(1)}px, 0)`
                topbarRef.current.style.opacity = String((0.25 + ease * 0.75).toFixed(3))
              }
              if (leftRef.current) {
                leftRef.current.style.transform = `scale(${(0.84 + ease * 0.16).toFixed(4)})`
                leftRef.current.style.opacity = String((0.35 + ease * 0.65).toFixed(3))
              }
              if (rightRef.current) {
                const clipRight = (1 - ease) * 44
                rightRef.current.style.transform = `translate3d(${((1 - ease) * 28).toFixed(1)}px, 0, 0)`
                rightRef.current.style.clipPath = ease < 0.99 ? `inset(0 ${clipRight.toFixed(1)}% 0 0)` : ''
                rightRef.current.style.opacity = String((0.25 + ease * 0.75).toFixed(3))
              }

              const milestoneP = clamp01((p - 0.18) / 0.82)
              const nextIdx = Math.min(
                visibleMilestones.length - 1,
                Math.max(0, Math.round(milestoneP * Math.max(visibleMilestones.length - 1, 0)))
              )
              setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx))
            },
          })
        }
      }, section)
      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [visibleMilestones.length])

  const safeIdx = Math.min(activeIndex, Math.max(visibleMilestones.length - 1, 0))
  const active = visibleMilestones[safeIdx] || visibleMilestones[0]
  const activeIdxRef = useRef(safeIdx)
  activeIdxRef.current = safeIdx

  const jumpToStation = (idx) => {
    const clamped = Math.max(0, Math.min(visibleMilestones.length - 1, idx))
    setActiveIndex(clamped)
    const section = sectionRef.current
    if (!section) return

    if (window.innerWidth > 900) {
      const vh = Math.max(window.innerHeight, 1)
      const travel = Math.max(section.offsetHeight - vh, 1)
      const milestoneP = visibleMilestones.length > 1 ? clamped / (visibleMilestones.length - 1) : 0
      const frac = 0.18 + milestoneP * 0.82
      const targetY = section.offsetTop + travel * Math.min(0.985, frac)
      if (window.__lenis) {
        window.__lenis.scrollTo(targetY, { duration: 0.72 })
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' })
      }
    }
  }
  const jumpRef = useRef(jumpToStation)
  jumpRef.current = jumpToStation

  // Mount Three.js 3D Stacked Architectural Strata Tower
  useEffect(() => {
    const section = sectionRef.current
    const host = canvasHostRef.current
    if (!section || !host || !visibleMilestones.length) return undefined

    let disposed = false
    const rect = host.getBoundingClientRect()
    if (!rect.width || !rect.height) return undefined

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
    } catch {
      return undefined
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(rect.width, rect.height, false)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04)
    scene.environment = envRT.texture
    scene.environmentIntensity = 0.85
    roomEnv.dispose()
    pmremGenerator.dispose()

    const camera = new THREE.PerspectiveCamera(36, rect.width / rect.height, 0.1, 40)
    camera.position.set(3.05, 2.05, 5.55)
    camera.lookAt(0.1, -0.04, 0)

    // 3-point architectural museum rig + roving specular focus light
    const ambient = new THREE.AmbientLight(0xdce2ee, 0.45)
    scene.add(ambient)
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3)
    keyLight.position.set(3.2, 5.8, 4.2)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight(0xc2ccdf, 1.55)
    rimLight.position.set(-4.6, 1.4, -3.2)
    scene.add(rimLight)
    const sweepLight = new THREE.PointLight(0xffffff, 3.0, 8.0, 1.5)
    sweepLight.position.set(2.2, 0.8, 2.6)
    scene.add(sweepLight)

    const towerGroup = new THREE.Group()
    scene.add(towerGroup)

    const count = visibleMilestones.length
    const stackStepY = count > 5 ? 0.44 : 0.56
    const totalHeight = Math.max(1.2, (count - 1) * stackStepY + 0.9)
    const rigBaseY = -((count - 1) * stackStepY) * 0.5 - 0.38
    const rigHeightScale = Math.max(1, (totalHeight + 0.58) / 2.94)

    // Lightweight immediate placeholder geometry (swapped seamlessly once Sculta GLB rig finishes loading)
    const placeholderGroup = new THREE.Group()
    towerGroup.add(placeholderGroup)

    const spineGeo = new THREE.CylinderGeometry(0.009, 0.009, totalHeight + 0.72, 16)
    const spineMat = new THREE.MeshBasicMaterial({ color: 0xf4f5f7, transparent: true, opacity: 0.22 })
    const spineMesh = new THREE.Mesh(spineGeo, spineMat)
    spineMesh.position.set(-0.98, 0, -0.98)
    placeholderGroup.add(spineMesh)

    const collarGeo = new THREE.TorusGeometry(0.052, 0.007, 12, 32)
    collarGeo.rotateX(Math.PI / 2)
    const collarMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 })
    const collarMesh = new THREE.Mesh(collarGeo, collarMat)
    collarMesh.position.set(-0.98, 0, -0.98)
    placeholderGroup.add(collarMesh)

    const baseRingGeo = new THREE.RingGeometry(1.48, 1.495, 72)
    baseRingGeo.rotateX(-Math.PI / 2)
    const baseRingMat = new THREE.MeshBasicMaterial({
      color: 0xf4f5f7,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
    })
    const baseRing = new THREE.Mesh(baseRingGeo, baseRingMat)
    baseRing.position.set(0, rigBaseY + 0.02, 0)
    placeholderGroup.add(baseRing)

    const innerRingGeo = new THREE.RingGeometry(1.12, 1.132, 64)
    innerRingGeo.rotateX(-Math.PI / 2)
    const innerRing = new THREE.Mesh(innerRingGeo, baseRingMat)
    innerRing.position.copy(baseRing.position)
    placeholderGroup.add(innerRing)

    // Sculta CAD precision hardware anchors (pedestal + threaded tension column + traveling optical collar)
    const gltfLoader = new GLTFLoader()
    const scultaRigGroup = new THREE.Group()
    scultaRigGroup.position.set(0, rigBaseY, 0)
    scultaRigGroup.scale.set(1, rigHeightScale, 1)
    towerGroup.add(scultaRigGroup)

    const collarAnchor = new THREE.Group()
    collarAnchor.position.set(-0.98, 0, -0.98)
    towerGroup.add(collarAnchor)

    let loadedRigRoot = null
    let loadedCollarRoot = null

    gltfLoader.load('/models/strata-datum-rig.glb', (gltf) => {
      if (disposed) return
      loadedRigRoot = gltf.scene
      loadedRigRoot.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.envMapIntensity = 1.25
        }
      })
      scultaRigGroup.add(loadedRigRoot)
      spineMesh.visible = false
      baseRing.visible = false
      innerRing.visible = false
    })

    gltfLoader.load('/models/strata-collar.glb', (gltf) => {
      if (disposed) return
      loadedCollarRoot = gltf.scene
      loadedCollarRoot.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.envMapIntensity = 1.35
        }
      })
      collarAnchor.add(loadedCollarRoot)
      collarMesh.visible = false
    })

    // Shared smoked obsidian-quartz slab geometry
    const slabShape = createRoundedRectShape(2.1, 2.1, 0.16)
    const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.088,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.022,
      bevelSegments: 4,
    })
    slabGeo.rotateX(-Math.PI / 2)
    slabGeo.center()

    // Smooth continuous perimeter contour curve (eliminates jagged bevel triangle edges)
    const contourPts = createRoundedRectShape(2.132, 2.132, 0.172)
      .getPoints(96)
      .map((pt) => new THREE.Vector3(pt.x, 0, -pt.y))
    const contourGeo = new THREE.BufferGeometry().setFromPoints(contourPts)
    const facePlateGeo = new THREE.PlaneGeometry(1.94, 1.94)
    facePlateGeo.rotateX(-Math.PI / 2)

    const slabs = visibleMilestones.map((m, idx) => {
      // Index 0 (2026 newest) sits at TOP (+Y); oldest sits at BOTTOM (-Y) foundation
      const baseY = ((count - 1) * 0.5 - idx) * stackStepY
      const holder = new THREE.Group()
      holder.position.set(0, baseY, 0)

      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: 0x101218,
        metalness: 0.44,
        roughness: 0.19,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
        reflectivity: 0.92,
        transparent: true,
        opacity: 0.72,
      })
      const bodyMesh = new THREE.Mesh(slabGeo, bodyMat)
      holder.add(bodyMesh)

      const rimMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.22,
      })
      const topContour = new THREE.LineLoop(contourGeo, rimMat)
      topContour.position.y = 0.066
      holder.add(topContour)

      const faceTex = createSlabFaceTexture(m, idx, count)
      const faceMat = new THREE.MeshBasicMaterial({
        map: faceTex,
        transparent: true,
        opacity: 0.3,
      })
      const faceMesh = new THREE.Mesh(facePlateGeo, faceMat)
      faceMesh.position.y = 0.068
      holder.add(faceMesh)

      towerGroup.add(holder)
      return {
        idx,
        baseY,
        holder,
        bodyMesh,
        bodyMat,
        rimMat,
        faceTex,
        faceMat,
      }
    })

    // Subtle spatial architectural dust particles
    const dustCount = 85
    const dustPos = new Float32Array(dustCount * 3)
    for (let i = 0; i < dustCount; i += 1) {
      dustPos[i * 3] = (Math.random() - 0.5) * 5.2
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 3.8
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4.2
    }
    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
    const dustMat = new THREE.PointsMaterial({ color: 0xf4f5f7, size: 0.017, transparent: true, opacity: 0.2 })
    const dust = new THREE.Points(dustGeo, dustMat)
    scene.add(dust)

    // Subtle bounded hover tilt inside canvas only + direct slab click (locked upright 3/4 view)
    const raycaster = new THREE.Raycaster()
    let pointerX = 0
    let pointerY = 0

    const onPointerMove = (e) => {
      const r = host.getBoundingClientRect()
      if (!r.width || !r.height) return
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1)
      pointerX = Math.max(-1, Math.min(1, nx))
      pointerY = Math.max(-1, Math.min(1, ny))
    }

    const onPointerLeave = () => {
      pointerX = 0
      pointerY = 0
    }

    const onCanvasClick = (e) => {
      const r = host.getBoundingClientRect()
      if (!r.width || !r.height) return
      const ndc = new THREE.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -(((e.clientY - r.top) / r.height) * 2 - 1)
      )
      raycaster.setFromCamera(ndc, camera)
      const hits = raycaster.intersectObjects(slabs.map((s) => s.bodyMesh), false)
      if (hits.length > 0) {
        const hitSlab = slabs.find((s) => s.bodyMesh === hits[0].object)
        if (hitSlab) {
          jumpRef.current(hitSlab.idx)
        }
      }
    }

    const onResize = () => {
      const r = host.getBoundingClientRect()
      if (!r.width || !r.height) return
      camera.aspect = r.width / r.height
      const isNarrow = r.width < 520
      camera.fov = isNarrow ? 43 : 36
      camera.position.set(isNarrow ? 3.25 : 3.05, isNarrow ? 2.15 : 2.05, isNarrow ? 6.15 : 5.55)
      camera.lookAt(0.1, -0.04, 0)
      camera.updateProjectionMatrix()
      renderer.setSize(r.width, r.height, false)
    }
    onResize()

    host.addEventListener('click', onCanvasClick)
    host.addEventListener('pointermove', onPointerMove, { passive: true })
    host.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('resize', onResize)

    let inView = true
    let raf = 0
    let prevMs = performance.now()
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    const animate = (now) => {
      if (disposed || !inView) {
        raf = 0
        return
      }
      raf = requestAnimationFrame(animate)

      const dt = Math.min(Math.max((now - prevMs) / 1000, 0.008), 0.1)
      prevMs = now
      const t = now * 0.001
      const blend = 1 - Math.exp(-8 * dt)
      const curIdx = activeIdxRef.current

      const ep = reducedMotion || window.innerWidth <= 900 ? 1 : entryProgressRef.current
      const stackSpread = 0.24 + ep * 0.76
      // Strictly clamped micro-parallax so the sculpture never flips, tilts wildly, or faces away
      const targetTowerX = reducedMotion ? 0 : -pointerY * 0.035
      const targetTowerY = reducedMotion ? 0 : pointerX * 0.055 + Math.sin(t * 0.35) * 0.025
      towerGroup.rotation.x += (targetTowerX - towerGroup.rotation.x) * blend
      towerGroup.rotation.y += (targetTowerY - towerGroup.rotation.y) * blend

      const activeSlab = slabs[curIdx]
      if (activeSlab) {
        const lightTargetY = activeSlab.baseY * stackSpread + 0.35
        sweepLight.position.y += (lightTargetY - sweepLight.position.y) * blend
        sweepLight.position.x += (2.1 + pointerX * 0.8 - sweepLight.position.x) * blend
        const nextCollarY = collarMesh.position.y + (activeSlab.baseY * stackSpread - collarMesh.position.y) * blend
        collarMesh.position.y = nextCollarY
        collarAnchor.position.y = nextCollarY
      }

      // Smoothly pull the active strata slab forward, brighten smooth contour & reveal top etching
      for (let i = 0; i < slabs.length; i += 1) {
        const s = slabs[i]
        const isFocus = i === curIdx
        const dist = i - curIdx

        const targetZ = isFocus ? 0.58 * ep : -Math.abs(dist) * 0.04
        const targetX = isFocus ? 0.38 * ep : 0
        const targetY = s.baseY * stackSpread + (isFocus ? 0.04 : dist * -0.045)
        const targetRotY = isFocus ? 0.15 : 0
        const targetRotZ = isFocus ? -0.035 : 0

        s.holder.position.x += (targetX - s.holder.position.x) * blend
        s.holder.position.y += (targetY - s.holder.position.y) * blend
        s.holder.position.z += (targetZ - s.holder.position.z) * blend
        s.holder.rotation.y += (targetRotY - s.holder.rotation.y) * blend
        s.holder.rotation.z += (targetRotZ - s.holder.rotation.z) * blend

        const targetBodyOp = isFocus ? 0.94 : 0.38
        const targetRimOp = isFocus ? 0.82 : 0.14
        const targetFaceOp = isFocus ? 1.0 : 0.15
        s.bodyMat.opacity += (targetBodyOp - s.bodyMat.opacity) * blend
        s.rimMat.opacity += (targetRimOp - s.rimMat.opacity) * blend
        s.faceMat.opacity += (targetFaceOp - s.faceMat.opacity) * blend
      }

      if (!reducedMotion) {
        dust.rotation.y = t * 0.03 + pointerX * 0.06
      }

      renderer.render(scene, camera)
    }

    const startLoop = () => {
      if (!raf && !disposed && inView) {
        prevMs = performance.now()
        raf = requestAnimationFrame(animate)
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting)
        if (inView) startLoop()
      },
      { rootMargin: '200px 0px' }
    )
    observer.observe(section)
    startLoop()

    return () => {
      disposed = true
      observer.disconnect()
      cancelAnimationFrame(raf)
      host.removeEventListener('click', onCanvasClick)
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('resize', onResize)
      const disposeTree = (root) => {
        if (!root) return
        root.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose()
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
            else obj.material.dispose()
          }
        })
      }
      disposeTree(loadedRigRoot)
      disposeTree(loadedCollarRoot)
      envRT.dispose()
      spineGeo.dispose()
      spineMat.dispose()
      collarGeo.dispose()
      collarMat.dispose()
      baseRingGeo.dispose()
      innerRingGeo.dispose()
      baseRingMat.dispose()
      slabGeo.dispose()
      contourGeo.dispose()
      facePlateGeo.dispose()
      dustGeo.dispose()
      dustMat.dispose()
      slabs.forEach((s) => {
        s.bodyMat.dispose()
        s.rimMat.dispose()
        s.faceTex.dispose()
        s.faceMat.dispose()
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [visibleMilestones])

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="g-journey-section g-dark"
      style={{ '--journey-h': `${sectionDesktopHeightVh}vh` }}
    >
      <div className="g-journey-portal-shell">
        <div className="g-j3d-sticky">
          {/* Top Header Strip */}
          <header ref={topbarRef} className="g-j3d-topbar">
            <h2 className="g-j3d-section-title">Experience &amp; Study</h2>
          </header>

          {/* Split Stage: Left Interactive 3D Strata Tower | Right Year & Explanation */}
          <div className="g-j3d-grid">
            <div ref={leftRef} className="g-j3d-left">
              <div className="g-j3d-aura" aria-hidden="true" />
              <div ref={canvasHostRef} className="g-j3d-canvas-host" data-cursor="view" />
            </div>

            <div ref={rightRef} className="g-j3d-right">
              {active && (
                <article key={active.id} className="g-j3d-detail">
                  <div className="g-j3d-year-band">
                    <span className="g-j3d-active-year">{active.displayYear}</span>
                    <span className="g-j3d-meta">
                      {active.trackLabel} — {active.period}
                    </span>
                  </div>

                  <div className="g-j3d-hairline" aria-hidden="true" />

                  <div className="g-j3d-copy-block">
                    <h3 className="g-j3d-role">{active.roleText}</h3>
                    <p className="g-j3d-place">{active.place}</p>
                    <p className="g-j3d-desc">{active.descText}</p>
                  </div>
                </article>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
