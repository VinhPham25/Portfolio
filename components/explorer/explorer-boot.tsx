"use client"

import { useEffect } from "react"
import { explorer, useExplorer } from "@/lib/explorer-store"

// Wires the explorer to the URL: opens a system from the hash on load and on
// back/forward, and marks <html> so CSS can hide the page behind an open diagram.
export function ExplorerBoot({ ids }: { ids: string[] }) {
  const { activeId } = useExplorer()
  const key = ids.join("|")

  useEffect(() => {
    explorer.register(key.split("|"))
    explorer.syncFromLocation()
    const sync = () => explorer.syncFromLocation()
    window.addEventListener("popstate", sync)
    window.addEventListener("hashchange", sync)
    return () => {
      window.removeEventListener("popstate", sync)
      window.removeEventListener("hashchange", sync)
    }
  }, [key])

  useEffect(() => {
    document.documentElement.dataset.explorer = activeId ? "open" : "closed"
  }, [activeId])

  return null
}
