/** Shared panel layout metrics (used by ArcGallery and the Work scroll-particle overlay). */
export function arcLayout(W, H, ratio = 1.32) {
  const phone = W < 640
  const upright = !phone && W < 1024 && H > W
  const w = phone
    ? Math.min(W * 0.82, 390)
    : upright
      ? Math.min(W * 0.68, 560)
      : Math.min(W * 0.4, 560, H * 0.74 * ratio)
  const h = w / ratio
  const gap = phone ? 14 : upright ? 18 : 22
  return { w, h, gap, step: w + gap }
}
