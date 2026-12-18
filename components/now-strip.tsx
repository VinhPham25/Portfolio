import { nowSystems } from "@/content"
import { OpenSystem } from "@/components/explorer/open-system"

// What is happening right now, under the hero buttons. Plain text: the brain does not react to it.
export function NowStrip() {
  return (
    <div className="mt-8 max-w-[960px]">
      <p id="hero-now-label" className="font-mono text-sm text-signal-3">
        Now
      </p>
      <ul aria-labelledby="hero-now-label" className="mt-3 grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-3">
        {nowSystems.map((s) => (
          <li key={s.id}>
            <OpenSystem id={s.id} className="block w-full transition-colors duration-200 ease-out-expo hover:text-signal">
              <span className="block text-sm font-semibold text-signal">{s.title}</span>
              <span className="block text-sm text-signal-2">{s.orgShort ?? s.org}</span>
            </OpenSystem>
          </li>
        ))}
      </ul>
    </div>
  )
}
