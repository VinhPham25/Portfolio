// Where the letters of a piece of text fall on screen, as points in CSS pixels.
// The text is drawn to a small canvas with the element's own font, size and letter spacing, placed where the
// browser put it, so dots flown to these points spell the same word the page shows. Single lines only.

export type GlyphSample = {
  /** x, y pairs in viewport CSS pixels at the moment of sampling */
  pts: Float32Array
  /** text box at the moment of sampling, used to follow the text as it scrolls or slides */
  left: number
  top: number
  width: number
  height: number
}

export function textBox(el: HTMLElement): DOMRect {
  const range = document.createRange()
  range.selectNodeContents(el)
  return range.getBoundingClientRect()
}

export function sampleGlyphs(el: HTMLElement, step = 2): GlyphSample | null {
  const text = (el.textContent ?? "").trim()
  if (!text) return null
  const box = textBox(el)
  if (box.width === 0) return null
  const cs = getComputedStyle(el)
  const scale = 2 // draw at 2x so thin strokes still sample cleanly
  const pad = 8
  const canvas = document.createElement("canvas")
  canvas.width = Math.ceil((box.width + pad * 2) * scale)
  canvas.height = Math.ceil((box.height + pad * 2) * scale)
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return null
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
  if ("letterSpacing" in ctx) ctx.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing
  ctx.fillStyle = "white"
  ctx.textBaseline = "alphabetic"
  const m = ctx.measureText(text)
  // If the text is drawn scaled (a CSS transform), match the size the reader sees.
  const fit = m.width > 0 ? Math.min(1.5, Math.max(0.5, box.width / m.width)) : 1
  ctx.scale(scale * fit, scale * fit)
  // An inline box's content area starts at the font's ascent above the baseline.
  ctx.fillText(text, pad / fit, (pad + m.fontBoundingBoxAscent * fit) / fit)
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const pts: number[] = []
  const s = Math.max(1, Math.round(step * scale))
  for (let y = 0; y < height; y += s) {
    for (let x = 0; x < width; x += s) {
      if (data[(y * width + x) * 4 + 3] > 140) pts.push(box.left + x / scale - pad, box.top + y / scale - pad)
    }
  }
  return { pts: new Float32Array(pts), left: box.left, top: box.top, width: box.width, height: box.height }
}

// A picture as dots: brighter pixels get more dots, so the dots form a halftone of the image.
export function sampleImage(img: HTMLImageElement, target = 3200): GlyphSample | null {
  if (!img.complete || img.naturalWidth === 0) return null
  const box = img.getBoundingClientRect()
  if (box.width === 0) return null
  const w = Math.round(box.width)
  const h = Math.round(box.height)
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return null
  ctx.drawImage(img, 0, 0, w, h)
  let data: Uint8ClampedArray
  try {
    data = ctx.getImageData(0, 0, w, h).data
  } catch {
    return null // a cross-origin image cannot be read
  }
  const weights: number[] = []
  const cells: number[] = []
  let total = 0
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const k = (y * w + x) * 4
      const lum = (0.2126 * data[k] + 0.7152 * data[k + 1] + 0.0722 * data[k + 2]) / 255
      const wt = Math.pow(lum, 1.4)
      weights.push(wt)
      cells.push(x, y)
      total += wt
    }
  }
  const pts: number[] = []
  const scale = target / Math.max(total, 1)
  for (let i = 0; i < weights.length; i++) {
    if (Math.random() < weights[i] * scale) pts.push(box.left + cells[i * 2] + Math.random() * 2, box.top + cells[i * 2 + 1] + Math.random() * 2)
  }
  return { pts: new Float32Array(pts), left: box.left, top: box.top, width: box.width, height: box.height }
}
