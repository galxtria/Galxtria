/** Shared panel layout metrics (used by ArcGallery and the Work scroll-particle overlay). */
export function arcLayout(W, H, ratio = 1.32) {
  const phone = W < 640
  const upright = !phone && W < 1024 && H > W
  const gap = phone ? 14 : upright ? 18 : 22
  // Desktop: exactly 3 cards fit the full-bleed viewport with ~11px side
  // margin; the next repeated card starts just outside the edges, so nothing
  // is clipped at rest.
  const w = phone
    ? Math.min(W * 0.82, 360)
    : upright
      ? Math.min(W * 0.72, 560)
      : Math.min(W / 3 - gap, H * 0.74 * ratio)
  const h = w / ratio
  return { w, h, gap, step: w + gap }
}
