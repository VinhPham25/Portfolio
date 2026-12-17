"use client"

import { useEffect, useRef } from "react"
import type React from "react"
import { detectWebGL } from "@/lib/capabilities"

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
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(publish)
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
      if (!html.style.getPropertyValue("--intro")) html.style.setProperty("--intro", "1")
    }, 9000)

    publish()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    window.addEventListener("pointermove", onMove, { passive: true })
    root.addEventListener("focusin", onFocus)
    return () => {
      window.clearTimeout(failsafe)
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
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
