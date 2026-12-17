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

// Display order. Current work first, then industry, then research and projects, then earlier work.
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

export const nowSystems = allSystems.filter((s) => s.current)
export const mainSystems = allSystems.filter((s) => s.kind !== "earlier")
export const earlierSystems = allSystems.filter((s) => s.kind === "earlier")

export { education } from "./education"
export { skills } from "./skills"
export { about } from "./about"
export type { System, Diagram, NodeGroup } from "./types"
