// Deterministic point-cloud geometry: a procedural brain and a node-link graph.
// Pure functions with a seeded RNG, so shapes are identical on every load and
// can be reused for a static fallback.

import { edgeExit, type Layout } from "./diagram-layout"
import { ICONS, type IconName } from "./icons"

export const PARTICLES = 10000

type Vec3 = [number, number, number]
type Rng = () => number

function mulberry32(seed: number): Rng {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gauss(r: Rng): number {
  const u = Math.max(r(), 1e-9)
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r())
}

function unitDir(r: Rng): Vec3 {
  const x = gauss(r)
  const y = gauss(r)
  const z = gauss(r)
  const l = Math.hypot(x, y, z) || 1
  return [x / l, y / l, z / l]
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// Cortical folds: warped sine ridges. Higher frequency means finer gyri.
const fold = (x: number, y: number, z: number) =>
  Math.sin(22 * x + 3.5 * Math.sin(14 * y + 4 * z)) * Math.sin(20 * z + 3 * Math.sin(16 * x + 2 * y))

// Grooves between folds (sulci): thin winding lines where particles are left out, so the surface
// reads as a folded brain instead of a smooth blob. Returns 0 inside a groove and 1 on a ridge.
function ridge(x: number, y: number, z: number): number {
  const a = Math.sin(17 * y + 4.5 * Math.sin(9 * z + 3 * x) + 3 * z)
  const b = Math.sin(14 * z + 4 * Math.sin(8 * y + 2 * x) + 2 * x)
  return smooth(0.07, 0.3, Math.min(Math.abs(a), Math.abs(b)))
}

// [x, y, z, part]: part 0 = hemispheres, 1 = cerebellum, 2 = brain stem.
type BrainSample = [number, number, number, number]

function brainPoint(r: Rng): BrainSample {
  const part = r()

  if (part < 0.82) {
    // Cerebral hemispheres: two ellipsoids with a thin gap between them, mostly surface.
    // Points that land in a groove are mostly rejected (retry a few times).
    let out: BrainSample = [0, 0, 0, 0]
    for (let attempt = 0; attempt < 6; attempt++) {
      const side = r() < 0.5 ? -1 : 1
      const d = unitDir(r)
      const taper = 1 - 0.22 * smooth(0.25, 1, d[2]) // narrower frontal lobe
      const lowerBulge = 1 + 0.12 * smooth(-0.2, -0.9, d[1]) * smooth(-0.6, 0.3, d[2]) // temporal lobe
      const shell = r() < 0.06 ? 0.85 + 0.15 * r() : 1
      const cx = side * 0.43
      const rx = 0.42 * taper * lowerBulge
      const ry = 0.56
      const rz = 0.95
      let x = cx + d[0] * rx
      let y = 0.1 + d[1] * ry
      let z = d[2] * rz
      const f = fold(x, y, z)
      const bump = 1 + 0.05 * f
      x = cx + d[0] * rx * bump * shell
      y = 0.1 + d[1] * ry * bump * shell
      z = d[2] * rz * bump * shell
      out = [x, y, z, 0]
      if (r() < 0.05 + 0.95 * ridge(x, y, z)) break
    }
    return out
  }

  if (part < 0.94) {
    // Cerebellum: small, finely ridged ellipsoid at the back and bottom.
    const d = unitDir(r)
    const ridge = 1 + 0.06 * Math.sin(46 * (d[1] * 0.3 + 0.3 * d[2]) + 3 * d[0])
    return [d[0] * 0.5 * ridge, -0.42 + d[1] * 0.22 * ridge, -0.64 + d[2] * 0.3 * ridge, 1]
  }

  // Brain stem: a short tilted cylinder.
  const t = r()
  const a = r() * Math.PI * 2
  const rad = 0.095 * (1 - 0.25 * t)
  return [Math.cos(a) * rad, -0.3 - t * 0.55 + Math.sin(a) * rad * 0.2, -0.28 - t * 0.12 + Math.sin(a) * rad, 2]
}

type Graph = { nodes: Vec3[]; edges: [number, number][]; hubs: Set<number> }

function buildGraph(r: Rng): Graph {
  const nodes: Vec3[] = []
  while (nodes.length < 34) {
    const d = unitDir(r)
    const k = Math.cbrt(r())
    const p: Vec3 = [d[0] * k * 1.15, d[1] * k * 0.75, d[2] * k * 1.0]
    // keep nodes from clumping
    if (nodes.every((n) => Math.hypot(n[0] - p[0], n[1] - p[1], n[2] - p[2]) > 0.26)) nodes.push(p)
  }
  const edgeSet = new Set<string>()
  const edges: [number, number][] = []
  nodes.forEach((p, i) => {
    const nearest = nodes
      .map((q, j) => ({ j, dist: Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 2)
    for (const { j } of nearest) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`
      if (!edgeSet.has(key)) {
        edgeSet.add(key)
        edges.push([i, j])
      }
    }
  })
  const hubs = new Set<number>()
  while (hubs.size < 7) hubs.add(Math.floor(r() * nodes.length))
  return { nodes, edges, hubs }
}

export type CloudData = {
  brain: Float32Array
  graph: Float32Array
  scatter: Float32Array
  seed: Float32Array
  tone: Float32Array
  /** Career patch per particle, see PATCHES. */
  region: Float32Array
}

// Career regions. The brain stands for one mind, and each section of the page owns a patch of it: not the
// anatomical lobes, just five areas spread over the side view (z is front to back, y is up), one per
// section: Industry, Research, Projects, Education, About. A patch is whatever is nearest one of these
// seeds, with a slow wobble on the border so the edges look organic rather than ruled.
export const PATCHES = [
  { id: "industry", seed: [0.55, 0.5] },
  { id: "research", seed: [-0.45, 0.55] },
  { id: "projects", seed: [0.5, -0.05] },
  { id: "education", seed: [-0.55, -0.1] },
  { id: "about", seed: [0.02, 0.18] },
] as const

function patchOf(x: number, y: number, z: number): number {
  const wz = z + 0.07 * Math.sin(9 * y + 3 * x)
  const wy = y + 0.07 * Math.sin(8 * z + 2 * x)
  let best = 0
  let bestD = Infinity
  PATCHES.forEach((p, i) => {
    const d = (wz - p.seed[0]) ** 2 + (wy - p.seed[1]) ** 2
    if (d < bestD) {
      bestD = d
      best = i
    }
  })
  return best
}

export function generateCloud(count = PARTICLES, seed = 7): CloudData {
  const r = mulberry32(seed)
  const graph = buildGraph(r)
  const nodeList = [...graph.hubs].concat([...Array(graph.nodes.length).keys()].filter((i) => !graph.hubs.has(i)))

  const brain = new Float32Array(count * 3)
  const g = new Float32Array(count * 3)
  const scatter = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const tone = new Float32Array(count)
  const region = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    const b = brainPoint(r)
    brain[i * 3] = b[0]
    brain[i * 3 + 1] = b[1] + 0.12 // recentre vertically
    brain[i * 3 + 2] = b[2]
    region[i] = patchOf(b[0], b[1] + 0.12, b[2])

    let p: Vec3
    if (r() < 0.72) {
      // along an edge
      const [a, c] = graph.edges[Math.floor(r() * graph.edges.length)]
      const t = r()
      const pa = graph.nodes[a]
      const pc = graph.nodes[c]
      p = [
        pa[0] + (pc[0] - pa[0]) * t + gauss(r) * 0.008,
        pa[1] + (pc[1] - pa[1]) * t + gauss(r) * 0.008,
        pa[2] + (pc[2] - pa[2]) * t + gauss(r) * 0.008,
      ]
    } else {
      // clustered around a node, hubs more often
      const idx = nodeList[Math.floor(Math.pow(r(), 1.6) * nodeList.length)]
      const n = graph.nodes[idx]
      const s = graph.hubs.has(idx) ? 0.05 : 0.03
      p = [n[0] + gauss(r) * s, n[1] + gauss(r) * s, n[2] + gauss(r) * s]
      if (graph.hubs.has(idx)) tone[i] = 1
    }
    g[i * 3] = p[0]
    g[i * 3 + 1] = p[1]
    g[i * 3 + 2] = p[2]

    scatter[i * 3] = gauss(r) * 0.55
    scatter[i * 3 + 1] = gauss(r) * 0.55
    scatter[i * 3 + 2] = gauss(r) * 0.55
    seeds[i] = r()
  }

  return { brain, graph: g, scatter, seed: seeds, tone, region }
}

// ---------------------------------------------------------------------------
// Diagram target: nodes become clusters, edges become lines of particles, and a
// share of the edge particles flow from source to target. Leftover particles form
// a faint field that fills the whole screen, so the diagram feels like it expands
// into the background.

export type DiagramBuffers = {
  /** Segment start (vec3). For static particles start equals end. */
  a: Float32Array
  /** Segment end (vec3). */
  b: Float32Array
  /** Per particle: phase, flowing (0 or 1), ambient (0 or 1), 1 / edge length in px. */
  p: Float32Array
}

export function createDiagramBuffers(count = PARTICLES): DiagramBuffers {
  return { a: new Float32Array(count * 3), b: new Float32Array(count * 3), p: new Float32Array(count * 4) }
}

// Where an icon's lines fall, as points in -0.5..0.5 (y down), found by drawing it to a small canvas.
export const dotIcon = (name: IconName): IconName => name

const iconCache = new Map<IconName, Float32Array>()
function iconPixels(name: IconName): Float32Array {
  const hit = iconCache.get(name)
  if (hit) return hit
  const S = 128
  let out = new Float32Array(0)
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas")
    canvas.width = S
    canvas.height = S
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (ctx) {
      ctx.scale(S / 48, S / 48)
      ctx.lineWidth = 1.5
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      ctx.strokeStyle = "white"
      for (const d of ICONS[name]) ctx.stroke(new Path2D(d))
      const { data } = ctx.getImageData(0, 0, S, S)
      const pts: number[] = []
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (data[(y * S + x) * 4 + 3] > 170) pts.push(x / S - 0.5, y / S - 0.5)
      out = new Float32Array(pts)
    }
  }
  iconCache.set(name, out)
  return out
}

export function fillDiagram(
  out: DiagramBuffers,
  layout: Layout,
  view: { width: number; height: number; k: number; iconSize: number },
  seed = 11,
) {
  const count = out.p.length / 4
  const r = mulberry32(seed)
  const { k } = view
  const wx = (px: number) => (px - view.width / 2) * k
  const wy = (py: number) => -(py - view.height / 2) * k
  const put = (i: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, p0: number, p1: number, p2: number, p3: number) => {
    out.a[i * 3] = ax
    out.a[i * 3 + 1] = ay
    out.a[i * 3 + 2] = az
    out.b[i * 3] = bx
    out.b[i * 3 + 1] = by
    out.b[i * 3 + 2] = bz
    out.p[i * 4] = p0
    out.p[i * 4 + 1] = p1
    out.p[i * 4 + 2] = p2
    out.p[i * 4 + 3] = p3
  }

  const nodeBudget = Math.floor(count * 0.6)
  const edgeBudget = Math.floor(count * 0.32)

  const edgeLen = layout.edges.map((e) => Math.max(40, Math.hypot(e.bx - e.ax, e.by - e.ay)))
  const edgeTotal = edgeLen.reduce((s, v) => s + v, 0) || 1
  const nodeWeight = layout.nodes.map((n) => Math.max(40, Math.sqrt(iconPixels(dotIcon(n.icon)).length / 2) * 4))
  const nodeTotal = nodeWeight.reduce((s, v) => s + v, 0) || 1

  let i = 0

  // Edges
  layout.edges.forEach((e, ei) => {
    const n = Math.round((edgeBudget * edgeLen[ei]) / edgeTotal)
    const dx = e.bx - e.ax
    const dy = e.by - e.ay
    const len = Math.max(1, Math.hypot(dx, dy))
    const ux = dx / len
    const uy = dy / len
    const t1 = Math.min(edgeExit(view.iconSize, ux, uy), len * 0.45)
    const t2 = Math.min(edgeExit(view.iconSize, -ux, -uy), len * 0.45)
    const sx = e.ax + ux * t1
    const sy = e.ay + uy * t1
    const ex = e.bx - ux * t2
    const ey = e.by - uy * t2
    const trackLen = Math.max(1, len - t1 - t2)
    for (let c = 0; c < n && i < count; c++, i++) {
      const jitter = gauss(r) * 1.3 * k
      const jx = -uy * jitter
      const jy = ux * jitter
      const z = gauss(r) * 0.03
      if (r() < 0.35) {
        put(i, wx(sx) + jx, wy(sy) + jy, z, wx(ex) + jx, wy(ey) + jy, z, r(), 1, 0, 1 / trackLen)
      } else {
        const t = r()
        const px = wx(sx + (ex - sx) * t) + jx
        const py = wy(sy + (ey - sy) * t) + jy
        put(i, px, py, z, px, py, z, 0, 0, 0, 0)
      }
    }
  })

  // Nodes: each component's symbol is built from dots placed along its lines, plus a faint halo.
  layout.nodes.forEach((n, ni) => {
    const cnt = Math.round((nodeBudget * nodeWeight[ni]) / nodeTotal)
    const px = iconPixels(dotIcon(n.icon))
    const npx = px.length / 2
    for (let c = 0; c < cnt && i < count; c++, i++) {
      let sx: number
      let sy: number
      if (npx > 0 && r() < 0.97) {
        const j = Math.floor(r() * npx)
        sx = n.x + (px[j * 2] + (r() - 0.5) / 128) * view.iconSize
        sy = n.y + (px[j * 2 + 1] + (r() - 0.5) / 128) * view.iconSize
      } else {
        sx = n.x + gauss(r) * view.iconSize * 0.28
        sy = n.y + gauss(r) * view.iconSize * 0.28
      }
      const z = gauss(r) * 0.02
      // w = -1 marks a symbol dot, which the shader draws denser and brighter than edge dots
      put(i, wx(sx), wy(sy), z, wx(sx), wy(sy), z, 0, 0, 0, -1)
    }
  })

  // Ambient field across (and beyond) the viewport
  for (; i < count; i++) {
    const x = (r() - 0.5) * view.width * 1.5 * k
    const y = (r() - 0.5) * view.height * 1.5 * k
    const z = (r() - 0.5) * 1.6
    put(i, x, y, z, x, y, z, 0, 0, 1, 0)
  }
}
