// Layered, snake-wrapped layout for system diagrams. Pure and deterministic.
//
//   1. Layer nodes by longest path (back edges from cycles are ignored).
//   2. Pull source nodes next to their first consumer, which shortens edges.
//   3. Order nodes inside each layer to reduce crossings (barycenter sweeps).
//   4. Wrap layers into rows, alternating direction (snake), so long chains fit.
//
// Output is in pixels inside the given rectangle.

import type { Diagram, NodeGroup } from "../content/types"
import type { IconName } from "./icons"

/** Size of a component's symbol in the full diagram, in px. */
export const ICON_PX = 76

/**
 * How far from a component's center a line should start (or stop) when heading in direction (ux, uy):
 * clear of the symbol, and clear of the label that sits below it.
 */
export function edgeExit(size: number, ux: number, uy: number): number {
  const half = size / 2 + 8
  const down = half + 44
  const reach = uy > 0 ? down : half
  const tx = Math.abs(ux) > 1e-6 ? half / Math.abs(ux) : Infinity
  const ty = Math.abs(uy) > 1e-6 ? reach / Math.abs(uy) : Infinity
  return Math.min(tx, ty)
}

export const DEFAULT_ICON: Record<NodeGroup, IconName> = {
  input: "document",
  process: "gear",
  model: "model",
  store: "database",
  output: "monitor",
}

export type LayoutNode = {
  id: string
  label: string
  group: NodeGroup
  icon: IconName
  note?: string
  tag?: string
  x: number
  y: number
  layer: number
  row: number
  /** Order of appearance, used for staggered reveals. */
  index: number
}

export type LayoutEdge = {
  from: string
  to: string
  label?: string
  ax: number
  ay: number
  bx: number
  by: number
}

export type Layout = {
  nodes: LayoutNode[]
  edges: LayoutEdge[]
  width: number
  height: number
  rows: number
  cols: number
  /** Symbol size that fits this layout without labels running into the next symbol. */
  iconPx: number
}

export type LayoutOptions = {
  /** Minimum horizontal space per layer, in px. */
  colWidth: number
  /** Minimum vertical space per node in a layer, in px. */
  pitch: number
  /** Total height. If omitted, it is derived from the content. */
  height?: number
}

export function layoutDiagram(d: Diagram, width: number, opts: LayoutOptions): Layout {
  const ids = d.nodes.map((n) => n.id)
  const out = new Map<string, string[]>(ids.map((i) => [i, []]))
  const inc = new Map<string, string[]>(ids.map((i) => [i, []]))
  for (const e of d.edges) {
    out.get(e.from)?.push(e.to)
    inc.get(e.to)?.push(e.from)
  }

  // 1. Find back edges with a DFS, starting from input nodes.
  const back = new Set<string>()
  const state = new Map<string, 0 | 1 | 2>()
  const visit = (u: string) => {
    state.set(u, 1)
    for (const v of out.get(u) ?? []) {
      const s = state.get(v) ?? 0
      if (s === 1) back.add(`${u}>${v}`)
      else if (s === 0) visit(v)
    }
    state.set(u, 2)
  }
  const starts = [...d.nodes.filter((n) => n.group === "input").map((n) => n.id), ...ids]
  for (const s of starts) if ((state.get(s) ?? 0) === 0) visit(s)

  const fwd = d.edges.filter((e) => !back.has(`${e.from}>${e.to}`))
  const fwdOut = new Map<string, string[]>(ids.map((i) => [i, []]))
  const fwdIn = new Map<string, string[]>(ids.map((i) => [i, []]))
  for (const e of fwd) {
    fwdOut.get(e.from)?.push(e.to)
    fwdIn.get(e.to)?.push(e.from)
  }

  // Longest-path layering over the forward DAG (Kahn order).
  const layer = new Map<string, number>(ids.map((i) => [i, 0]))
  const indeg = new Map<string, number>(ids.map((i) => [i, fwdIn.get(i)!.length]))
  const queue = ids.filter((i) => indeg.get(i) === 0)
  while (queue.length) {
    const u = queue.shift()!
    for (const v of fwdOut.get(u)!) {
      layer.set(v, Math.max(layer.get(v)!, layer.get(u)! + 1))
      indeg.set(v, indeg.get(v)! - 1)
      if (indeg.get(v) === 0) queue.push(v)
    }
  }

  // 2. Sources sit just before their earliest consumer.
  for (const id of ids) {
    if (fwdIn.get(id)!.length === 0 && fwdOut.get(id)!.length > 0) {
      const first = Math.min(...fwdOut.get(id)!.map((v) => layer.get(v)!))
      layer.set(id, Math.max(0, first - 1))
    }
  }

  const maxLayer = Math.max(...layer.values())
  const layers: string[][] = Array.from({ length: maxLayer + 1 }, () => [])
  for (const id of ids) layers[layer.get(id)!].push(id)

  // 3. Barycenter ordering.
  const pos = new Map<string, number>()
  const refresh = () =>
    layers.forEach((ls) => ls.forEach((id, i) => pos.set(id, ls.length > 1 ? i / (ls.length - 1) : 0.5)))
  refresh()
  for (let pass = 0; pass < 4; pass++) {
    for (const ls of layers) {
      const score = (id: string) => {
        const nb = [...(inc.get(id) ?? []), ...(out.get(id) ?? [])]
        return nb.length ? nb.reduce((s, n) => s + (pos.get(n) ?? 0.5), 0) / nb.length : pos.get(id)!
      }
      const keyed = ls.map((id, i) => ({ id, i, s: score(id) }))
      keyed.sort((a, b) => a.s - b.s || a.i - b.i)
      ls.splice(0, ls.length, ...keyed.map((k) => k.id))
    }
    refresh()
  }

  // 4. Snake wrap.
  const L = layers.length
  const maxCols = Math.max(2, Math.floor(width / opts.colWidth))
  const rows = Math.ceil(L / maxCols)
  const cols = Math.ceil(L / rows)
  const colW = width / cols

  const rowCounts = Array.from({ length: rows }, (_, r) =>
    Math.max(1, ...layers.slice(r * cols, (r + 1) * cols).map((ls) => ls.length)),
  )
  const rowHeights = rowCounts.map((n) => Math.max(n * opts.pitch + 64, 200))
  const height = opts.height ?? rowHeights.reduce((a, b) => a + b, 0)
  const scale = opts.height ? opts.height / rowHeights.reduce((a, b) => a + b, 0) : 1
  const rowTop: number[] = []
  rowHeights.reduce((acc, h, i) => {
    rowTop[i] = acc
    return acc + h * scale
  }, 0)

  let minPitch = opts.pitch
  layers.forEach((ls, l) => {
    if (ls.length > 1) minPitch = Math.min(minPitch, (rowHeights[Math.floor(l / cols)] * scale - 48) / ls.length)
  })
  const iconPx = Math.round(Math.min(ICON_PX, Math.max(44, minPitch - 56)))

  const nodeMap = new Map<string, LayoutNode>()
  d.nodes.forEach((n, index) => {
    const l = layer.get(n.id)!
    const r = Math.floor(l / cols)
    let c = l % cols
    if (r % 2 === 1) c = cols - 1 - c
    const ls = layers[l]
    const i = ls.indexOf(n.id)
    const rh = rowHeights[r] * scale
    const pitch = Math.min(opts.pitch, (rh - 48) / ls.length)
    nodeMap.set(n.id, {
      id: n.id,
      label: n.label,
      group: n.group,
      icon: n.icon ?? DEFAULT_ICON[n.group],
      note: n.note,
      tag: n.tag,
      x: (c + 0.5) * colW,
      y: rowTop[r] + rh / 2 + (i - (ls.length - 1) / 2) * pitch - 12,
      layer: l,
      row: r,
      index,
    })
  })

  // Edges; opposite pairs are pushed apart so both stay visible.
  const pair = new Set(d.edges.map((e) => `${e.from}>${e.to}`))
  const edges: LayoutEdge[] = d.edges.map((e) => {
    const a = nodeMap.get(e.from)!
    const b = nodeMap.get(e.to)!
    let ax = a.x
    let ay = a.y
    let bx = b.x
    let by = b.y
    if (pair.has(`${e.to}>${e.from}`)) {
      const dx = bx - ax
      const dy = by - ay
      const len = Math.hypot(dx, dy) || 1
      const ox = (-dy / len) * 7
      const oy = (dx / len) * 7
      ax += ox
      ay += oy
      bx += ox
      by += oy
    }
    return { from: e.from, to: e.to, label: e.label, ax, ay, bx, by }
  })

  return { nodes: [...nodeMap.values()], edges, width, height, rows, cols, iconPx }
}

export function translateLayout(l: Layout, dx: number, dy: number): Layout {
  return {
    ...l,
    nodes: l.nodes.map((n) => ({ ...n, x: n.x + dx, y: n.y + dy })),
    edges: l.edges.map((e) => ({ ...e, ax: e.ax + dx, ay: e.ay + dy, bx: e.bx + dx, by: e.by + dy })),
  }
}
