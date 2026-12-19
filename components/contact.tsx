import { ArrowUpRight, Download } from "lucide-react"
import { site } from "@/lib/site"

// No region: the journey ends zoomed out on the whole brain.
export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="flex min-h-dvh items-end py-32">
      <div className="mx-auto w-full max-w-[1280px] px-6 md:px-8">
        <h2 id="contact-heading" className="text-xl font-semibold text-signal md:text-2xl">
          Contact
        </h2>
        <p className="mt-6 text-xl text-signal md:text-2xl">
          <a
            href={`mailto:${site.email}`}
            className="underline decoration-line underline-offset-8 transition-colors duration-200 ease-out-expo hover:decoration-signal"
          >
            {site.email}
          </a>
        </p>
        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
          <a
            href={site.links.resume}
            download
            className="inline-flex items-center gap-2 rounded-sm bg-signal px-6 py-3 text-base font-semibold text-ink transition-transform duration-200 ease-out-expo active:translate-y-px"
          >
            <Download aria-hidden="true" size={20} strokeWidth={1.5} />
            Download Resume
          </a>
          {[
            { label: "LinkedIn", href: site.links.linkedin },
            { label: "GitHub", href: site.links.github },
          ].map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-base text-signal underline decoration-line underline-offset-4 transition-colors duration-200 ease-out-expo hover:decoration-signal"
            >
              {l.label}
              <ArrowUpRight aria-hidden="true" size={20} strokeWidth={1.5} />
            </a>
          ))}
        </div>
        <p className="mt-24 text-sm text-signal-3">Vinh Pham &middot; Austin, TX and Atlanta, GA</p>
      </div>
    </section>
  )
}
