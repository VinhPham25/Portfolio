import type { System } from "./types"
import brainboost from "./systems/brainboost"
import mbe from "./systems/mbe-lab"
import smartpath from "./systems/smartpath"
import coxRag from "./systems/cox-rag-agent"
import coxInventory from "./systems/cox-inventory"
import cortado from "./systems/cortado"
import dell from "./systems/dell"
import arl from "./systems/arl"
import prosthetic from "./systems/prosthetic-arm"
import recruitReady from "./systems/recruitready"
import previz from "./systems/previzai"
import bci from "./systems/bci"
import project1600 from "./systems/project-1600"

export const allSystems: System[] = [
  brainboost,
  mbe,
  smartpath,
  coxRag,
  coxInventory,
  cortado,
  dell,
  arl,
  prosthetic,
  recruitReady,
  previz,
  bci,
  project1600,
]

// Structure of the page: Industry, Research and Projects, each ordered by completion (ongoing first, then the most
// recently finished). Industry and Research are grouped by organization, so two projects at the same company share
// one header.

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]

/** [start, end] as month numbers; "Present" is open-ended; no dates sorts last. */
function span(dates?: string): [number, number] {
  if (!dates) return [-1, -1]
  const found = [...dates.matchAll(/([A-Za-z]{3})[a-z]* (\d{4})/g)].map((m) => Number(m[2]) * 12 + MONTHS.indexOf(m[1].toLowerCase()))
  if (found.length === 0) return [-1, -1]
  const start = found[0]
  const end = /present/i.test(dates) ? Infinity : (found[1] ?? found[0])
  return [start, end]
}

const byCompletion = (a: System, b: System) => {
  const [as, ae] = span(a.dates)
  const [bs, be] = span(b.dates)
  return be - ae || bs - as
}

export type Group = {
  /** Organization shown as the group header. */
  org: string
  orgShort?: string
  role?: string
  dates?: string
  items: System[]
}

function groupByOrg(list: System[]): Group[] {
  const groups: Group[] = []
  for (const s of [...list].sort(byCompletion)) {
    const hit = groups.find((g) => g.org === s.org)
    if (hit) hit.items.push(s)
    else groups.push({ org: s.org, orgShort: s.orgShort, role: s.role, dates: s.dates, items: [s] })
  }
  return groups
}

export const industryGroups = groupByOrg(allSystems.filter((s) => s.kind === "industry"))
export const researchGroups = groupByOrg(allSystems.filter((s) => s.kind === "research"))
export const projectSystems = allSystems.filter((s) => s.kind === "project").sort(byCompletion)
/** The strip under the hero buttons. */
export const nowSystems = allSystems.filter((s) => s.current).sort(byCompletion)

export { education } from "./education"
export { skills } from "./skills"
export { about } from "./about"
export type { System, Diagram, NodeGroup } from "./types"
