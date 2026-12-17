import { Icon } from "@/components/diagram/icon"
import { ICONS, type IconName } from "@/lib/icons"

// Scratch contact sheet of every symbol. Deleted before launch.
export default function Sheet() {
  return (
    <main className="min-h-dvh bg-ink p-8 text-signal">
      <ul className="grid grid-cols-7 gap-6">
        {(Object.keys(ICONS) as IconName[]).map((n) => (
          <li key={n} className="flex flex-col items-center gap-2 text-center">
            <Icon name={n} size={72} />
            <span className="text-sm text-signal-2">{n}</span>
          </li>
        ))}
      </ul>
    </main>
  )
}
