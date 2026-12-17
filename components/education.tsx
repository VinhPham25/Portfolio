import { education as ed } from "@/content"
import { Section } from "@/components/section"
import { Reveal } from "@/components/reveal"

export function Education() {
  return (
    <Section id="education" title="Education" className="min-h-dvh">
      <Reveal>
        <p className="text-xl font-semibold text-signal">{ed.school}</p>
        <p className="mt-1 text-base text-signal-2">
          {ed.degree}, {ed.scholar}
        </p>
        <p className="mt-1 font-mono text-sm tabular-nums text-signal-3">
          GPA {ed.gpa}, graduating {ed.graduation}
        </p>
        <p className="mt-4 text-base text-signal-2">{ed.graduate}</p>
      </Reveal>

      <Reveal delay={100}>
        <div className="mt-12 border-t border-line pt-8">
          <p className="text-sm text-signal-3">Award</p>
          <p className="mt-1 text-base font-semibold text-signal">
            <a
              href={ed.award.href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-line underline-offset-4 transition-colors duration-200 ease-out-expo hover:decoration-signal"
            >
              {ed.award.name}
            </a>
          </p>
          <p className="mt-1 text-base text-signal-2">
            {ed.award.amount} for research at the MBE Lab, awarded for {ed.award.term}
          </p>
        </div>
      </Reveal>

      <Reveal delay={150}>
        <div className="mt-8 border-t border-line pt-8">
          <p className="text-sm text-signal-3">Honors</p>
          <p className="mt-1 text-base text-signal-2">{ed.honors.join(", ")}</p>
        </div>
      </Reveal>

      <Reveal delay={200}>
        <div className="mt-8 border-t border-line pt-8">
          <p className="text-sm text-signal-3">Coursework</p>
          <ul className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
            {ed.coursework.map((c) => (
              <li key={c} className="text-base text-signal-2">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Section>
  )
}
