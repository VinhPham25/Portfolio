"use client"

import dynamic from "next/dynamic"
import { useState } from "react"
import { useWebGL } from "@/lib/capabilities"

// The 3D bundle loads only on the client, after the page content is already readable.
const CloudCanvas = dynamic(() => import("./cloud-canvas"), { ssr: false })

export function CloudStage() {
  const supported = useWebGL()
  const [ready, setReady] = useState(false)

  // No WebGL: render nothing. Every fact on the page is plain text, so nothing is lost.
  if (!supported) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 max-md:opacity-40">
      <CloudCanvas onReady={() => setReady(true)} />
      <p
        className={`absolute right-8 bottom-8 font-mono text-xs text-signal-3 transition-opacity duration-400 ease-out-expo ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      >
        Initializing…
      </p>
    </div>
  )
}
