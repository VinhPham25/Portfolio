import { ImageResponse } from "next/og"
import { site } from "@/lib/site"

export const alt = "Vinh Pham, computer science at Georgia Tech"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// The image renderer cannot read CSS variables, so the design tokens (app/globals.css) are repeated here.
const INK = "#05070d" // design-check-ignore: image renderer cannot read CSS variables
const SIGNAL = "#eef1ff" // design-check-ignore: image renderer cannot read CSS variables
const SIGNAL_2 = "#cdd0dd" // design-check-ignore: image renderer cannot read CSS variables
const FLOW = "#8c96ff" // design-check-ignore: image renderer cannot read CSS variables

// Social preview, drawn from code: the name and statement on the dark stage, with a field of dots on the right
// standing in for the brain. Dots are placed by a fixed seed so the image is identical on every build.
function dots() {
  let seed = 7
  const rnd = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const out: { x: number; y: number; r: number; o: number }[] = []
  while (out.length < 260) {
    const x = rnd() * 2 - 1
    const y = rnd() * 2 - 1
    if (x * x + y * y > 1) continue
    out.push({ x: 905 + x * 270, y: 315 + y * 220, r: 2 + rnd() * 3, o: 0.35 + rnd() * 0.65 })
  }
  return out
}

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: INK }}>
        {dots().map((d, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: d.x,
              top: d.y,
              width: d.r * 2,
              height: d.r * 2,
              borderRadius: "50%",
              background: i % 9 === 0 ? FLOW : SIGNAL,
              opacity: d.o,
            }}
          />
        ))}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 72, width: 700 }}>
          <div style={{ fontSize: 112, fontWeight: 700, color: SIGNAL, letterSpacing: -3, lineHeight: 1 }}>
            {site.name}
          </div>
          <div style={{ marginTop: 28, fontSize: 36, color: SIGNAL, lineHeight: 1.25 }}>{site.statement}</div>
          <div style={{ marginTop: 20, fontSize: 26, color: SIGNAL_2 }}>Computer science at Georgia Tech</div>
        </div>
      </div>
    ),
    size,
  )
}
