"use client"

import { useEffect, useRef, useState } from "react"
import type React from "react"

type Props = {
  children: React.ReactNode
  className?: string
  /** Milliseconds before the entrance starts, for staggering siblings. */
  delay?: number
  /** Where the element comes in from. */
  from?: "below" | "left" | "right"
}

const OFFSET = { below: "translate3d(0, 56px, 0)", left: "translate3d(-40px, 0, 0)", right: "translate3d(40px, 0, 0)" }

// Slides and fades an element in the first time it scrolls into view. Content stays visible
// if JavaScript is off, and elements already on screen on load are not hidden.
export function Reveal({ children, className = "", delay = 0, from = "below" }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<"visible" | "hidden" | "shown">("visible")

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return
    setState("hidden")
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown")
          io.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-1000 ease-out-expo ${className}`}
      style={{
        opacity: state === "hidden" ? 0 : 1,
        transform: state === "hidden" ? OFFSET[from] : "none",
        transitionDelay: state === "shown" ? `${delay}ms` : "0ms",
      }}
    >
      {children}
    </div>
  )
}
