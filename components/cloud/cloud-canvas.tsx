"use client"

import { useEffect, useMemo, useRef } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"
import { allSystems } from "@/content"
import { PATCHES, createDiagramBuffers, fillDiagram, generateCloud } from "@/lib/cloud"
import { explorer } from "@/lib/explorer-store"
import {
  backdropFragment,
  backdropVertex,
  dustFragment,
  dustVertex,
  fragmentShader,
  scribeFragment,
  scribeVertex,
  streakFragment,
  streakVertex,
  vertexShader,
} from "./shaders"
import { sampleGlyphs, textBox, type GlyphSample } from "./glyphs"

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// Reference camera: diagrams are laid out for this distance, so it never moves.
// All zooming is done by scaling and moving the brain.
const REF_Z = 4.6
const FOV = 40
const REF_H = 2 * REF_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))
const SIDE = -Math.PI / 2 // side view of the brain

// Sections the journey follows, in order. Stop 0 is the hero (whole brain); stop i
// is the region shown while section i is on screen.
const SECTION_IDS = ["industry", "research", "projects", "education", "about", "contact"] as const

type Stop = {
  /** Brain-space point to bring to the screen target. */
  center: readonly [number, number, number]
  rotY: number
  rotX: number
  scale: number
  /** Screen target as a fraction of the visible width / height, from the middle. */
  sx: number
  sy: number
}

// Each section's stop turns the brain a little and leans toward that section's patch, keeping the whole brain
// on screen so it always reads as a brain; the patch itself is lit in its accent color by the shader.
const BRAIN_C = [0, 0.12, 0] as const
const lean = (c: readonly [number, number, number], k = 0.5): [number, number, number] => [
  BRAIN_C[0] + (c[0] - BRAIN_C[0]) * k,
  BRAIN_C[1] + (c[1] - BRAIN_C[1]) * k,
  BRAIN_C[2] + (c[2] - BRAIN_C[2]) * k,
]

const STOPS: Stop[] = [
  { center: BRAIN_C, rotY: SIDE, rotX: 0.1, scale: 1.0, sx: 0, sy: 0.17 }, // hero: small, whole outline visible; grows as you scroll
  { center: lean([0, 0.5, 0.55]), rotY: SIDE + 0.45, rotX: 0.08, scale: 1.2, sx: 0.27, sy: 0 }, // Industry
  { center: lean([0, 0.55, -0.45]), rotY: SIDE - 0.4, rotX: 0.2, scale: 1.2, sx: 0.27, sy: 0 }, // Research
  { center: lean([0, -0.05, 0.5]), rotY: SIDE + 0.25, rotX: -0.12, scale: 1.25, sx: 0.27, sy: 0 }, // Projects
  { center: lean([0, -0.1, -0.55]), rotY: SIDE - 0.5, rotX: -0.05, scale: 1.25, sx: 0.27, sy: 0 }, // Education
  { center: lean([0, 0.18, 0.02]), rotY: SIDE + 0.1, rotX: 0.15, scale: 1.3, sx: 0.27, sy: 0 }, // About
  { center: BRAIN_C, rotY: SIDE + 0.3, rotX: 0.1, scale: 1.2, sx: 0.27, sy: 0 }, // contact: whole brain
]

// Hero stop at the end of the pinned stretch, and the live blend between the two. Both are filled in
// from the window size (see measure below).
const HERO_B: Stop = { ...STOPS[0] }
// The brain forms large (A), then eases up and a little smaller (A2) as it lets go of the dots that write
// the name underneath it.
const HERO_A = { scale: 1, sy: 0, scale2: 1, sy2: 0 }
// Part of the pinned stretch in which the brain glides right (same window as the name, see components/hero-motion.tsx).
const HERO_SLIDE = [0.3, 0.75] as const
const HERO_NOW: Stop = { ...STOPS[0] }

// Colors come from the CSS tokens in globals.css, the single source of truth.
function tokenColor(name: string): THREE.Color {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return new THREE.Color(raw || "white")
}

// Things the brain's dots write or draw, in page order: the name, each section heading, the portrait and the
// email (headline metrics are deliberately left as plain text). Dots leave from the patch of the section the target sits in (-1: the whole brain).
// Each target is drawn once, the first time it comes into view.
type ScribeTarget = { el: HTMLElement; patch: number; hero: boolean }
function findTargets(): ScribeTarget[] {
  const out: ScribeTarget[] = []
  const add = (el: Element | null, patch: number) => {
    if (el instanceof HTMLElement) out.push({ el, patch, hero: el.id === "hero-heading" })
  }
  add(document.querySelector("#hero-heading"), -1)
  add(document.querySelector("#industry-heading"), 0)
  add(document.querySelector("#research-heading"), 1)
  add(document.querySelector("#projects-heading"), 2)
  add(document.querySelector("#education-heading"), 3)
  add(document.querySelector("#about-heading"), 4)
  add(document.querySelector("#contact-heading"), -1)
  add(document.querySelector('#contact a[href^="mailto:"]'), -1)
  return out
}
const SCRIBE_MAX = 5000
const LANES = 2
const SCRIBE_DUR = 1.15 // seconds each dot spends in flight
const SCRIBE_SPREAD = 0.55 // seconds between the first letter and the last
// Headings, the portrait and the email play slower than the hero name, so you can see what is happening.
// Seconds the real text takes to fade in as the dots fade out (keep equal to the opacity transition in globals.css).
const TEXT_FADE = 0.9
const SLOW_DUR = 1.75
const SLOW_SPREAD = 0.9
// Where on screen (fraction of the window height from the top) a target starts drawing and where it is done.
// Drawing follows the scroll between these two points (and runs on its own timer if you stop scrolling), with the
// letters landing about three quarters of the way through, so the text appears at about 62% down the screen.
const DRAW_START = 0.9
const DRAW_DONE = 0.53

type ScribeBuffers = { start: Float32Array; end: Float32Array; ctrl: Float32Array; rnd: Float32Array }

// Plan one flight: each dot leaves a brain particle (from the section's patch) and lands on a letter.
function fillScribe(
  out: ScribeBuffers,
  glyphs: GlyphSample,
  brain: Float32Array,
  pool: number[] | null,
  world: THREE.Matrix4,
  spread: number,
  W: number,
  H: number,
  kpx: number,
) {
  const npts = glyphs.pts.length / 2
  const n = Math.min(SCRIBE_MAX, Math.max(400, Math.round(npts * 1.15)))
  const v = new THREE.Vector3()
  const count = brain.length / 3
  for (let i = 0; i < SCRIBE_MAX; i++) {
    if (i >= n) {
      out.rnd[i * 3 + 1] = -1 // unused this time
      continue
    }
    const j = Math.floor(Math.random() * npts)
    const ex = glyphs.pts[j * 2] + (i >= npts ? (Math.random() - 0.5) * 1.5 : 0)
    const ey = glyphs.pts[j * 2 + 1] + (i >= npts ? (Math.random() - 0.5) * 1.5 : 0)
    const bi = pool ? pool[Math.floor(Math.random() * pool.length)] : Math.floor(Math.random() * count)
    v.set(brain[bi * 3], brain[bi * 3 + 1], brain[bi * 3 + 2]).applyMatrix4(world)
    const wxE = (ex - W / 2) * kpx
    const wyE = -(ey - H / 2) * kpx
    out.start.set([v.x, v.y, v.z], i * 3)
    out.end.set([wxE, wyE, 0], i * 3)
    // Each path bows up and to one side, so the stream reads as poured rather than shot.
    out.ctrl.set([(v.x + wxE) / 2 + (Math.random() - 0.5) * 1.2, (v.y + wyE) / 2 + 0.25 + Math.random() * 0.6, (Math.random() - 0.3) * 0.8], i * 3)
    // Letters are written left to right.
    const along = (ex - glyphs.left) / Math.max(1, glyphs.width)
    out.rnd.set([along * spread + Math.random() * 0.18, Math.random(), Math.random()], i * 3)
  }
}

// A system opened from the page takes the accent of its kind of work (same as the page text).
// Brain regions (see REGION_TOKEN): 0 industry, 1 research, 2 projects, 3 education, 4 about.
const KIND_REGION = { industry: 0, research: 1, project: 2 } as const
// The color token each region uses, chosen so a section is lit in the same color as its rows
// (industry yellow, research mint, projects lavender, education coral, about cobalt blue).
const REGION_TOKEN = ["--region-0", "--region-4", "--region-2", "--region-3", "--region-about"] as const
const kindOf = new Map(allSystems.map((s) => [s.id, s.kind]))
const regionOfSystem = (id: string) => KIND_REGION[kindOf.get(id) ?? "project"]

function Particles({ onReady }: { onReady: () => void }) {
  const cloud = useMemo(() => generateCloud(), [])
  const diagram = useMemo(() => createDiagramBuffers(), [])
  const invalidate = useThree((s) => s.invalidate)
  const group = useRef<THREE.Group>(null)
  const geometry = useRef<THREE.BufferGeometry>(null)
  const material = useRef<THREE.ShaderMaterial>(null)
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0, active: 0 })
  const reduced = useRef(false)
  const announced = useRef(false)
  const clock = useRef(0)
  const intro = useRef(0)
  const idle = useRef(0)
  const lastPatch = useRef(-1)
  const arrive = useRef(0)
  const builtVersion = useRef(-1)
  // New buffers (first mount, or after a hot reload) must be filled again.
  useEffect(() => {
    builtVersion.current = -1
    invalidate()
  }, [diagram, invalidate])
  const tops = useRef<number[]>([])
  const traceT = useRef(0)
  const settle = useRef(0)
  // Scribe: two lanes, so a heading and the picture or metric under it can be drawn at the same time.
  // Each lane holds the target it is drawing; done holds every target already drawn.
  const lanes = useRef(Array.from({ length: LANES }, () => ({ el: null as HTMLElement | null, t0: 0, left: 0, top: 0, arrive: 0, paced: false })))
  const done = useRef(new Set<HTMLElement>())
  const targets = useRef<ScribeTarget[]>([])
  // Signal between sections: a spark runs across the brain from the old patch to the new one, then ripples.
  const fire = useRef({ t: 1, on: 0, pending: false })
  // Click: a shockwave from the point clicked.
  const click = useRef({ pending: false, amount: 0 })
  const laneGeo = useRef<(THREE.BufferGeometry<THREE.NormalOrGLBufferAttributes> | null)[]>([])
  const laneMat = useRef<(THREE.ShaderMaterial | null)[]>([])
  const laneData = useMemo(
    () =>
      Array.from({ length: LANES }, () => ({
        start: new Float32Array(SCRIBE_MAX * 3),
        end: new Float32Array(SCRIBE_MAX * 3),
        ctrl: new Float32Array(SCRIBE_MAX * 3),
        rnd: new Float32Array(SCRIBE_MAX * 3).map((_, i) => (i % 3 === 1 ? -1 : 0)),
      })),
    [],
  )
  const laneUniforms = useMemo(
    () =>
      Array.from({ length: LANES }, () => ({
        uT: { value: 0 },
        uFade: { value: 1 },
        uOffset: { value: new THREE.Vector3() },
        uPixelRatio: { value: 1 },
        uDur: { value: SCRIBE_DUR },
        uColor: { value: new THREE.Color() },
        uWhite: { value: new THREE.Color() },
      })),
    [],
  )
  // Brain particles grouped by patch, so a heading's dots can leave from its own region.
  const byPatch = useMemo(() => {
    const lists: number[][] = [[], [], [], [], []]
    for (let i = 0; i < cloud.region.length; i++) lists[cloud.region[i]].push(i)
    return lists
  }, [cloud])
  const backdrop = useRef<THREE.ShaderMaterial>(null)
  const dust = useRef<THREE.ShaderMaterial>(null)
  const streak = useRef<THREE.ShaderMaterial>(null)
  const streakData = useMemo(() => {
    // 14 streaks, each a segment of 12 pieces so it fades along its length. Seeded and fixed.
    const lanes = 14
    const segs = 12
    const attr = new Float32Array(lanes * segs * 2 * 4)
    const pos = new Float32Array(lanes * segs * 2 * 3)
    let s = 99
    const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)
    let k = 0
    for (let i = 0; i < lanes; i++) {
      const lane = rnd()
      const speed = 0.5 + rnd() * 1.4
      const length = 1.4 + rnd() * 2.6
      for (let j = 0; j < segs; j++) {
        for (const w of [j / segs, (j + 1) / segs]) {
          attr.set([lane, speed, length, w], k * 4)
          k++
        }
      }
    }
    return { attr, pos }
  }, [])
  const dustData = useMemo(() => {
    // Seeded so the dust is the same on every load (and render stays pure).
    let seed = 12345
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296
    }
    const n = 1400
    const pos = new Float32Array(n * 3)
    const sd = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (rand() - 0.5) * 14
      pos[i * 3 + 1] = (rand() - 0.5) * 9
      pos[i * 3 + 2] = -3 + rand() * 5.5
      sd[i * 3] = rand()
      sd[i * 3 + 1] = rand()
      sd[i * 3 + 2] = rand()
    }
    return { pos, sd }
  }, [])
  const scratch = useMemo(
    () => ({ ray: new THREE.Vector3(), local: new THREE.Vector3(), pos: new THREE.Vector3(), next: new THREE.Vector3(), euler: new THREE.Euler(), color: new THREE.Color() }),
    [],
  )

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uNoise: { value: 1 },
      uShape: { value: 0 },
      uDiagram: { value: 0 },
      uSize: { value: 20 },
      uPixelRatio: { value: 1 },
      uAlpha: { value: 0 },
      uFlowAmount: { value: 0 },
      uIntro: { value: 0 },
      uPulse: { value: 1 },
      uFocus: { value: REF_Z },
      uDof: { value: 0.22 },
      uPointer: { value: new THREE.Vector3(9, 9, 9) },
      uPointerForce: { value: 0 },
      uRegion: { value: -1 },
      uSafe: { value: 0 },
      uFocusAmt: { value: 0 },
      uArrive: { value: 0 },
      uArriveCenter: { value: new THREE.Vector3() },
      uRegionColor: { value: [0, 1, 2, 3, 4].map(() => new THREE.Color()) },
      uTrace: { value: 0 },
      uFireA: { value: new THREE.Vector2() },
      uFireB: { value: new THREE.Vector2() },
      uFireT: { value: 0 },
      uFireOn: { value: 0 },
      uClick: { value: 0 },
      uClickCenter: { value: new THREE.Vector3(9, 9, 9) },
      uVisW: { value: 8 },
      uTraceY: { value: 0 },
      uDiagramTint: { value: new THREE.Color() },
      uDiagramMix: { value: 0 },
      uCore: { value: new THREE.Color() },
      uAccent: { value: new THREE.Color() },
      uHot: { value: new THREE.Color() },
    }),
    [],
  )

  const backdropUniforms = useMemo(
    () => ({
      uBase: { value: new THREE.Color() },
      uGlow: { value: new THREE.Color() },
      uAccent: { value: uniforms.uAccent.value },
      uGlowPos: { value: new THREE.Vector2(0.5, 0.5) },
      uGlowAmt: { value: 0.2 },
      uAspect: { value: 1.6 },
      uTime: { value: 0 },
      uGrid: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
    }),
    [uniforms],
  )
  const streakUniforms = useMemo(() => ({ uTime: { value: 0 }, uScroll: { value: 0 }, uColor: { value: new THREE.Color() } }), [])
  const dustUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uScroll: { value: 0 }, uPixelRatio: { value: 1 }, uColor: { value: new THREE.Color() } }),
    [],
  )

  useEffect(() => {
    backdropUniforms.uBase.value.copy(tokenColor("--color-ink"))
    uniforms.uCore.value.copy(tokenColor("--cloud-core"))
    uniforms.uAccent.value.copy(tokenColor("--cloud-accent"))
    uniforms.uHot.value.copy(tokenColor("--cloud-hot"))
    uniforms.uRegionColor.value.forEach((c, i) => c.copy(tokenColor(REGION_TOKEN[i])))
    laneUniforms.forEach((lu) => lu.uWhite.value.copy(tokenColor("--color-signal")))

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const html = document.documentElement
    const sync = () => {
      reduced.current = mq.matches
      if (mq.matches) intro.current = 1
      // Texts the dots will write stay hidden until written (see globals.css). Not with reduced motion.
      if (mq.matches) delete html.dataset.scribe
      else html.dataset.scribe = "on"
      if (targets.current.length === 0) targets.current = findTargets()
      for (const tg of targets.current) tg.el.setAttribute("data-scribe", "")
      invalidate()
    }
    sync()
    mq.addEventListener("change", sync)

    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
      pointer.current.active = 1
      invalidate()
    }
    const leave = () => {
      pointer.current.active = 0
    }
    window.addEventListener("pointermove", move, { passive: true })
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || explorer.get().activeId) return
      if ((e.target as Element | null)?.closest?.("a, button, input, textarea, [role='dialog']")) return
      move(e)
      click.current.pending = true
    }
    window.addEventListener("pointerdown", down, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)

    // Measure where each section starts when layout changes, not on every frame.
    const measure = () => {
      tops.current = SECTION_IDS.map((id) => {
        const el = document.getElementById(id)
        return el ? el.getBoundingClientRect().top + window.scrollY : 0
      })
      // Hero: centered, large, and always clear of the header. The brain is about half the window height
      // tall at scale 1, so the largest scale that leaves a gap under the header is capped by the window.
      const vh = window.innerHeight
      const vw = window.innerWidth
      const gap = 40
      const fitH = (vh - 64 - gap - 16) / (0.5 * vh)
      const fitW = (0.92 * vw) / (0.54 * vh)
      const topSy = (sc: number) => (vh / 2 - (64 + gap + 0.25 * vh * sc)) / vh
      const scaleA = Math.min(1.6, fitH, fitW)
      STOPS[0].sx = 0
      HERO_A.scale = scaleA
      HERO_A.sy = topSy(scaleA)
      // Room for the name at the bottom of the hero: the brain's lower edge just overlaps the top of the letters.
      const nameFont = Math.min(176, Math.max(72, 0.12 * vw))
      const nameTop = vh - 64 - nameFont
      HERO_A.scale2 = Math.max(0.8, Math.min(scaleA, (nameTop + 0.3 * nameFont - 64 - gap) / (0.5 * vh)))
      HERO_A.sy2 = topSy(HERO_A.scale2)
      // At the end of the hero the brain has moved over to the right to make room for the text, which is
      // where the first section picks it up.
      HERO_B.scale = Math.min(1.0, fitH, fitW)
      HERO_B.sx = 0.25
      HERO_B.sy = 0.02
      invalidate()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    window.addEventListener("resize", measure)
    const wake = () => invalidate()
    window.addEventListener("scroll", wake, { passive: true })
    const unsubscribe = explorer.subscribe(wake)

    return () => {
      mq.removeEventListener("change", sync)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerdown", down)
      document.documentElement.removeEventListener("pointerleave", leave)
      ro.disconnect()
      delete html.dataset.scribe
      window.removeEventListener("resize", measure)
      window.removeEventListener("scroll", wake)
      unsubscribe()
    }
  }, [invalidate, uniforms, backdropUniforms, laneUniforms])

  useFrame((state, dt) => {
    const m = material.current
    const g = group.current
    const geo = geometry.current
    if (!m || !g || !geo) return
    const u = m.uniforms
    const still = reduced.current
    const step = Math.min(dt, 0.05)
    const damp = (cur: number, target: number, rate: number) => THREE.MathUtils.damp(cur, target, rate, step)

    // --- Diagram mode: an open system takes over the whole cloud.
    const ex = explorer.get()
    const diagramReady = ex.activeId !== null && ex.layout !== null && ex.layoutFor === ex.activeId && !still
    if (diagramReady && ex.layout && builtVersion.current !== ex.version) {
      fillDiagram(diagram, ex.layout, {
        width: state.size.width,
        height: state.size.height,
        k: REF_H / state.size.height,
        iconSize: ex.layout.iconPx,
      })
      for (const name of ["aDiagA", "aDiagB", "aDiagParam"]) geo.getAttribute(name).needsUpdate = true
      builtVersion.current = ex.version
      if (ex.activeId) u.uDiagramTint.value.copy(u.uRegionColor.value[regionOfSystem(ex.activeId)])
    }
    u.uDiagram.value = damp(u.uDiagram.value, diagramReady ? 1 : 0, diagramReady ? 1.15 : 2.2)
    u.uDiagramMix.value = u.uDiagram.value
    const d = u.uDiagram.value

    // --- Intro: dots assemble into the brain once, then stay.
    // The brain assembles from a blinking spark as you scroll. If you don't scroll, it starts by itself
    // after a moment, so the page is never left empty.
    // A beam first draws a live signal trace across the screen, then the trace lifts off into the brain.
    if (!still) {
      idle.current += step
      const byScroll = clamp01(window.scrollY / (state.size.height * 0.45))
      const traceTarget = Math.max(clamp01((idle.current - 0.7) / 1.5), clamp01(byScroll * 3))
      traceT.current = Math.max(traceT.current, damp(traceT.current, traceTarget, 6))
      const target = Math.max(byScroll, clamp01((idle.current - 2.9) / 2.6))
      const next = intro.current + (target - intro.current) * (1 - Math.exp(-3 * step))
      intro.current = target - next < 0.002 ? target : Math.max(intro.current, next)
    } else traceT.current = 1
    u.uIntro.value = intro.current
    u.uTrace.value = traceT.current
    settle.current = still ? 1 : damp(settle.current, intro.current > 0.9 ? 1 : 0, 1.6)
    STOPS[0].scale = lerp(HERO_A.scale, HERO_A.scale2, settle.current)
    STOPS[0].sy = lerp(HERO_A.sy, HERO_A.sy2, settle.current)

    // --- Scroll journey. t[i] is how far the move from stop i-1 to stop i has progressed.
    const vh = state.size.height
    const y = window.scrollY
    const visW = REF_H * (state.size.width / state.size.height)
    const t: number[] = [0]
    for (let i = 1; i < STOPS.length; i++) {
      const top = tops.current[i - 1] || vh * (1 + i)
      const start = top - vh * 1.0
      const end = top - vh * 0.25
      t.push(still ? 0 : smooth(start, Math.max(end, start + 1), y))
    }

    // Blend the stops in order: rotation, scale, and the offset that puts each
    // region's center at its screen target.
    const place = (s: Stop, out: THREE.Vector3) => {
      scratch.euler.set(s.rotX, s.rotY, 0, "XYZ")
      out.set(s.center[0], s.center[1], s.center[2]).applyEuler(scratch.euler).multiplyScalar(s.scale)
      out.set(s.sx * visW - out.x, s.sy * REF_H - out.y, -out.z)
    }
    // Hero: pinned for a stretch of scrolling while the brain forms and the text appears; during that
    // time the brain settles from large (alone on screen) to a size that leaves room for the text.
    const heroRun = Math.max(0, (tops.current[0] || 0) - vh)
    const heroT = still || heroRun === 0 ? 0 : smooth(heroRun * HERO_SLIDE[0], heroRun * HERO_SLIDE[1], y)
    HERO_NOW.scale = lerp(STOPS[0].scale, HERO_B.scale, heroT)
    HERO_NOW.sy = lerp(STOPS[0].sy, HERO_B.sy, heroT)
    HERO_NOW.sx = lerp(STOPS[0].sx, HERO_B.sx, heroT)
    let sxB: number = HERO_NOW.sx
    let syB: number = HERO_NOW.sy
    let rotY = HERO_NOW.rotY
    let rotX = HERO_NOW.rotX
    let scale = HERO_NOW.scale
    place(HERO_NOW, scratch.pos)
    for (let i = 1; i < STOPS.length; i++) {
      const s = STOPS[i]
      rotY = lerp(rotY, s.rotY, t[i])
      rotX = lerp(rotX, s.rotX, t[i])
      scale = lerp(scale, s.scale, t[i])
      sxB = lerp(sxB, s.sx, t[i])
      syB = lerp(syB, s.sy, t[i])
      place(s, scratch.next)
      scratch.pos.lerp(scratch.next, t[i])
    }

    // Which region is in focus (continuous, so neighbours cross-fade), and how strongly.
    u.uRegion.value = t.slice(1).reduce((a, b) => a + b, 0) - 1
    u.uSafe.value = damp(u.uSafe.value, still ? 0 : Math.max(t[1], heroT), 6)
    // Pulse once when the page arrives at a new section's patch.
    const patch = still || t[1] < 0.6 || t[6] > 0.4 ? -1 : Math.min(PATCHES.length - 1, Math.max(0, Math.round(u.uRegion.value)))
    if (patch !== lastPatch.current) {
      const prev = lastPatch.current
      lastPatch.current = patch
      if (patch >= 0) {
        u.uArriveCenter.value.set(0, PATCHES[patch].seed[1], PATCHES[patch].seed[0])
        if (prev >= 0) {
          // Travel from the section just left to the new one, then ripple on arrival.
          u.uFireA.value.set(PATCHES[prev].seed[0], PATCHES[prev].seed[1])
          u.uFireB.value.set(PATCHES[patch].seed[0], PATCHES[patch].seed[1])
          fire.current = { t: 0, on: 1, pending: true }
        } else arrive.current = 1
      }
    }
    const fc = fire.current
    if (fc.t < 1) fc.t = Math.min(1, fc.t + step / 0.75)
    else {
      fc.on = Math.max(0, fc.on - step / 0.35)
      if (fc.pending) {
        fc.pending = false
        arrive.current = 1
      }
    }
    u.uFireT.value = fc.t
    u.uFireOn.value = still ? 0 : fc.on
    arrive.current = Math.max(0, arrive.current - step / 2.2)
    u.uArrive.value = arrive.current
    u.uFocusAmt.value = damp(u.uFocusAmt.value, still ? 0 : t[1] * (1 - t[6]), 6)

    // Quiet the noise as soon as the journey starts.
    // Backdrop light: follows the region on screen and takes its accent color.
    const bd = backdrop.current
    if (bd) {
      const r = u.uRegion.value
      const idx = Math.min(4, Math.max(0, Math.floor(r)))
      const next = Math.min(4, idx + 1)
      scratch.color.copy(u.uRegionColor.value[idx]).lerp(u.uRegionColor.value[next], clamp01(r - idx))
      scratch.color.lerp(u.uAccent.value, 1 - u.uFocusAmt.value)
      const bu = bd.uniforms
      bu.uGlow.value.copy(scratch.color)
      bu.uGlowPos.value.set(0.5 + sxB, 0.5 + syB * (REF_H / REF_H))
      bu.uGlowAmt.value = still ? 0.08 : lerp(0.16, 0.115, u.uFocusAmt.value)
      bu.uAspect.value = state.size.width / state.size.height
      bu.uTime.value = clock.current
      bu.uGrid.value = still ? 0 : smooth(0, 0.25, traceT.current) * (1 - smooth(0, 0.5, intro.current))
      bu.uRes.value.set(state.size.width * state.viewport.dpr, state.size.height * state.viewport.dpr)
    }
    const dm = dust.current
    if (dm) {
      dm.uniforms.uTime.value = clock.current
      dm.uniforms.uScroll.value = y / vh
      dm.uniforms.uPixelRatio.value = state.viewport.dpr
      dm.uniforms.uColor.value.copy(scratch.color).lerp(u.uCore.value, 0.55)
    }
    const sm = streak.current
    if (sm) {
      sm.uniforms.uTime.value = clock.current
      sm.uniforms.uScroll.value = y / vh
      sm.uniforms.uColor.value.copy(scratch.color)
    }

    u.uNoise.value = damp(u.uNoise.value, still ? 0 : lerp(0.035, 0, smooth(0, 0.4, t[1])), 2.2)
    u.uShape.value = 0
    u.uAlpha.value = damp(u.uAlpha.value, still ? 0.4 : 1, 2.5)
    u.uFlowAmount.value = 0
    u.uPulse.value = still ? 0 : 1
    u.uPixelRatio.value = state.viewport.dpr
    u.uVisW.value = visW
    u.uTraceY.value = HERO_A.sy * REF_H
    u.uSize.value = lerp(20, 12, d)
    u.uFocus.value = REF_Z

    if (!still) clock.current += step
    u.uTime.value = clock.current

    // Sway and pointer parallax fade out while a diagram is open, so particles
    // line up exactly with the HTML labels.
    const free = 1 - d
    const ptr = pointer.current
    ptr.sx = damp(ptr.sx, still ? 0 : ptr.x, 3)
    ptr.sy = damp(ptr.sy, still ? 0 : ptr.y, 3)
    const sway = still ? 0 : 0.35 * Math.sin(clock.current * 0.12) * (1 - 0.7 * Math.max(t[1], heroT))
    g.position.x = damp(g.position.x, scratch.pos.x * free, 2.5)
    g.position.y = damp(g.position.y, scratch.pos.y * free, 2.5)
    g.position.z = damp(g.position.z, scratch.pos.z * free, 2.5)
    g.scale.setScalar(damp(g.scale.x, lerp(1, scale, free), 2.5))
    g.rotation.y = damp(g.rotation.y, (rotY + sway + (still ? 0 : ptr.sx * 0.2)) * free, 2.5)
    g.rotation.x = damp(g.rotation.x, (rotX + (still ? 0 : ptr.sy * 0.1)) * free, 2.5)
    g.updateMatrixWorld()

    // Cursor position in the brain's local space (ray -> plane through the origin).
    u.uPointerForce.value = damp(u.uPointerForce.value, still || !ptr.active ? 0 : 0.34 * free, 4)
    scratch.ray.set(ptr.sx, -ptr.sy, 0.5).unproject(state.camera)
    scratch.ray.sub(state.camera.position).normalize()
    const k = -state.camera.position.z / scratch.ray.z
    scratch.local.copy(state.camera.position).addScaledVector(scratch.ray, k)
    g.worldToLocal(scratch.local)
;(u.uPointer.value as THREE.Vector3).copy(scratch.local)
    const ck = click.current
    if (ck.pending) {
      ck.pending = false
      if (!still && d < 0.01) {
        ck.amount = 1
        u.uClickCenter.value.copy(scratch.local)
      }
    }
    ck.amount = Math.max(0, ck.amount - step / 1.6)
    u.uClick.value = ck.amount

    // --- Scribe: dots leave the brain and write or draw each target as it comes into view.
    {
      const W = state.size.width
      const kpx = REF_H / vh
      const finish = (el: HTMLElement) => {
        el.setAttribute("data-scribed", "")
        done.current.add(el)
      }
      const flying = new Set(lanes.current.map((l) => l.el))
      // Due: the hero name once the brain has formed, then each target as it scrolls into view.
      if (!still && d < 0.01) {
        for (const tg of targets.current) {
          const free = lanes.current.findIndex((l) => l.el === null)
          const mat = laneMat.current[free]
          const geo = laneGeo.current[free]
          if (free < 0 || !mat || !geo) break
          const el = tg.el
          if (done.current.has(el) || flying.has(el)) continue
          const box = textBox(el)
          const due = tg.hero ? intro.current > 0.9 : box.top < vh * DRAW_START && box.bottom > 64
          if (!due) continue
          if (box.bottom < 0 || box.top > vh) {
            finish(el)
            continue
          }
          const g2 = sampleGlyphs(el, box.height > 100 ? 3 : 1.5)
          if (!g2) {
            finish(el)
            continue
          }
          fillScribe(laneData[free], g2, cloud.brain, tg.patch >= 0 ? byPatch[tg.patch] : null, g.matrixWorld, tg.hero ? SCRIBE_SPREAD : SLOW_SPREAD, W, vh, kpx)
          for (const name of ["aStart", "aEnd", "aCtrl", "aRnd"]) geo.getAttribute(name).needsUpdate = true
          // Dots fly in the region's color and land in the color of what they draw (colored metrics stay colored).
          const su = mat.uniforms
          const colored = el.classList.contains("text-kind")
          if (colored) su.uWhite.value.set(getComputedStyle(el).color)
          else su.uWhite.value.copy(tokenColor("--color-signal"))
          su.uColor.value.copy(colored ? su.uWhite.value : tg.patch >= 0 ? u.uRegionColor.value[tg.patch] : u.uAccent.value)
          const lane = lanes.current[free]
          lane.el = el
          lane.t0 = clock.current
          lane.left = g2.left
          lane.top = g2.top
          const dur = tg.hero ? SCRIBE_DUR : SLOW_DUR
          su.uDur.value = dur
          lane.arrive = (tg.hero ? SCRIBE_SPREAD : SLOW_SPREAD) + 0.18 + dur
          lane.paced = !tg.hero
          flying.add(el)
        }
      }
      lanes.current.forEach((lane, i) => {
        const mat = laneMat.current[i]
        if (!mat) return
        const su = mat.uniforms
        su.uPixelRatio.value = state.viewport.dpr
        if (!lane.el) {
          su.uFade.value = 1
          return
        }
        // Follow the target as the page scrolls (or the hero slides it).
        const box = textBox(lane.el)
        // Whatever the timer says, the drawing is never behind the scroll: it is complete by the time the target
        // reaches the middle of the screen (and still plays on its own timer if you stop scrolling).
        const total = lane.arrive + TEXT_FADE
        const byScroll = lane.paced ? total * clamp01((vh * DRAW_START - box.top) / (vh * (DRAW_START - DRAW_DONE))) : 0
        const tNow = Math.max(clock.current - lane.t0, byScroll)
        su.uT.value = tNow
        su.uOffset.value.set((box.left - lane.left) * kpx, -(box.top - lane.top) * kpx, 0)
        if (tNow > lane.arrive - (lane.paced ? 0.3 : 0.15) && !done.current.has(lane.el)) finish(lane.el)
        su.uFade.value = clamp01((tNow - lane.arrive) / TEXT_FADE)
        if (su.uFade.value >= 1) lane.el = null
      })
    }

    if (!announced.current) {
      announced.current = true
      onReady()
    }

    if (!still || intro.current < 1 || d > 0.01) invalidate()
  })

  return (
    <>
      <mesh renderOrder={-10} frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={backdrop}
          depthTest={false}
          depthWrite={false}
          vertexShader={backdropVertex}
          fragmentShader={backdropFragment}
          uniforms={backdropUniforms}
        />
      </mesh>
      <lineSegments frustumCulled={false} renderOrder={-6}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[streakData.pos, 3]} />
          <bufferAttribute attach="attributes-aStreak" args={[streakData.attr, 4]} />
        </bufferGeometry>
        <shaderMaterial
          ref={streak}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={streakVertex}
          fragmentShader={streakFragment}
          uniforms={streakUniforms}
        />
      </lineSegments>
      <points frustumCulled={false} renderOrder={-5}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dustData.pos, 3]} />
          <bufferAttribute attach="attributes-aSeed3" args={[dustData.sd, 3]} />
        </bufferGeometry>
        <shaderMaterial
          ref={dust}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={dustVertex}
          fragmentShader={dustFragment}
          uniforms={dustUniforms}
        />
      </points>
      {laneData.map((data, i) => (
        <points key={i} frustumCulled={false} renderOrder={2}>
          <bufferGeometry
            ref={(el) => {
              laneGeo.current[i] = el
            }}
          >
            <bufferAttribute attach="attributes-position" args={[data.end, 3]} />
            <bufferAttribute attach="attributes-aStart" args={[data.start, 3]} />
            <bufferAttribute attach="attributes-aEnd" args={[data.end, 3]} />
            <bufferAttribute attach="attributes-aCtrl" args={[data.ctrl, 3]} />
            <bufferAttribute attach="attributes-aRnd" args={[data.rnd, 3]} />
          </bufferGeometry>
          <shaderMaterial
            ref={(el) => {
              laneMat.current[i] = el
            }}
            transparent
            depthWrite={false}
            depthTest={false}
            blending={THREE.AdditiveBlending}
            vertexShader={scribeVertex}
            fragmentShader={scribeFragment}
            uniforms={laneUniforms[i]}
          />
        </points>
      ))}
    <group ref={group}>
      <points frustumCulled={false}>
        <bufferGeometry ref={geometry}>
          <bufferAttribute attach="attributes-position" args={[cloud.brain, 3]} />
          <bufferAttribute attach="attributes-aGraph" args={[cloud.graph, 3]} />
          <bufferAttribute attach="attributes-aScatter" args={[cloud.scatter, 3]} />
          <bufferAttribute attach="attributes-aSeed" args={[cloud.seed, 1]} />
          <bufferAttribute attach="attributes-aTone" args={[cloud.tone, 1]} />
          <bufferAttribute attach="attributes-aRegion" args={[cloud.region, 1]} />
          <bufferAttribute attach="attributes-aDiagA" args={[diagram.a, 3]} />
          <bufferAttribute attach="attributes-aDiagB" args={[diagram.b, 3]} />
          <bufferAttribute attach="attributes-aDiagParam" args={[diagram.p, 4]} />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
    </>
  )
}

export default function CloudCanvas({ onReady }: { onReady: () => void }) {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop="demand"
      camera={{ position: [0, 0, REF_Z], fov: FOV, near: 0.05, far: 30 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl, invalidate, setDpr }) => {
        // If the GPU drops the context (sleep, monitor switch), let it come back and redraw.
        const el = gl.domElement
        el.addEventListener("webglcontextlost", (e) => e.preventDefault())
        el.addEventListener("webglcontextrestored", () => invalidate())
        // Moving the window to a screen with a different pixel ratio does not fire resize.
        const watch = () => {
          const mq = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
          mq.addEventListener(
            "change",
            () => {
              setDpr(Math.min(2, window.devicePixelRatio))
              invalidate()
              watch()
            },
            { once: true },
          )
        }
        watch()
      }}
    >
      <Particles onReady={onReady} />
    </Canvas>
  )
}
