import type { Diagram } from "@/content"
import { Icon } from "@/components/diagram/icon"
import { DEFAULT_ICON, layoutDiagram } from "@/lib/diagram-layout"

const SIZE = 34 // symbol size inside the teaser's own coordinate space

// A small, label-free preview of a system's shape: its symbols in reading order, joined by moving dots.
// Drawn on the server, no script. The motion stops for visitors who prefer reduced motion.
export function DiagramTeaser({ diagram }: { diagram: Diagram }) {
  const layout = layoutDiagram(diagram, 640, { colWidth: 1, pitch: 46 })
  const xs = layout.nodes.map((n) => n.x)
  const ys = layout.nodes.map((n) => n.y)
  const pad = SIZE / 2 + 4
  const x0 = Math.min(...xs) - pad
  const y0 = Math.min(...ys) - pad
  const w = Math.max(...xs) + pad - x0
  const h = Math.max(...ys) + pad - y0
  const trim = SIZE / 2 + 2

  return (
    <svg aria-hidden="true" viewBox={`${x0} ${y0} ${w} ${h}`} className="text-kind block h-auto w-full max-h-32">
      {layout.edges.map((e, i) => {
        const dx = e.bx - e.ax
        const dy = e.by - e.ay
        const len = Math.hypot(dx, dy) || 1
        const x1 = e.ax + (dx / len) * trim
        const y1 = e.ay + (dy / len) * trim
        const x2 = e.bx - (dx / len) * trim
        const y2 = e.by - (dy / len) * trim
        const d = `M${x1} ${y1}L${x2} ${y2}`
        return (
          <g key={`${e.from}-${e.to}`}>
            <path d={d} stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.25" fill="none" strokeDasharray="3 5" />
            <circle r="2.6" fill="currentColor" className="motion-reduce:hidden">
              <animateMotion dur="2.6s" begin={`${(i * 0.43) % 2.6}s`} repeatCount="indefinite" path={d} />
            </circle>
          </g>
        )
      })}
      {layout.nodes.map((n) => (
        <svg key={n.id} x={n.x - SIZE / 2} y={n.y - SIZE / 2} width={SIZE} height={SIZE} viewBox="0 0 48 48">
          <Icon name={n.icon ?? DEFAULT_ICON[n.group]} size={48} strokeWidth={2.2} />
        </svg>
      ))}
    </svg>
  )
}
