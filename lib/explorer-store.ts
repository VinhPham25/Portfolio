// Which system diagram is open. A tiny external store so the canvas (which reads
// it every frame) and the DOM (which subscribes) share one source of truth,
// without re-rendering the whole page.

import { useSyncExternalStore } from "react"
import type { Layout } from "./diagram-layout"

export type ExplorerState = {
  /** The open system, or null when the page is showing normally. */
  activeId: string | null
  /** The most recent system, kept so the dialog can animate out before it unmounts. */
  lastId: string | null
  /** Pixel layout of the open diagram, set by the dialog; read by the canvas. */
  layout: Layout | null
  /** Which system `layout` was computed for, so a stale layout is never drawn. */
  layoutFor: string | null
  /** Bumps whenever `layout` changes, so the canvas knows to rebuild buffers. */
  version: number
}

let state: ExplorerState = { activeId: null, lastId: null, layout: null, layoutFor: null, version: 0 }
let knownIds = new Set<string>()
let pushed = false
const listeners = new Set<() => void>()

const emit = () => listeners.forEach((l) => l())
const set = (patch: Partial<ExplorerState>) => {
  state = { ...state, ...patch }
  emit()
}

export const explorer = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  },

  register(ids: string[]) {
    knownIds = new Set(ids)
  },

  setLayout(layout: Layout | null, forId: string | null) {
    set({ layout, layoutFor: forId, version: state.version + 1 })
  },

  open(id: string) {
    if (!knownIds.has(id) || state.activeId === id) return
    if (state.activeId === null) {
      history.pushState({ explorer: id }, "", `#${id}`)
      pushed = true
    } else {
      history.replaceState({ explorer: id }, "", `#${id}`)
    }
    set({ activeId: id, lastId: id })
  },

  close() {
    if (state.activeId === null) return
    const id = state.activeId
    if (pushed) {
      // The popstate handler below applies the change.
      pushed = false
      history.back()
    } else {
      history.replaceState(null, "", location.pathname + location.search)
      set({ activeId: null })
      restoreFocus(id)
    }
  },

  /** Sync state from the URL hash (initial load, back and forward buttons). */
  syncFromLocation() {
    const id = decodeURIComponent(location.hash.slice(1))
    const prev = state.activeId
    if (id && knownIds.has(id)) {
      pushed = history.state?.explorer === id
      if (prev !== id) set({ activeId: id, lastId: id })
    } else if (prev !== null) {
      set({ activeId: null })
      restoreFocus(prev)
    }
  },
}

function restoreFocus(id: string) {
  // Wait one tick so the page is visible and focusable again.
  window.setTimeout(() => {
    document.querySelector<HTMLElement>(`[data-system-trigger="${CSS.escape(id)}"]`)?.focus({ preventScroll: true })
  }, 0)
}

export function useExplorer(): ExplorerState {
  return useSyncExternalStore(explorer.subscribe, explorer.get, explorer.get)
}
