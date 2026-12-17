"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowRight } from "lucide-react"
import { allSystems, type System } from "@/content"
import { ComponentDiagram } from "@/components/mockup/component-diagram"

// Mockup only: a scratch route for trying the layout. Delete before launch.

const PICKS = ["smartpath-ai", "mbe-lab", "cox-rag-agent", "recruit-ready"]
const systems = PICKS.map((id) => allSystems.find((s) => s.id === id)).filter((s): s is System => Boolean(s?.diagram))

type Mode = "none" | "kind" | "yellow"
const KIND_ACCENT: Record<string, string> = {
  industry: "#ffd23e",
  research: "#5ff0c0",
  project: "#9aa8ff",
  earlier: "#ff6b6b",
}

export default function Mockup() {
  const [mode, setMode] = useState<Mode>("kind")
  const [activeId, setActiveId] = useState(systems[0].id)
  const refs = useRef<Record<string, HTMLElement | null>>({})

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActiveId((e.target as HTMLElement).dataset.id ?? "")
      },
      { rootMargin: "-35% 0px -55% 0px" },
    )
    Object.values(refs.current).forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  const active = systems.find((s) => s.id === activeId) ?? systems[0]
  const accentFor = (s: System) => (mode === "none" ? "var(--color-signal)" : mode === "yellow" ? "#ffd23e" : KIND_ACCENT[s.kind])

  return (
    <main className="min-h-dvh bg-ink pb-32">
      <header className="mx-auto max-w-[1280px] px-6 pt-12 md:px-8">
        <p className="font-mono text-sm text-signal-3">Mockup, not final</p>
        <h1 className="mt-2 text-xl font-semibold text-signal md:text-2xl">Pinned architecture panel</h1>
        <p className="mt-2 max-w-[640px] text-base text-signal-2">
          Scroll the list on the left. The panel on the right stays put and redraws as components for whichever system is in view.
        </p>
        <div className="mt-6 flex flex-wrap gap-3" role="group" aria-label="Accent color">
          {(
            [
              ["none", "White only"],
              ["kind", "Color by kind of work"],
              ["yellow", "One yellow accent"],
            ] as [Mode, string][]
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={`cursor-pointer rounded-sm border px-4 py-2 text-sm transition-colors duration-200 ease-out-expo ${
                mode === m ? "border-signal bg-signal text-ink" : "border-line text-signal-2 hover:border-signal"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <div className="mx-auto mt-16 grid max-w-[1280px] grid-cols-12 gap-x-12 px-6 md:px-8">
        <div className="col-span-12 lg:col-span-4">
          {systems.map((s) => {
            const accent = accentFor(s)
            const isActive = s.id === active.id
            return (
              <article
                key={s.id}
                data-id={s.id}
                ref={(el) => {
                  refs.current[s.id] = el
                }}
                className="flex min-h-[80dvh] flex-col justify-center border-t border-line py-16 first:border-t-0"
                style={{ opacity: isActive ? 1 : 0.45, transition: "opacity 500ms var(--ease-out-expo)" }}
              >
                <p className="font-mono text-sm tabular-nums" style={{ color: accent }}>
                  {s.dates}
                </p>
                <h2 className="mt-4 text-2xl font-semibold text-signal">{s.title}</h2>
                <p className="mt-2 text-sm text-signal-2">
                  {s.org}
                  {s.role ? `, ${s.role}` : ""}
                </p>
                <p className="mt-6 text-lg text-signal-2">{s.summary}</p>
                {s.metric ? (
                  <p className="mt-8 flex items-baseline gap-4">
                    <span className="text-2xl font-semibold tabular-nums" style={{ color: accent }}>
                      {s.metric.value}
                    </span>
                    <span className="text-sm text-signal-3">{s.metric.label}</span>
                  </p>
                ) : null}
                <p className="mt-8">
                  <span className="inline-flex items-center gap-3 rounded-sm border px-4 py-3 text-sm text-signal" style={{ borderColor: accent }}>
                    Open full view
                    <ArrowRight aria-hidden="true" size={20} strokeWidth={1.5} style={{ color: accent }} />
                  </span>
                </p>
              </article>
            )
          })}
        </div>

        <aside className="col-span-12 lg:col-span-8" aria-label="Architecture">
          <div className="sticky top-8 rounded-sm border border-line bg-ink p-6">
            <div className="flex items-baseline justify-between gap-6 border-b border-line pb-6">
              <div>
                <p className="font-mono text-xs text-signal-3">Architecture</p>
                <p className="mt-1 text-lg font-semibold text-signal">{active.title}</p>
              </div>
              <dl className="flex gap-8 font-mono text-xs text-signal-3">
                <div>
                  <dt>Components</dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums text-signal" style={{ color: accentFor(active) }}>
                    {active.diagram?.nodes.length}
                  </dd>
                </div>
                <div>
                  <dt>Connections</dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums text-signal" style={{ color: accentFor(active) }}>
                    {active.diagram?.edges.length}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="mt-8">
              {active.diagram ? <ComponentDiagram key={active.id} diagram={active.diagram} accent={accentFor(active)} maxHeight={480} /> : null}
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
