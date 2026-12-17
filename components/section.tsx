import type React from "react"
import { Reveal } from "@/components/reveal"

type SectionProps = {
  id: string
  title: string
  children: React.ReactNode
  className?: string
  /** Let the content use the full page width (rows with a teaser on the right). */
  wide?: boolean
}

// Text sits on the left; the brain, lit in this section's color, sits on the right.
export function Section({ id, title, children, className = "", wide = false }: SectionProps) {
  const headingId = `${id}-heading`
  return (
    <section id={id} aria-labelledby={headingId} className={`py-32 ${className}`}>
      <div className="mx-auto max-w-[1280px] px-6 md:px-8">
        <div>
          <Reveal from="left">
            <h2 id={headingId} className="text-xl font-semibold text-signal md:text-2xl">
              {title}
            </h2>
          </Reveal>
          <div className={`mt-12 ${wide ? "" : "max-w-[720px]"}`}>{children}</div>
        </div>
      </div>
    </section>
  )
}
