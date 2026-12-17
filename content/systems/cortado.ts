import type { System } from "../types"

const system: System = {
  id: "cortado-group",
  kind: "industry",
  title: "Transcripts to growth insights",
  org: "Cortado Group",
  role: "Software Engineer Intern",
  dates: "Jan 2026 – May 2026",
  location: "Remote",
  current: false,
  summary:
    "A dashboard that turns meeting transcripts into go-to-market insights for private-equity portfolio firms.",
  bullets: [
    "Architected a Django/PostgreSQL dashboard that converts transcripts into go-to-market growth insights for private-equity portfolio firms, using AI agents and SWOT-based scoring to automate bottleneck detection for C-suite strategic deployments",
  ],
  tech: ["Python", "Django", "PostgreSQL", "React", "AI agents"],
  diagram: {
    nodes: [
      { id: "transcripts", label: "Transcripts", group: "input", icon: "document" },
      { id: "agents", label: "AI agents", group: "model", icon: "agent" },
      { id: "swot", label: "SWOT scoring", group: "process", icon: "chart", note: "Scores strengths, weaknesses, opportunities and threats." },
      { id: "postgres", label: "PostgreSQL", group: "store", icon: "database" },
      { id: "dashboard", label: "Django dashboard", group: "process", icon: "monitor" },
      { id: "insights", label: "Growth insights", group: "output", icon: "bulb", note: "For C-suite strategic deployments." },
    ],
    edges: [
      { from: "transcripts", to: "agents" },
      { from: "agents", to: "swot" },
      { from: "swot", to: "postgres" },
      { from: "postgres", to: "dashboard" },
      { from: "dashboard", to: "insights" },
    ],
  },
}

export default system
