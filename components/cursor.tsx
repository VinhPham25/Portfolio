"use client"

import { useEffect, useRef } from "react"

const INTERACTIVE = "a[href], button, [role='button'], summary, [data-system-trigger]"

// A small dot at the pointer with a ring that trails it and grows slightly over anything clickable.
// Mouse and trackpad only: touch screens keep their normal behavior. The system cursor is hidden
// only after the first real pointer move, so nothing is ever left without a cursor.
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const root = document.documentElement
    const target = { x: -100, y: -100 }
    const ringPos = { x: -100, y: -100 }
    let raf = 0
    let hot = false
    let seen = false

    const draw = () => {
      raf = 0
      const k = reduced ? 1 : 0.2
      ringPos.x += (target.x - ringPos.x) * k
      ringPos.y += (target.y - ringPos.y) * k
      dot.current?.style.setProperty("transform", `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`)
      ring.current?.style.setProperty(
        "transform",
        `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${hot ? 1.25 : 1})`,
      )
      if (Math.abs(target.x - ringPos.x) + Math.abs(target.y - ringPos.y) > 0.3) raf = requestAnimationFrame(draw)
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      if (!seen) {
        seen = true
        ringPos.x = e.clientX
        ringPos.y = e.clientY
        root.classList.add("custom-cursor")
        dot.current?.style.setProperty("opacity", "1")
        ring.current?.style.setProperty("opacity", "1")
      }
      target.x = e.clientX
      target.y = e.clientY
      const el = e.target instanceof Element ? e.target : null
      const next = Boolean(el?.closest(INTERACTIVE))
      if (next !== hot) {
        hot = next
      }
      kick()
    }
    const onLeave = () => {
      dot.current?.style.setProperty("opacity", "0")
      ring.current?.style.setProperty("opacity", "0")
      seen = false
      root.classList.remove("custom-cursor")
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      cancelAnimationFrame(raf)
      root.classList.remove("custom-cursor")
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50">
      <div ref={ring} className="cursor-ring absolute top-0 left-0 h-8 w-8 opacity-0" />
      <div ref={dot} className="cursor-dot absolute top-0 left-0 h-1.5 w-1.5 opacity-0" />
    </div>
  )
}
