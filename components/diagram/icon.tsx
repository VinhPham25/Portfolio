import { ICONS, type IconName } from "@/lib/icons"

type Props = { name: IconName; size?: number; strokeWidth?: number; className?: string }

// A diagram component's symbol. Decorative: the label next to it carries the meaning.
export function Icon({ name, size = 48, strokeWidth = 1.6, className }: Props) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {ICONS[name].map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  )
}
