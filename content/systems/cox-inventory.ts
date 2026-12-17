import type { System } from "../types"

const system: System = {
  id: "cox-inventory-platform",
  kind: "industry",
  title: "Inventory platform modernization",
  org: "Cox Automotive",
  role: "Software Engineer Intern",
  dates: "May 2026 – Aug 2026",
  location: "Austin, TX",
  current: false,
  metric: { value: "85%+", label: "lower query and bulk-edit latency" },
  summary:
    "A new retrieval pipeline and CI/CD for an inventory platform managing 122,000+ client subscriptions.",
  bullets: [
    "Led end-to-end modernization of the inventory platform's architecture and CI/CD, designing a parallelized two-pass search-tree retrieval pipeline with Redis caching, cutting the database query and bulk-edit latency of 122,000+ client subscriptions by 85%+",
  ],
  tech: ["C#", "Python", "SQL", "Redis", "Terraform", "AWS", "Docker"],
  diagram: {
    nodes: [
      { id: "request", label: "Search or edit", group: "input", icon: "search" },
      { id: "pass1", label: "Pass 1: search tree", group: "process", icon: "branch", note: "Narrows the candidate set cheaply." },
      { id: "pass2", label: "Pass 2: retrieval", group: "process", icon: "gear" },
      { id: "cache", label: "Redis cache", group: "store", icon: "cache" },
      { id: "db", label: "122,000+ subscriptions", group: "store", icon: "database" },
      { id: "result", label: "Results", group: "output", icon: "monitor" },
      { id: "cicd", label: "CI/CD", group: "process", icon: "cycle" },
      { id: "release", label: "Release", group: "output", icon: "box" },
    ],
    edges: [
      { from: "request", to: "pass1" },
      { from: "pass1", to: "pass2" },
      { from: "pass2", to: "cache" },
      { from: "cache", to: "result", label: "hit" },
      { from: "cache", to: "db", label: "miss" },
      { from: "db", to: "result" },
      { from: "cicd", to: "release" },
    ],
  },
}

export default system
