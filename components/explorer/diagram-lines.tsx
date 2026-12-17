import { edgeExit, type Layout } from "@/lib/diagram-layout"

// Static 2D drawing of a diagram. Used when WebGL is unavailable, when the user
// prefers reduced motion, or on narrow screens. Flow is shown with moving dashes
// only when motion is allowed (see .flow-dash in globals.css).
export function DiagramLines({ layout }: { layout: Layout }) {
  return (
    <svg aria-hidden="true" width={layout.width} height={layout.height} className="absolute inset-0">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" className="fill-kind" />
        </marker>
      </defs>
      {layout.edges.map((e) => {
        const dx = e.bx - e.ax
        const dy = e.by - e.ay
        const len = Math.hypot(dx, dy) || 1
        const t1 = edgeExit(layout.iconPx, dx / len, dy / len)
        const t2 = edgeExit(layout.iconPx, -dx / len, -dy / len)
        const x1 = e.ax + (dx / len) * t1
        const y1 = e.ay + (dy / len) * t1
        const x2 = e.bx - (dx / len) * t2
        const y2 = e.by - (dy / len) * t2
        return (
          <line
            key={`${e.from}-${e.to}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className="flow-dash stroke-kind"
            strokeWidth="1.5"
            markerEnd="url(#arrow)"
          />
        )
      })}
    </svg>
  )
}
