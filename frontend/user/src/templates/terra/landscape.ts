// Only the palette repeats. Each product gets its own skyline, waterline and trees.
const palettes = [
  ['#bed7d4', '#f0f4e8', '#103f3d', '#153933'],
  ['#101e35', '#758aa5', '#0a1727', '#f3f8ff'],
  ['#edbb96', '#fff0d9', '#77402e', '#55321f'],
  ['#b9c6d5', '#f2f2f2', '#24354b', '#1e3148'],
  ['#dcd7e9', '#faf1f7', '#453c63', '#392949'],
  ['#112626', '#799896', '#09252a', '#eefbf6'],
  ['#e8d2ab', '#fff7e0', '#655039', '#50401c'],
  ['#cedcef', '#e5f6fa', '#244d72', '#183353'],
] as const

export function landscape(id: number | string) {
  const seed = Math.max(1, Number(id) || 1)
  const index = (seed - 1) % palettes.length
  const [sky, fog, ink, text] = palettes[index] ?? palettes[0]
  const night = index === 1 || index === 5
  const lake = index === 1 || index === 2 || index === 6

  function draw(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { width: w, height: h } = canvas
    let state = Math.imul(seed, 0x9e3779b1)
    const rand = () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0
      return state / 4294967296
    }
    const color = (top: string, bottom: string, from: number, to: number) => {
      const gradient = ctx.createLinearGradient(0, h * from, 0, h * to)
      gradient.addColorStop(0, top)
      gradient.addColorStop(1, bottom)
      return gradient
    }

    ctx.fillStyle = color(sky, fog, 0, .75)
    ctx.fillRect(0, 0, w, h)
    const sunX = (.72 + rand() * .17) * w
    const sunY = (.23 + rand() * .18) * h
    const radius = (night ? .055 : .06 + rand() * .07) * h
    ctx.fillStyle = '#fffbe6'
    if (night) {
      for (let i = 0; i < 240; i++) {
        ctx.globalAlpha = rand() * .8
        ctx.fillRect(rand() * w, rand() * h * .58, 1.4, 1.4)
      }
    }
    ctx.globalAlpha = .93
    ctx.beginPath()
    ctx.arc(sunX, sunY, radius, 0, Math.PI * 2)
    ctx.fill()
    if (night) {
      ctx.fillStyle = color(sky, fog, 0, .75)
      ctx.beginPath()
      ctx.arc(sunX - radius * .48, sunY - radius * .26, radius, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    // Fractal midpoint displacement, with finer ridges in the distance.
    const edge = new Float32Array(w + 1)
    const horizon = Math.round(h * (.73 + rand() * .07))
    for (let layer = 0; layer < 6; layer++) {
      const peak = Math.round(w * (.63 + rand() * .32))
      const base = (lake ? .53 + .045 * layer : .56 + .088 * layer) * h
      edge[0] = base + rand() * h * .11
      edge[peak] = base - h * (.07 + rand() * .2)
      edge[w] = base - h * rand() * .21
      function divide(left: number, right: number, scale: number) {
        if (right - left < 2) return
        const mid = (left + right) >> 1
        edge[mid] = (edge[left]! + edge[right]!) / 2 + (rand() - .5) * scale
        divide(left, mid, scale * .6)
        divide(mid, right, scale * .6)
      }
      divide(0, peak, h * .24)
      divide(peak, w, h * .21)
      ctx.fillStyle = color(ink, fog, base / h - .15, base / h + .1)
      ctx.globalAlpha = .24 + layer * .115
      ctx.beginPath()
      ctx.moveTo(0, h)
      for (let x = 0; x <= w; x++) ctx.lineTo(x, edge[x]!)
      ctx.lineTo(w, h)
      ctx.fill()
      ctx.globalAlpha = 1
    }

    if (lake) {
      // Mirror the peaks and break up the reflection with ripples.
      ctx.save()
      ctx.translate(0, horizon * 2)
      ctx.scale(1, -1)
      ctx.drawImage(canvas, 0, horizon * 2 - h, w, h - horizon, 0, horizon * 2 - h, w, h - horizon)
      ctx.restore()
      ctx.fillStyle = fog
      ctx.globalAlpha = .24
      ctx.fillRect(0, horizon, w, h - horizon)
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rand() < .25 ? ink : '#fffbe6'
        ctx.globalAlpha = rand() * .32
        ctx.fillRect(rand() * w, horizon + rand() * (h - horizon), 4 + rand() * 95, 1.2)
      }
    } else {
      // A closer, darker tree line.
      ctx.fillStyle = ink
      ctx.beginPath()
      for (let x = 0; x < w; x += 2) {
        const y = edge[x]! + h * .1
        const height = (rand() ** 3 + .08) * h * (.04 + .18 * (x / w) ** 3)
        ctx.moveTo(x, y - height)
        ctx.lineTo(x - height * .15, y + 5)
        ctx.lineTo(x - 2, y + 5)
        ctx.lineTo(x - 2, h)
        ctx.lineTo(x + 2, h)
        ctx.lineTo(x + 2, y + 5)
        ctx.lineTo(x + height * .15, y + 5)
        ctx.closePath()
      }
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  return { sky, text, draw }
}
