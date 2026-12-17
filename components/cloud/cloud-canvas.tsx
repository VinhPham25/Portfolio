"use client"

import { useEffect, useMemo, useRef } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"
import { allSystems } from "@/content"
import { PATCHES, createDiagramBuffers, fillDiagram, generateCloud } from "@/lib/cloud"
import { explorer } from "@/lib/explorer-store"
import { backdropFragment, backdropVertex, dustFragment, dustVertex, fragmentShader, streakFragment, streakVertex, vertexShader } from "./shaders"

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
const SECTION_IDS = ["now", "systems", "earlier", "education", "about", "contact"] as const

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
  { center: lean([0, 0.5, 0.55]), rotY: SIDE + 0.45, rotX: 0.08, scale: 1.2, sx: 0.27, sy: 0 }, // Now
  { center: lean([0, 0.55, -0.45]), rotY: SIDE - 0.4, rotX: 0.2, scale: 1.2, sx: 0.27, sy: 0 }, // Systems
  { center: lean([0, -0.05, 0.5]), rotY: SIDE + 0.25, rotX: -0.12, scale: 1.25, sx: 0.27, sy: 0 }, // Earlier Work
  { center: lean([0, -0.1, -0.55]), rotY: SIDE - 0.5, rotX: -0.05, scale: 1.25, sx: 0.27, sy: 0 }, // Education
  { center: lean([0, 0.18, 0.02]), rotY: SIDE + 0.1, rotX: 0.15, scale: 1.3, sx: 0.27, sy: 0 }, // About
  { center: BRAIN_C, rotY: SIDE + 0.3, rotX: 0.1, scale: 1.2, sx: 0.27, sy: 0 }, // contact: whole brain
]

// Hero stop at the end of the pinned stretch, and the live blend between the two. Both are filled in
// from the window size (see measure below).
const HERO_B: Stop = { ...STOPS[0] }
const HERO_NOW: Stop = { ...STOPS[0] }

// Colors come from the CSS tokens in globals.css, the single source of truth.
function tokenColor(name: string): THREE.Color {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return new THREE.Color(raw || "white")
}

// A system opened from the page takes the accent of its kind of work (same as the page text).
const KIND_REGION = { industry: 0, research: 4, project: 2, earlier: 3 } as const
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
  const published = useRef(-1)
  const lastPatch = useRef(-1)
  const arrive = useRef(0)
  const builtVersion = useRef(-1)
  // New buffers (first mount, or after a hot reload) must be filled again.
  useEffect(() => {
    builtVersion.current = -1
    invalidate()
  }, [diagram, invalidate])
  const tops = useRef<number[]>([])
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
    uniforms.uRegionColor.value.forEach((c, i) => c.copy(tokenColor(`--region-${i}`)))

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => {
      reduced.current = mq.matches
      if (mq.matches) intro.current = 1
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
      const scaleB = Math.min(1.05, fitH, fitW)
      STOPS[0].scale = scaleA
      STOPS[0].sx = 0
      STOPS[0].sy = topSy(scaleA)
      HERO_B.scale = scaleB
      HERO_B.sx = 0
      HERO_B.sy = topSy(scaleB)
      HERO_NOW.sx = 0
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
      document.documentElement.removeEventListener("pointerleave", leave)
      ro.disconnect()
      window.removeEventListener("resize", measure)
      window.removeEventListener("scroll", wake)
      unsubscribe()
    }
  }, [invalidate, uniforms, backdropUniforms])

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
    if (!still) {
      idle.current += step
      const byScroll = clamp01(window.scrollY / (state.size.height * 0.45))
      const byTime = clamp01((idle.current - 1.6) / 3.4)
      const target = Math.max(byScroll, byTime)
      const next = intro.current + (target - intro.current) * (1 - Math.exp(-3 * step))
      intro.current = target - next < 0.002 ? target : Math.max(intro.current, next)
    }
    u.uIntro.value = intro.current
    if (published.current !== intro.current) {
      published.current = intro.current
      document.documentElement.style.setProperty("--intro", intro.current.toFixed(3))
    }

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
    const heroT = still || heroRun === 0 ? 0 : smooth(heroRun * 0.4, heroRun * 0.92, y)
    HERO_NOW.scale = lerp(STOPS[0].scale, HERO_B.scale, heroT)
    HERO_NOW.sy = lerp(STOPS[0].sy, HERO_B.sy, heroT)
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
    u.uSafe.value = damp(u.uSafe.value, still ? 0 : t[1], 6)
    // Pulse once when the page arrives at a new section's patch.
    const patch = still || t[1] < 0.6 || t[6] > 0.4 ? -1 : Math.min(PATCHES.length - 1, Math.max(0, Math.round(u.uRegion.value)))
    if (patch !== lastPatch.current) {
      lastPatch.current = patch
      if (patch >= 0) {
        arrive.current = 1
        u.uArriveCenter.value.set(0, PATCHES[patch].seed[1], PATCHES[patch].seed[0])
      }
    }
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
    const sway = still ? 0 : 0.35 * Math.sin(clock.current * 0.12) * (1 - 0.7 * t[1])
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
