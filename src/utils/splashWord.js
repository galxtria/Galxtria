// Titik-titik piksel tulisan GALXTRIA dari splash screen, dipakai sebagai
// posisi awal partikel hero supaya transisinya menyambung mulus.
export const splashWord = {
  points: null,
  width: 0,
  height: 0,
}

const listeners = new Set()

export function onSplashWord(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function setSplashWord(points, width, height) {
  splashWord.points = points
  splashWord.width = width
  splashWord.height = height
  for (const fn of listeners) fn()
}
