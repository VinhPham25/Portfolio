import { ArrowUpRight, Download } from "lucide-react"
import { site } from "@/lib/site"
import { HeroMotion } from "@/components/hero-motion"
import { NowStrip } from "@/components/now-strip"

const layer = "transition-transform duration-700 ease-out-expo"

// The name is written by the brain's dots, centered under the brain. Scrolling slides the name to
// the left while the brain glides right; then the statement, the paragraph and the buttons are swept in together.
export function Hero() {
  return (
    <HeroMotion>
      <div className="hero-pin relative mx-auto flex min-h-dvh max-w-[1280px] flex-col justify-end px-6 pt-32 pb-16 md:px-8">
        <div data-depth="20" className={layer}>
          <h1 id="hero-heading" data-scribe="" className="hero-name text-hero font-display tracking-tight">
            {site.name}
          </h1>
        </div>
        {/* Statement, paragraph, buttons and the Now strip appear together, in one sweep, once the name has moved into place. */}
        <div className="hero-text">
        <div className="mt-8 max-w-[600px]">
          <p data-depth="12" className={`text-xl text-signal md:text-2xl ${layer}`}>
            {site.statement}
          </p>
          <p data-depth="8" className={`mt-6 text-lg text-signal-2 ${layer}`}>
            {site.support}
          </p>
        </div>
        <div data-depth="6" className={`mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 ${layer}`}>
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
        <NowStrip />
        </div>

        <p aria-hidden="true" className="hero-cue absolute bottom-8 left-1/2 -translate-x-1/2 items-center gap-3 font-mono text-xs text-signal-3">
          <span className="cue-dot h-1.5 w-1.5 bg-signal" />
          Scroll
        </p>
      </div>
    </HeroMotion>
  )
}
