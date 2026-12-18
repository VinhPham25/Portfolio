"use client"

import { useEffect, useRef } from "react"
import type React from "react"
import { detectWebGL } from "@/lib/capabilities"

// Scroll window (fraction of the pinned stretch) in which the name slides and the brain glides right.
// Must match HERO_SLIDE in components/cloud/cloud-canvas.tsx.
const SLIDE = [0.3, 0.75] as const
// Where the name sits at first: 0 is flush with the left edge of the page content (the header name), 1 is centered.
const NAME_CENTER = 0

// Publishes --hs (the name's slide) and --name-shift.
// The hero is pinned for a stretch of scrolling. Progress through that stretch is published as --hp (0 to 1)
// and the CSS in globals.css reveals the name, the statement, and the buttons one after another.
// Without motion or WebGL (or on small screens) nothing is pinned and everything is visible at once.
// Layers also drift slightly with the pointer, each by its own amount.
export function HeroMotion({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return
    const html = document.documentElement
    // Without a brain to wait for, show everything straight away.
    if (!detectWebGL()) {
      delete html.dataset.hero
      return
    }
    const layers = [...root.querySelectorAll<HTMLElement>("[data-depth]")]
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let raf = 0
    const publish = () => {
      raf = 0
      const run = root.offsetHeight - window.innerHeight
      const p = html.dataset.hero === "pinned" && run > 0 ? Math.min(1, Math.max(0, window.scrollY / run)) : 1
      root.style.setProperty("--hp", p.toFixed(4))
      // The name starts centered and slides left in step with the brain gliding right (same window as the canvas).
      const a = Math.min(1, Math.max(0, (p - SLIDE[0]) / (SLIDE[1] - SLIDE[0])))
      root.style.setProperty("--hs", (a * a * (3 - 2 * a)).toFixed(4))
      // The rest of the hero text appears all at once (a timed sweep, not tied to scroll) when the slide is nearly done.
      const on = a > 0.8
      if (on !== ("text" in root.dataset)) {
        if (on) root.dataset.text = ""
        else delete root.dataset.text
      }
    }
    // How far the name must move to sit a little left of the middle of the hero.
    const name = root.querySelector<HTMLElement>(".hero-name")
    const center = () => {
      if (!name) return
      const range = document.createRange()
      range.selectNodeContents(name)
      const w = range.getBoundingClientRect().width
      // The big letters have a little empty space before the first stroke; pull the name left by that much so the
      // visible edge of the "V" lines up with the header name.
      const cs = getComputedStyle(name)
      const ctx = document.createElement("canvas").getContext("2d")
      let ink = 0
      if (ctx) {
        ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
        ink = Math.max(0, -ctx.measureText((name.textContent ?? "").trim()).actualBoundingBoxLeft)
      }
      root.style.setProperty("--name-shift", `${(Math.max(0, ((name.clientWidth - w) / 2) * NAME_CENTER) - ink).toFixed(1)}px`)
      // ...and how far down, to sit at the bottom of the hero (where the buttons end) until the text comes in.
      const last = root.querySelector<HTMLElement>(".hero-text")
      if (last) {
        const drop = last.offsetTop + last.offsetHeight - (name.offsetTop + name.offsetHeight)
        root.style.setProperty("--name-drop", `${Math.max(0, drop)}px`)
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(publish)
    }
    const onResize = () => {
      center()
      onScroll()
    }
    const onMove = (e: PointerEvent) => {
      if (reduced) return
      const nx = e.clientX / window.innerWidth - 0.5
      const ny = e.clientY / window.innerHeight - 0.5
      for (const el of layers) {
        const d = Number(el.dataset.depth)
        el.style.transform = `translate3d(${(-nx * d).toFixed(1)}px, ${(-ny * d * 0.6).toFixed(1)}px, 0)`
      }
    }
    // Tabbing to a hidden button would otherwise leave it invisible: jump to the end of the stretch.
    const onFocus = () => {
      const run = root.offsetHeight - window.innerHeight
      if (html.dataset.hero === "pinned" && run > 0 && window.scrollY < run * 0.85) window.scrollTo(0, run * 0.9)
    }

    // If the brain never starts (for example the 3D canvas fails), show the name anyway.
    const failsafe = window.setTimeout(() => {
      if (name && !("scribed" in name.dataset)) name.dataset.scribed = ""
    }, 9000)

    center()
    document.fonts?.ready.then(center)
    publish()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onResize)
    window.addEventListener("pointermove", onMove, { passive: true })
    root.addEventListener("focusin", onFocus)
    return () => {
      window.clearTimeout(failsafe)
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("pointermove", onMove)
      root.removeEventListener("focusin", onFocus)
    }
  }, [])

  return (
    <section ref={ref} id="top" aria-labelledby="hero-heading" className={`hero ${className}`}>
      {children}
    </section>
  )
}
