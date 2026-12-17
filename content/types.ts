import type { IconName } from "../lib/icons"

export type NodeGroup = "input" | "process" | "model" | "store" | "output"

export type DiagramNode = {
  id: string
  label: string
  group: NodeGroup
  /** Symbol drawn for this component. Defaults from the group. */
  icon?: IconName
  /** Plain-language description shown when the node is opened. */
  note?: string
}

export type DiagramEdge = { from: string; to: string; label?: string }

export type SystemKind = "industry" | "research" | "project" | "earlier"

export type Diagram = { nodes: DiagramNode[]; edges: DiagramEdge[] }

export type System = {
  /** URL hash, for example "mbe-lab". */
  id: string
  kind: SystemKind
  title: string
  org: string
  /** Short name for compact lists, when org is long. */
  orgShort?: string
  /** Omitted for personal projects and hackathons. */
  role?: string
  dates?: string
  location?: string
  current: boolean
  badge?: string
  /** One headline number, taken from the resume. */
  metric?: { value: string; label: string }
  /** One plain sentence for the index row. */
  summary: string
  bullets: string[]
  tech: string[]
  links?: { label: string; href: string }[]
  diagram?: Diagram
}
