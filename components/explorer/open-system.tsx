"use client"

import type React from "react"
import { explorer } from "@/lib/explorer-store"

type Props = {
  id: string
  children: React.ReactNode
  className?: string
  /** Stretch the click target over the nearest positioned ancestor (a whole row). */
  overlay?: boolean
}

export function OpenSystem({ id, children, className = "", overlay = false }: Props) {
  return (
    <button
      type="button"
      data-system-trigger={id}
      aria-haspopup="dialog"
      onClick={() => explorer.open(id)}
      className={`cursor-pointer text-left ${overlay ? "after:absolute after:inset-0 focus-visible:outline-none" : ""} ${className}`}
    >
      {children}
    </button>
  )
}
