// Line icons for diagram components, drawn on a 48 x 48 grid. One source of truth: the same
// paths are drawn as SVG (teaser, fallback, overlay) and sampled into dots (the 3D diagram).

export type IconName =
  | "database" | "cache" | "document" | "camera" | "mic" | "wave" | "agent" | "model" | "embed" | "graph"
  | "filter" | "search" | "gear" | "server" | "chat" | "person" | "people" | "monitor" | "bell" | "chart"
  | "node" | "robot" | "cursor" | "box" | "cycle" | "scan" | "branch" | "bulb" | "check"

const r2 = (n: number) => Math.round(n * 100) / 100
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`
const line = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1}L${x2} ${y2}`

function gearPath(): string {
  const pts: string[] = []
  for (let k = 0; k < 8; k++) {
    for (const [da, rad] of [[-15, 12.5], [-9, 18], [9, 18], [15, 12.5]] as const) {
      const a = ((k * 45 + da) * Math.PI) / 180
      pts.push(`${r2(24 + rad * Math.cos(a))} ${r2(24 + rad * Math.sin(a))}`)
    }
  }
  return `M${pts.join("L")}z`
}

function network(): string[] {
  const left: [number, number][] = [[9, 15], [9, 33]]
  const mid: [number, number][] = [[24, 8], [24, 24], [24, 40]]
  const right: [number, number][] = [[39, 24]]
  const out: string[] = []
  for (const a of left) for (const b of mid) out.push(line(a[0] + 4, a[1], b[0] - 4, b[1]))
  for (const a of mid) for (const b of right) out.push(line(a[0] + 4, a[1], b[0] - 4, b[1]))
  for (const [x, y] of [...left, ...mid, ...right]) out.push(circle(x, y, 3.5))
  return out
}

export const ICONS: Record<IconName, string[]> = {
  // Three stacked discs: a database reads as a database.
  database: [
    "M9 10a15 5 0 1 0 30 0a15 5 0 1 0-30 0",
    "M9 10v8a15 5 0 0 0 30 0v-8",
    "M9 18v8a15 5 0 0 0 30 0v-8",
    "M9 26v8a15 5 0 0 0 30 0v-8",
  ],
  cache: ["M27 4L10 27h12l-3 17L38 21H26z"],
  document: ["M12 5h17l8 8v30H12z", "M29 5v8h8", "M18 22h14", "M18 29h14", "M18 36h8"],
  camera: ["M5 15h10l3-5h12l3 5h10v24H5z", circle(24, 27, 7)],
  mic: ["M18 14a6 6 0 0 1 12 0v10a6 6 0 0 1-12 0z", "M11 22a13 13 0 0 0 26 0", "M24 35v8", "M17 43h14"],
  wave: ["M3 24h7l4-13 6 26 6-20 4 10 3-3h12"],
  // An AI agent or language model: a head with an antenna and a spark.
  agent: [
    "M10 17h28a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V21a4 4 0 0 1 4-4z",
    "M24 17V9",
    circle(24, 7, 2),
    circle(17, 28, 2.5),
    circle(31, 28, 2.5),
    "M18 35h12",
    "M6 27H3",
    "M42 27h3",
  ],
  model: network(),
  embed: ["M8 6v34h34", circle(17, 30, 2.6), circle(23, 21, 2.6), circle(29, 29, 2.6), circle(33, 16, 2.6), circle(39, 24, 2.6), circle(16, 17, 2.6)],
  graph: [line(24, 12, 10, 34), line(24, 12, 38, 34), line(10, 34, 38, 34), circle(24, 9, 4.5), circle(9, 36, 4.5), circle(39, 36, 4.5)],
  filter: ["M5 8h38L28 25v15l-8 4V25z"],
  search: [circle(21, 21, 12), "M30 30l12 12"],
  gear: [gearPath(), circle(24, 24, 5)],
  server: ["M7 7h34v14H7z", "M7 27h34v14H7z", circle(13, 14, 1.3), circle(13, 34, 1.3), "M20 14h15", "M20 34h15"],
  chat: ["M5 8h38v24H21l-9 8v-8H5z", "M13 17h22", "M13 24h14"],
  person: [circle(24, 14, 7), "M9 43c0-10 6-15 15-15s15 5 15 15"],
  people: [circle(17, 15, 6), "M5 41c0-9 5-13 12-13s12 4 12 13", circle(33, 14, 5), "M32 27c6 0 11 4 11 12"],
  monitor: ["M4 7h40v26H4z", "M17 41h14", "M24 33v8", "M10 27l7-9 6 5 8-10"],
  bell: ["M24 5c-8 0-12 6-12 14v8l-4 6h32l-4-6v-8c0-8-4-14-12-14z", "M19 39a5 5 0 0 0 10 0"],
  chart: ["M5 43h38", "M11 29h7v14h-7z", "M21 20h7v23h-7z", "M31 10h7v33h-7z"],
  robot: ["M6 43h22", "M17 43V31", circle(17, 27, 4), "M20 24L32 14", circle(34, 12, 4), "M37 14l6 3", "M37 10l6-3"],
  cursor: ["M10 5l9 36 5-14 14-5z", "M26 29l10 10"],
  box: ["M24 4l18 10v20L24 44 6 34V14z", "M6 14l18 10 18-10", "M24 24v20"],
  cycle: ["M39 20a15 15 0 0 0-27-5", "M11 5v10h10", "M9 28a15 15 0 0 0 27 5", "M37 43V33H27"],
  scan: ["M5 16V6h10", "M33 6h10v10", "M43 32v10H33", "M15 42H5V32", "M10 24h28"],
  branch: [circle(12, 10, 4), circle(12, 38, 4), circle(37, 12, 4), "M12 14v20", "M12 30c0-8 6-9 12-9s13-1 13-5"],
  bulb: ["M24 4a12 12 0 0 0-7 22c1.5 1.5 2 3 2 6h10c0-3 .5-4.5 2-6A12 12 0 0 0 24 4z", "M19 38h10", "M21 43h6"],
  // A plain node: a ring with a bright core. Used in the dot diagram for components whose symbol would not be obvious.
  node: [circle(24, 24, 17), circle(24, 24, 4)],
  check: [circle(24, 24, 19), "M14 25l7 7 13-15"],
}
