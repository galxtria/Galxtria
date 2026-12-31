import { useEffect, useRef } from 'react'
import { renderProjectCover } from '../../utils/projectCoverRenderer.js'

export function LiveCoverCanvas({ project, className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !project) return undefined

    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let cancelled = false
    const img = new Image()
    const drawStatic = () => {
      if (cancelled) return
      renderProjectCover(ctx, canvas.width, canvas.height, project, img)
    }

    img.onload = drawStatic
    img.src = project.shot
    drawStatic()
    document.fonts?.ready?.then(drawStatic)

    return () => {
      cancelled = true
    }
  }, [project])

  return (
    <canvas
      ref={canvasRef}
      width={1280}
      height={720}
      className={className}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  )
}
