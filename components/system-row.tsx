import { ArrowRight } from "lucide-react"
import type { System } from "@/content"
import { OpenSystem } from "@/components/explorer/open-system"
import { Reveal } from "@/components/reveal"
import { DiagramTeaser } from "@/components/explorer/diagram-teaser"

const KIND_WORD = { industry: "Industry", research: "Research", project: "Project" } as const

// One entry of the index. The whole row opens the system's diagram.
// `grouped` rows sit under an organization header that already shows the organization, role and dates.
export function SystemRow({ system, grouped = false, first = false }: { system: System; grouped?: boolean; first?: boolean }) {
  const Title = grouped ? "h4" : "h3"
  return (
    <Reveal from="below">
      <article
        id={system.id}
        className={`group kind-${system.kind} relative ${
          grouped ? (first ? "mt-8" : "mt-12 border-t border-line pt-12") : "border-t border-line py-16 first:border-t-0 first:pt-0"
        } has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-flow has-[:focus-visible]:outline-offset-8`}
      >
        {grouped ? null : (
          <p className="font-mono text-sm tabular-nums text-signal-3">
            <span className="text-kind">{KIND_WORD[system.kind]}</span>
            {system.dates ? <span>{` · ${system.dates}`}</span> : null}
          </p>
        )}
        <Title className={`${grouped ? "" : "mt-3 "}text-lg font-semibold`}>
          {system.diagram ? (
            <OpenSystem
              id={system.id}
              overlay
              className="underline decoration-transparent underline-offset-4 transition-colors duration-200 ease-out-expo group-hover:decoration-signal"
            >
              {system.title}
            </OpenSystem>
          ) : (
            system.title
          )}
        </Title>
        {grouped ? null : (
          <>
            <p className="mt-1 text-sm text-signal-2">{system.org}</p>
            {system.role ? <p className="text-sm text-signal-3">{system.role}</p> : null}
          </>
        )}
        <p className="mt-4 text-base text-signal-2">{system.summary}</p>
        {system.badge ? <p className="mt-4 text-sm font-semibold text-kind">{system.badge}</p> : null}
        {system.metric ? (
          <p className="mt-6 flex items-baseline gap-3">
            <span className="text-xl font-semibold tabular-nums text-kind">{system.metric.value}</span>
            <span className="text-sm text-signal-3">{system.metric.label}</span>
          </p>
        ) : null}

        {system.diagram ? (
          <div className="mt-8 max-w-[560px]">
            <DiagramTeaser diagram={system.diagram} />
            <p className="mt-6 inline-flex items-center gap-2 text-sm text-signal underline decoration-line underline-offset-4 transition-colors duration-200 ease-out-expo group-hover:decoration-signal">
              {system.diagramLabel ?? "View Architecture"}
              <ArrowRight aria-hidden="true" size={20} strokeWidth={1.5} />
            </p>
          </div>
        ) : null}
      </article>
    </Reveal>
  )
}
