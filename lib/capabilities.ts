// Browser capabilities, read through useSyncExternalStore so server and first
// client render agree and nothing flickers.

import { useSyncExternalStore } from "react"

const noop = () => () => {}

// Probe once. Creating a WebGL context is expensive, and browsers keep only ~16 alive:
// probing on every read used to evict the real canvas and blank the page.
let webglSupport: boolean | null = null

export function detectWebGL(): boolean {
  if (webglSupport !== null) return webglSupport
  try {
    const canvas = document.createElement("canvas")
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl")
    webglSupport = Boolean(gl)
    gl?.getExtension("WEBGL_lose_context")?.loseContext() // release the probe right away
  } catch {
    webglSupport = false
  }
  return webglSupport
}

export function useWebGL(): boolean {
  return useSyncExternalStore(noop, detectWebGL, () => false)
}

const reducedQuery = "(prefers-reduced-motion: reduce)"

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(reducedQuery)
      mq.addEventListener("change", cb)
      return () => mq.removeEventListener("change", cb)
    },
    () => window.matchMedia(reducedQuery).matches,
    () => false,
  )
}

export type ViewportSize = { width: number; height: number }
let cached: ViewportSize = { width: 1440, height: 900 }

export function useViewportSize(): ViewportSize {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("resize", cb)
      return () => window.removeEventListener("resize", cb)
    },
    () => {
      if (cached.width !== window.innerWidth || cached.height !== window.innerHeight) {
        cached = { width: window.innerWidth, height: window.innerHeight }
      }
      return cached
    },
    () => cached,
  )
}
