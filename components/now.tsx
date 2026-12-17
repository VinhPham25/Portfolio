import { nowSystems } from "@/content"
import { Section } from "@/components/section"
import { OpenSystem } from "@/components/explorer/open-system"

export function Now() {
  return (
    <Section id="now" title="Now">
      <ul>
        {nowSystems.map((s) => (
          <li key={s.id} className="border-t border-line first:border-t-0">
            <OpenSystem
              id={s.id}
              className="grid w-full grid-cols-12 gap-x-6 gap-y-1 py-4 transition-colors duration-200 ease-out-expo hover:text-signal"
            >
              <span className="col-span-12 text-base font-semibold text-signal md:col-span-6">{s.title}</span>
              <span className="col-span-12 text-sm text-signal-2 md:col-span-3">{s.orgShort ?? s.org}</span>
              <span className="col-span-12 font-mono text-sm tabular-nums text-signal-3 md:col-span-3">
                {s.dates}
              </span>
            </OpenSystem>
          </li>
        ))}
      </ul>
    </Section>
  )
}
