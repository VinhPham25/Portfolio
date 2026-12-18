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
  story:
    "The inventory platform manages 122,000+ client subscriptions in a hierarchy, where a change at one level applies to everything beneath it, and loading the whole system took 10 to 12 seconds. I redesigned retrieval as a parallelized two-pass search tree with Redis caching, so queries and bulk edits follow the hierarchy's own structure. I also moved deployment onto AWS so every release passes all checks before it ships. Query and bulk-edit latency dropped by 85%+, and the full system now loads in under 2 seconds.",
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
