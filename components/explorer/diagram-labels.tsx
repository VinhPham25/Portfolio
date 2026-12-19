"use client"

import { useState } from "react"
import { Icon } from "@/components/diagram/icon"
import { edgeExit, type Layout } from "@/lib/diagram-layout"

type Props = {
  layout: Layout
  /** Drives the fade-in; components appear one after another in reading order. */
  visible: boolean
  selectedId: string | null
  onSelect: (id: string | null) => void
  /** True when the dots draw the symbols; the crisp ones then sit faintly on top of them. */
  dotted: boolean
}

// Every component: its symbol, its label, and the highlight for the lines that touch it. Sits over the
// canvas (dots) or over the 2D drawing. Hover or focus a component to see what it connects to.
export function DiagramLabels({ layout, visible, selectedId, onSelect, dotted }: Props) {
  const [hovered, setHovered] = useState<string | null>(null)
  const active = hovered ?? selectedId
  const linked = new Set<string>()
  if (active) {
    linked.add(active)
    for (const e of layout.edges) {
      if (e.from === active) linked.add(e.to)
      if (e.to === active) linked.add(e.from)
    }
  }

  return (
    <>
      {/* Highlight for the lines connected to the active component. */}
      <svg aria-hidden="true" width={layout.width} height={layout.height} className="pointer-events-none absolute inset-0">
        {layout.edges.map((e) => {
          if (!active || (e.from !== active && e.to !== active)) return null
          const dx = e.bx - e.ax
          const dy = e.by - e.ay
          const len = Math.hypot(dx, dy) || 1
          const t1 = Math.min(edgeExit(layout.iconPx, dx / len, dy / len), len * 0.45)
          const t2 = Math.min(edgeExit(layout.iconPx, -dx / len, -dy / len), len * 0.45)
          const x1 = e.ax + (dx / len) * t1
          const y1 = e.ay + (dy / len) * t1
          const x2 = e.bx - (dx / len) * t2
          const y2 = e.by - (dy / len) * t2
          const d = `M${x1} ${y1}L${x2} ${y2}`
          return (
            <g key={`${e.from}-${e.to}`} className="text-kind">
              <path d={d} stroke="currentColor" strokeWidth="2" fill="none" />
              <circle r="3.5" fill="currentColor" className="motion-reduce:hidden">
                <animateMotion dur={`${Math.max(1.2, len / 140)}s`} repeatCount="indefinite" path={d} />
              </circle>
            </g>
          )
        })}
      </svg>

      {layout.edges.map((e) => {
        if (!e.label) return null
        // Sits beside its line (not on it), in the same plain style as the component labels.
        const dx = e.bx - e.ax
        const dy = e.by - e.ay
        const len = Math.hypot(dx, dy) || 1
        let nx = -dy / len
        let ny = dx / len
        if (ny < -0.01 || (Math.abs(ny) <= 0.01 && nx < 0)) {
          nx = -nx
          ny = -ny
        }
        const half = e.label.length * 3.6
        const off = 12 + Math.abs(nx) * half + Math.abs(ny) * 8
        return (
          <span
            key={`${e.from}-${e.to}-label`}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-sm whitespace-nowrap text-signal-2 transition-opacity duration-700 ease-out-expo"
            style={{
              left: (e.ax + e.bx) / 2 + nx * off,
              top: (e.ay + e.by) / 2 + ny * off,
              opacity: visible ? (active ? 0.3 : 1) : 0,
              transitionDelay: visible && !active ? "250ms" : "0ms",
            }}
          >
            {e.label}
          </span>
        )
      })}

      {layout.nodes.map((n) => {
        const selected = selectedId === n.id
        const dim = active !== null && !linked.has(n.id)
        const on = active === n.id
        return (
          <button
            key={n.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(selected ? null : n.id)}
            onPointerEnter={() => setHovered(n.id)}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered(n.id)}
            onBlur={() => setHovered(null)}
            className="absolute flex w-[156px] -translate-x-1/2 cursor-pointer flex-col items-center gap-2 rounded-sm text-center outline-offset-4 transition-opacity duration-700 ease-out-expo"
            style={{
              left: n.x,
              top: n.y - layout.iconPx / 2,
              opacity: visible ? (dim ? 0.3 : 1) : 0,
              transitionDelay: visible && !active ? `${60 + n.index * 35}ms` : "0ms",
            }}
          >
            {n.tag ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-full left-1/2 mb-2 flex -translate-x-1/2 flex-col items-center gap-1 text-kind"
              >
                <span className="font-mono text-xs whitespace-nowrap">{n.tag}</span>
                <span className="block h-2 border-t border-r border-l border-current" style={{ width: layout.iconPx + 16 }} />
              </span>
            ) : null}
            <span
              className={`transition-colors duration-200 ease-out-expo ${on ? "text-signal" : "text-kind"}`}
              style={{ width: layout.iconPx, height: layout.iconPx }}
            >
              {/* With WebGL the dots draw the symbol; this crisp one is only for the flat fallback. */}
              {dotted ? null : <Icon name={n.icon} size={layout.iconPx} strokeWidth={on ? 2 : 1.6} />}
            </span>
            <span className="text-sm text-signal">{n.label}</span>
            {selected && n.note ? <span className="text-xs text-signal-2">{n.note}</span> : null}
          </button>
        )
      })}
    </>
  )
}
