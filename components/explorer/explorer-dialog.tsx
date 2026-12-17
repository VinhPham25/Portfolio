"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { X } from "lucide-react"
import type { System } from "@/content"
import { explorer, useExplorer } from "@/lib/explorer-store"
import { useReducedMotion, useViewportSize, useWebGL } from "@/lib/capabilities"
import { layoutDiagram, translateLayout } from "@/lib/diagram-layout"
import { DiagramLabels } from "./diagram-labels"
import { DiagramLines } from "./diagram-lines"

const RAIL = 400 // left rail width in px (wide screens)
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function ExplorerDialog({ systems }: { systems: System[] }) {
  const { activeId, lastId } = useExplorer()
  const viewport = useViewportSize()
  const reduced = useReducedMotion()
  const webgl = useWebGL()
  const panel = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const [selected, setSelected] = useState<{ id: string; node: string } | null>(null)
  const [shown, setShown] = useState(false)

  const system = systems.find((s) => s.id === (activeId ?? lastId)) ?? null
  const open = activeId !== null
  const wide = viewport.width >= 1024
  // Narrow screens and no-WebGL / reduced-motion visitors get the 2D drawing.
  const use3d = webgl && !reduced && wide

  // Diagram rectangle: right of the rail on wide screens, below the text otherwise.
  const area = useMemo(() => {
    const width = wide ? viewport.width - RAIL - 96 : viewport.width - 48
    const height = wide ? viewport.height - 160 : Math.max(360, viewport.height * 0.5)
    return { width: Math.max(320, width), height, left: wide ? RAIL + 48 : 24, top: wide ? 96 : 0 }
  }, [viewport, wide])

  const layout = useMemo(() => {
    if (!system?.diagram) return null
    return layoutDiagram(system.diagram, area.width, {
      colWidth: 190,
      pitch: 132,
      height: wide ? area.height : undefined,
    })
  }, [system, area, wide])

  // Fade-in of labels, after the canvas has started morphing.
  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => setShown(true), reduced ? 0 : 2450)
    return () => {
      window.clearTimeout(t)
      setShown(false)
    }
  }, [open, reduced, activeId])

  // Publish the layout (in screen pixels) for the canvas, and clear it when closed.
  useEffect(() => {
    if (open && layout && system && use3d) {
      explorer.setLayout(translateLayout(layout, area.left, area.top), system.id)
    } else {
      explorer.setLayout(null, null)
    }
  }, [open, layout, system, use3d, area])

  // Focus, scroll lock, inert page, Escape, focus trap.
  useEffect(() => {
    if (!open) return
    const root = document.getElementById("page-root")
    const scrollY = window.scrollY
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    root?.setAttribute("inert", "")
    closeButton.current?.focus({ preventScroll: true })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        explorer.close()
        return
      }
      if (e.key !== "Tab" || !panel.current) return
      const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.documentElement.style.overflow = prevOverflow
      root?.removeAttribute("inert")
      window.scrollTo(0, scrollY)
    }
  }, [open])

  if (!system) return null
  const selectedNode = selected?.id === system.id ? selected.node : null

  return (
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="explorer-title"
      aria-hidden={!open}
      inert={!open}
      className={`fixed inset-0 z-30 scroll-pt-24 overflow-y-auto overscroll-contain transition-opacity duration-400 ease-out-expo lg:overflow-hidden ${
        open ? "opacity-100" : "pointer-events-none opacity-0"
      } ${!use3d ? "bg-ink" : ""} kind-${system.kind}`}
    >
      <button
        ref={closeButton}
        type="button"
        onClick={() => explorer.close()}
        className="fixed top-4 right-4 z-40 inline-flex cursor-pointer items-center gap-2 rounded-sm border border-line bg-ink px-4 py-2 text-sm text-signal transition-colors duration-200 ease-out-expo hover:border-signal lg:top-6 lg:right-8"
      >
        <X aria-hidden="true" size={20} strokeWidth={1.5} />
        Close
        <span className="font-mono text-xs text-signal-3">Esc</span>
      </button>

      <div className="flex min-h-full flex-col lg:block">
        {/* Rail: the text version of the system. Always present, and the only content that matters if the diagram fails. */}
        <section className="px-6 pt-24 pb-8 lg:absolute lg:inset-y-0 lg:left-0 lg:w-[400px] lg:overflow-y-auto lg:px-8 lg:pt-24">
          <p className="font-mono text-sm tabular-nums text-signal-3">{system.dates}</p>
          <h2 id="explorer-title" className="mt-2 text-2xl font-semibold">
            {system.title}
          </h2>
          <p className="mt-2 text-sm text-signal-2">{system.org}</p>
          {system.role ? <p className="text-sm text-signal-3">{system.role}</p> : null}
          {system.badge ? <p className="mt-3 text-sm font-semibold text-kind">{system.badge}</p> : null}

          {system.metric ? (
            <div className="mt-8">
              <p className="text-xl font-semibold tabular-nums text-signal">{system.metric.value}</p>
              <p className="text-sm text-signal-3">{system.metric.label}</p>
            </div>
          ) : null}

          <ul className="mt-8 space-y-4">
            {system.bullets.map((b) => (
              <li key={b} className="text-sm text-signal-2">
                {b}
              </li>
            ))}
          </ul>

          <p className="mt-8 text-sm text-signal-3">{system.tech.join(", ")}</p>

          {system.links?.length ? (
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              {system.links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-signal underline decoration-line underline-offset-4 hover:decoration-signal"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}

          {/* Text equivalent of the diagram, for screen readers. */}
          {system.diagram ? (
            <div className="sr-only">
              <h3>Components</h3>
              <ol>
                {system.diagram.nodes.map((n) => (
                  <li key={n.id}>
                    {n.label} ({n.group}){n.note ? `: ${n.note}` : ""}
                  </li>
                ))}
              </ol>
              <h3>Data flow</h3>
              <ul>
                {system.diagram.edges.map((e) => {
                  const from = system.diagram!.nodes.find((n) => n.id === e.from)?.label
                  const to = system.diagram!.nodes.find((n) => n.id === e.to)?.label
                  return (
                    <li key={`${e.from}-${e.to}`}>
                      {from} to {to}
                      {e.label ? ` (${e.label})` : ""}
                    </li>
                  )
                })}
              </ul>
            </div>
          ) : null}
        </section>

        {/* Diagram. On wide screens with WebGL the particles are drawn by the fixed canvas behind this
            layer; this layer only holds the labels. Otherwise it draws the 2D version itself. */}
        {layout ? (
          <div
            className="relative mx-6 mb-12 lg:absolute lg:mx-0 lg:mb-0"
            style={wide ? { left: area.left, top: area.top, width: area.width, height: area.height } : { width: layout.width, height: layout.height }}
          >
            {!use3d ? <DiagramLines layout={layout} /> : null}
            <DiagramLabels
              layout={layout}
              visible={shown}
              selectedId={selectedNode}
              onSelect={(node) => setSelected(node ? { id: system.id, node } : null)}
              dotted={use3d}
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}
