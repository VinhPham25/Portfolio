import type { Metadata } from "next"
import { Bricolage_Grotesque, Schibsted_Grotesk, Familjen_Grotesk } from "next/font/google"
import { site } from "@/lib/site"

// Scratch page for choosing the display font. Delete before launch (see docs/PLAN.md Phase 6).
export const metadata: Metadata = { title: "Type test", robots: { index: false } }

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" })
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], display: "swap" })
const familjen = Familjen_Grotesk({ subsets: ["latin"], display: "swap" })

const candidates = [
  { name: "Bricolage Grotesque (current pick)", font: bricolage },
  { name: "Schibsted Grotesk (fallback)", font: schibsted },
  { name: "Familjen Grotesk", font: familjen },
]

const sizes = [12, 14, 16, 20, 28, 40, 64]

export default function TypeTest() {
  return (
    <main className="mx-auto max-w-[1280px] px-6 py-16 md:px-8">
      {candidates.map(({ name, font }) => (
        <section key={name} className={`${font.className} border-b border-line py-16`}>
          <p className="font-mono text-sm text-signal-3">{name}</p>
          <h1 className="mt-6 text-hero text-signal tracking-tight" style={{ fontWeight: 700 }}>
            {site.name}
          </h1>
          <p className="mt-8 max-w-[24ch] text-2xl text-signal">{site.statement}</p>
          <p className="mt-6 max-w-[60ch] text-lg text-signal-2">{site.support}</p>
          <p className="mt-6 text-base tabular-nums text-signal-2">
            May 2028 · 4.0/4.0 · 122,000+ subscriptions · 85%+ latency cut · 2.8% to 62.5% · 54% separation
          </p>
          <div className="mt-8 space-y-2 text-signal-2">
            {sizes.map((s) => (
              <p key={s} style={{ fontSize: s, lineHeight: 1.2 }}>
                {s}px: Brain signals, student code, documents, speech
              </p>
            ))}
          </div>
        </section>
      ))}
    </main>
  )
}
