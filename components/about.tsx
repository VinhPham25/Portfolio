import Image from "next/image"
import { about, skills } from "@/content"
import { Section } from "@/components/section"
import { Reveal } from "@/components/reveal"

export function About() {
  return (
    <Section id="about" title="About" className="min-h-dvh">
      <div className="grid grid-cols-12 gap-x-6 gap-y-8">
        <Reveal from="left" className="col-span-5 sm:col-span-4">
          <Image
            src="/professional-headshot.jpg"
            alt="Portrait of Vinh Pham"
            width={1067}
            height={1600}
            sizes="200px"
            className="h-auto w-full rounded-sm"
          />
        </Reveal>
        <Reveal delay={120} className="col-span-12 sm:col-span-8">
          {about.bio.map((p) => (
            <p key={p} className="mb-4 text-base text-signal-2 last:mb-0">
              {p}
            </p>
          ))}
          <p className="mt-6 text-sm text-signal-3">{about.hobbies.join(", ")}</p>
        </Reveal>
      </div>

      <Reveal>
        <blockquote className="mt-16 border-l border-line pl-6 text-xl text-signal">
          &ldquo;{about.quote}&rdquo;
        </blockquote>
      </Reveal>

      <dl className="mt-16 space-y-6">
        {skills.map((s, i) => (
          <Reveal key={s.group} delay={i * 100}>
            <div className="grid grid-cols-12 gap-x-6 border-t border-line pt-6">
              <dt className="col-span-12 text-sm text-signal-3 sm:col-span-3">{s.group}</dt>
              <dd className="col-span-12 text-base text-signal-2 sm:col-span-9">{s.items.join(", ")}</dd>
            </div>
          </Reveal>
        ))}
      </dl>
    </Section>
  )
}
