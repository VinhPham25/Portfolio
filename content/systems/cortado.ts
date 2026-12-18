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
  story:
    "Private-equity portfolio firms generate a steady stream of meeting transcripts, and the growth insights inside them are hard to pull out by hand, so I architected a dashboard that does it automatically. Django and PostgreSQL store and serve the transcripts, and any number of new ones can be added. AI agents read each transcript and score it with a SWOT framework to flag growth bottlenecks. The result is a go-to-market view that C-suite teams can use in strategic deployments without reading every transcript themselves.",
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
