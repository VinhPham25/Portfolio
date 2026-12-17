import { ArrowUpRight, Download } from "lucide-react"
import { site } from "@/lib/site"
import { HeroMotion } from "@/components/hero-motion"

const layer = "transition-transform duration-700 ease-out-expo"

export function Hero() {
  return (
    <HeroMotion>
      <div className="hero-pin relative mx-auto flex min-h-dvh max-w-[1280px] flex-col justify-end px-6 pt-32 pb-16 md:px-8">
        <h1 id="hero-heading" data-depth="28" className={`hero-r1 text-hero font-display tracking-tight ${layer}`}>
          {site.name}
        </h1>
        <div className="mt-12 grid grid-cols-12 gap-x-6 gap-y-8">
          <p data-depth="16" className={`hero-r2 col-span-12 text-xl text-signal md:text-2xl lg:col-span-7 ${layer}`}>
            {site.statement}
          </p>
          <p data-depth="9" className={`hero-r3 col-span-12 text-lg text-signal-2 lg:col-span-5 ${layer}`}>
            {site.support}
          </p>
        </div>
        <div data-depth="6" className={`hero-r4 mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 ${layer}`}>
          <a
            href={site.links.resume}
            download
            className="inline-flex items-center gap-2 rounded-sm bg-signal px-6 py-3 text-base font-semibold text-ink transition-transform duration-200 ease-out-expo active:translate-y-px"
          >
            <Download aria-hidden="true" size={20} strokeWidth={1.5} />
            Download Resume
          </a>
          <a
            href={site.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-base text-signal underline decoration-line underline-offset-4 transition-colors duration-200 ease-out-expo hover:decoration-signal"
          >
            LinkedIn
            <ArrowUpRight aria-hidden="true" size={20} strokeWidth={1.5} />
          </a>
        </div>

        {/* Cue shown only while the brain is still a spark. */}
        <p aria-hidden="true" className="hero-cue absolute bottom-8 left-1/2 -translate-x-1/2 items-center gap-3 font-mono text-xs text-signal-3">
          <span className="cue-dot h-1.5 w-1.5 bg-signal" />
          Scroll
        </p>
      </div>
    </HeroMotion>
  )
}
