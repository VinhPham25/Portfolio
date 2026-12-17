"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Cog, Monitor } from "lucide-react"
import type { Diagram, NodeGroup } from "@/content"
import { layoutDiagram } from "@/lib/diagram-layout"
import { useReducedMotion } from "@/lib/capabilities"

const CARD_W = 132
const CARD_H = 84
const LAYOUT_W = 760

// A drawn shape per kind of component, so a database looks like a database.
function Glyph({ group }: { group: NodeGroup }) {
  const common = { width: 36, height: 36, viewBox: "0 0 36 36", fill: "none", stroke: "currentColor", strokeWidth: 1.5, "aria-hidden": true } as const
  switch (group) {
    case "store":
      return (
        <svg {...common}>
          <ellipse cx="18" cy="9" rx="11" ry="4" />
          <path d="M7 9v18c0 2.2 4.9 4 11 4s11-1.8 11-4V9" />
          <path d="M7 18c0 2.2 4.9 4 11 4s11-1.8 11-4" />
        </svg>
      )
    case "input":
      return (
        <svg {...common}>
          <path d="M9 4h13l6 6v22H9z" />
          <path d="M22 4v6h6" />
          <path d="M14 17h9M14 22h9M14 27h6" />
        </svg>
      )
    case "model":
      return (
        <svg {...common}>
          <rect x="9" y="9" width="18" height="18" rx="2" />
          <rect x="14" y="14" width="8" height="8" />
          <path d="M14 4v5M22 4v5M14 27v5M22 27v5M4 14h5M4 22h5M27 14h5M27 22h5" />
        </svg>
      )
    case "process":
      return <Cog size={36} strokeWidth={1.5} aria-hidden="true" />
    case "output":
      return <Monitor size={36} strokeWidth={1.5} aria-hidden="true" />
  }
}

const GROUP_WORD: Record<NodeGroup, string> = {
  input: "Input",
  process: "Process",
  model: "Model",
  store: "Data store",
  output: "Output",
}

type Props = { diagram: Diagram; accent: string; maxHeight?: number }

// Laid out at a fixed size, then scaled down to fit the panel it sits in.
export function ComponentDiagram({ diagram, accent, maxHeight = 520 }: Props) {
  const width = LAYOUT_W
  const box = useRef<HTMLDivElement>(null)
  const [boxW, setBoxW] = useState(LAYOUT_W)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setBoxW(el.clientWidth))
    ro.observe(el)
    setBoxW(el.clientWidth)
    return () => ro.disconnect()
  }, [])
  const reduced = useReducedMotion()
  const [selected, setSelected] = useState<string | null>(null)
  const layout = useMemo(
    () => layoutDiagram(diagram, width - CARD_W, { colWidth: CARD_W + 24, pitch: CARD_H + 20 }),
    [diagram, width],
  )
  const pad = CARD_W / 2
  const w = layout.width + CARD_W
  const h = layout.height + CARD_H
  const node = layout.nodes.find((n) => n.id === selected)
  const scale = Math.min(1, boxW / (layout.width + CARD_W), maxHeight / (layout.height + CARD_H))
  const touches = (e: { from: string; to: string }) => selected !== null && (e.from === selected || e.to === selected)

  return (
    <div ref={box}>
      <div className="mx-auto" style={{ width: w * scale, height: h * scale }}>
      <div className="relative origin-top-left" style={{ width: w, height: h, transform: `scale(${scale})` }}>
        <svg aria-hidden="true" width={w} height={h} className="absolute inset-0">
          {layout.edges.map((e) => {
            const ax = e.ax + pad
            const ay = e.ay + CARD_H / 2
            const bx = e.bx + pad
            const by = e.by + CARD_H / 2
            const horizontal = Math.abs(bx - ax) >= Math.abs(by - ay)
            const d = horizontal
              ? `M${ax} ${ay} C${(ax + bx) / 2} ${ay} ${(ax + bx) / 2} ${by} ${bx} ${by}`
              : `M${ax} ${ay} C${ax} ${(ay + by) / 2} ${bx} ${(ay + by) / 2} ${bx} ${by}`
            const len = Math.hypot(bx - ax, by - ay)
            const on = touches(e)
            const dim = selected !== null && !on
            return (
              <g key={`${e.from}-${e.to}`} style={{ opacity: dim ? 0.25 : 1, transition: "opacity 300ms var(--ease-out-expo)" }}>
                <path d={d} fill="none" stroke={on ? accent : "var(--color-signal-3)"} strokeWidth={on ? 2 : 1.25} strokeDasharray={on ? undefined : "4 6"} />
                {reduced ? null : (
                  <circle r={3.5} fill={accent}>
                    <animateMotion dur={`${Math.max(2.2, len / 60)}s`} repeatCount="indefinite" path={d} />
                  </circle>
                )}
              </g>
            )
          })}
        </svg>

        {layout.nodes.map((n) => {
          const on = selected === n.id
          const isModel = n.group === "model"
          return (
            <button
              key={n.id}
              type="button"
              aria-pressed={on}
              onMouseEnter={() => setSelected(n.id)}
              onMouseLeave={() => setSelected(null)}
              onFocus={() => setSelected(n.id)}
              onBlur={() => setSelected(null)}
              className="absolute flex cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border bg-ink px-2 text-center transition-colors duration-200 ease-out-expo"
              style={{
                left: n.x + pad - CARD_W / 2,
                top: n.y,
                width: CARD_W,
                height: CARD_H,
                borderColor: on || isModel ? accent : "var(--color-line)",
                color: on || isModel ? accent : "var(--color-signal)",
              }}
            >
              <Glyph group={n.group} />
              <span className="line-clamp-2 text-xs text-signal">{n.label}</span>
            </button>
          )
        })}
      </div>
      </div>

      <p className="mt-6 min-h-12 text-sm text-signal-2" aria-live="polite">
        {node ? (
          <>
            <span className="font-mono text-xs" style={{ color: accent }}>
              {GROUP_WORD[node.group]}
            </span>{" "}
            {node.label}
            {node.note ? `. ${node.note}` : ""}
          </>
        ) : (
          "Hover a component to see how it connects."
        )}
      </p>

      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-signal-3">
        {(Object.keys(GROUP_WORD) as NodeGroup[])
          .filter((g) => diagram.nodes.some((n) => n.group === g))
          .map((g) => (
            <li key={g} className="flex items-center gap-2">
              <span className="scale-50 text-signal-3">
                <Glyph group={g} />
              </span>
              {GROUP_WORD[g]}
            </li>
          ))}
      </ul>
    </div>
  )
}
