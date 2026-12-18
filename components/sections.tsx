import { industryGroups, projectSystems, researchGroups, type Group } from "@/content"
import { Section } from "@/components/section"
import { Reveal } from "@/components/reveal"
import { SystemRow } from "@/components/system-row"

const KIND_WORD = { industry: "Industry", research: "Research" } as const

// One organization with everything done there under a single header: organization, role and dates once.
function OrgGroup({ group, kind }: { group: Group; kind: "industry" | "research" }) {
  const title = group.orgShort ?? group.org
  return (
    <section aria-label={title} className={`kind-${kind} border-t border-line py-16 first:border-t-0 first:pt-0`}>
      <Reveal from="below">
        <p className="font-mono text-sm tabular-nums text-signal-3">
          <span className="text-kind">{KIND_WORD[kind]}</span>
          {group.dates ? <span>{` · ${group.dates}`}</span> : null}
        </p>
        <h3 className="mt-3 text-xl font-semibold text-signal">{title}</h3>
        {group.orgShort ? <p className="mt-1 text-sm text-signal-2">{group.org}</p> : null}
        {group.role ? <p className={`${group.orgShort ? "" : "mt-1 "}text-sm text-signal-3`}>{group.role}</p> : null}
      </Reveal>
      {group.items.map((s, i) => (
        <SystemRow key={s.id} system={s} grouped first={i === 0} />
      ))}
    </section>
  )
}

export function Industry() {
  return (
    <Section id="industry" title="Industry">
      {industryGroups.map((g) => (
        <OrgGroup key={g.org} group={g} kind="industry" />
      ))}
    </Section>
  )
}

export function Research() {
  return (
    <Section id="research" title="Research">
      {researchGroups.map((g) => (
        <OrgGroup key={g.org} group={g} kind="research" />
      ))}
    </Section>
  )
}

export function Projects() {
  return (
    <Section id="projects" title="Projects">
      {projectSystems.map((s) => (
        <SystemRow key={s.id} system={s} />
      ))}
    </Section>
  )
}
