"use client"

import { useEffect, useRef } from "react"

// The header's bottom edge as an oscilloscope trace: the signal is drawn from the left edge up to how far down
// the page you are, with a spike at the start of each section and a bright head in that section's color.
// It moves only while you scroll (and briefly after), so an idle page costs nothing.
const SECTIONS = [
  { id: "industry", color: "--region-0" },
  { id: "research", color: "--region-4" },
  { id: "projects", color: "--region-2" },
  { id: "education", color: "--region-3" },
  { id: "about", color: "--region-about" },
  { id: "contact", color: "--color-flow" },
] as const

const H = 28 // canvas height in CSS px; the trace's baseline sits on the header's bottom edge, in the middle

export function ScopeLine() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const root = getComputedStyle(document.documentElement)
    const token = (name: string) => root.getPropertyValue(name).trim() || "white"
    const line = token("--color-signal")
    const colors = SECTIONS.map((s) => token(s.color))

    let W = 0
    let dpr = 1
    let ticks: number[] = [] // scroll position where each section starts
    let maxScroll = 1
    const measure = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = window.innerWidth
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      ticks = SECTIONS.map((s) => {
        const el = document.getElementById(s.id)
        return el ? el.getBoundingClientRect().top + window.scrollY - 64 : Infinity
      })
    }

    let raf = 0
    let liveUntil = 0
    let headX = 0
    const draw = (now: number) => {
      raf = 0
      const y = window.scrollY
      const target = (Math.min(y, maxScroll) / maxScroll) * W
      // The head eases toward the scroll position, so the trace is drawn rather than jumping.
      headX = reduced ? target : headX + (target - headX) * 0.18
      const t = reduced ? 0 : now / 1000
      const mid = H / 2
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)

      const spikeXs = ticks.filter((v) => v <= maxScroll).map((v) => (v / maxScroll) * W)
      const signal = (x: number) => {
        // Low noise that drifts while the page moves...
        let v = 0.9 * Math.sin(x * 0.045 + t * 3.1) + 0.5 * Math.sin(x * 0.13 - t * 5.3)
        // ...and a heartbeat-like spike where each section starts.
        for (const sx of spikeXs) {
          const dx = x - sx
          v += -9 * Math.exp(-(dx * dx) / 6) + 3 * Math.exp(-((dx - 4) * (dx - 4)) / 5) + 2 * Math.exp(-((dx + 4) * (dx + 4)) / 5)
        }
        return mid + v
      }

      if (headX > 1) {
        const grad = ctx.createLinearGradient(0, 0, headX, 0)
        grad.addColorStop(0, "transparent")
        grad.addColorStop(Math.max(0, 1 - 260 / headX), line)
        grad.addColorStop(1, line)
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.25
        ctx.globalAlpha = 0.7
        ctx.beginPath()
        ctx.moveTo(0, signal(0))
        for (let x = 2; x <= headX; x += 2) ctx.lineTo(x, signal(x))
        ctx.stroke()
      }

      // Head: a dot in the color of the section you are in.
      let idx = -1
      ticks.forEach((v, i) => {
        if (y + window.innerHeight * 0.4 >= v) idx = i
      })
      ctx.globalAlpha = 1
      ctx.fillStyle = idx >= 0 ? colors[idx] : line
      ctx.shadowColor = ctx.fillStyle
      ctx.shadowBlur = 10
      ctx.beginPath()
      ctx.arc(Math.max(3, headX), signal(headX), 2.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0

      if (!reduced && (now < liveUntil || Math.abs(target - headX) > 0.5)) raf = requestAnimationFrame(draw)
    }
    const wake = () => {
      liveUntil = performance.now() + 1400
      if (!raf) raf = requestAnimationFrame(draw)
    }

    measure()
    wake()
    const ro = new ResizeObserver(() => {
      measure()
      wake()
    })
    ro.observe(document.body)
    window.addEventListener("scroll", wake, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener("scroll", wake)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 z-50 w-full"
      style={{ top: 64 - H / 2, height: H }}
    />
  )
}
