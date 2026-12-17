import { earlierSystems, mainSystems } from "@/content"
import { Section } from "@/components/section"
import { SystemRow } from "@/components/system-row"

export function Systems() {
  return (
    <Section id="systems" title="Systems">
      <div>
        {mainSystems.map((s) => (
          <SystemRow key={s.id} system={s} />
        ))}
      </div>
    </Section>
  )
}

export function Earlier() {
  return (
    <Section id="earlier" title="Earlier Work">
      <div>
        {earlierSystems.map((s) => (
          <SystemRow key={s.id} system={s} />
        ))}
      </div>
    </Section>
  )
}
