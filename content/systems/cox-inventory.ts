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
      { id: "page", label: "Admin page web component", group: "input", icon: "monitor", note: "Where admins search and edit dealer subscriptions. A new component mounted into the existing admin page, so the old tool could be replaced piece by piece instead of all at once." },
      { id: "api", label: "Backend API", group: "process", icon: "server", note: "A dedicated layer between the page and the older database, designed contract-first." },
      { id: "search", label: "Two-pass search tree", group: "process", icon: "branch", note: "Pass 1 walks a search tree to narrow the candidate set cheaply. Pass 2 retrieves the matching records. Both run in parallel." },
      { id: "cache", label: "Redis cache", group: "store", icon: "cache", note: "Holds expensive hierarchy queries." },
      { id: "db", label: "122,000+ subscriptions", group: "store", icon: "database", note: "A read-only database of the dealer hierarchy (top level, container, rooftop) and live subscriber counts." },
      { id: "tree", label: "Hierarchy view", group: "output", icon: "graph", note: "An expandable tree that loads one level at a time, with persisted expansion state." },
      { id: "edit", label: "Subscription editor", group: "process", icon: "gear", note: "Edits one entity or many. The hierarchy applies a change to everything beneath a node, so one edit covers the whole branch." },
      { id: "enroll", label: "Enrollment service", group: "output", icon: "server", note: "Subscription changes are written here, not to the database. It was the tool's first write path." },
      { id: "merge", label: "Merge to main", group: "input", icon: "branch" },
      { id: "build", label: "Build + tests", group: "process", icon: "cycle", note: "Every change builds and passes its checks before it can ship." },
      { id: "release", label: "Release + health check", group: "output", icon: "box", note: "Containers on AWS, provisioned with Terraform, in an isolated account apart from the legacy infrastructure. A failed health check rolls the release back." },
    ],
    edges: [
      { from: "page", to: "api" },
      { from: "api", to: "search" },
      { from: "search", to: "cache" },
      { from: "cache", to: "db", label: "miss" },
      { from: "cache", to: "tree", label: "hit" },
      { from: "db", to: "tree" },
      { from: "tree", to: "edit" },
      { from: "edit", to: "enroll" },
      { from: "merge", to: "build" },
      { from: "build", to: "release" },
    ],
  },
}

export default system
