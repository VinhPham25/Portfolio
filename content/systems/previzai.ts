import type { System } from "../types"

const system: System = {
  id: "previz-ai",
  kind: "earlier",
  title: "PreVizAI",
  org: "HackGT hackathon",
  current: false,
  summary:
    "Voice-first patient intake that reads the patient's records and hands the doctor a clinical report.",
  bullets: [
    "A history-aware intake chatbot connected to electronic medical records, with a three-layer clinical report and a Neo4j knowledge graph on the doctor's dashboard",
  ],
  tech: ["OpenAI GPT-4", "Whisper", "Cedar OS", "Neo4j", "Flask", "Next.js"],
  diagram: {
    nodes: [
      { id: "voice", label: "Patient voice", group: "input", icon: "mic" },
      { id: "whisper", label: "Whisper", group: "model", icon: "model" },
      { id: "emr", label: "Medical record", group: "store", icon: "database" },
      { id: "chatbot", label: "Intake chatbot", group: "model", icon: "agent", note: "Asks follow-up questions based on the patient's history." },
      { id: "report", label: "Clinical report", group: "process", icon: "document" },
      { id: "graph", label: "Neo4j graph", group: "store", icon: "graph" },
      { id: "dashboard", label: "Doctor dashboard", group: "output", icon: "monitor" },
    ],
    edges: [
      { from: "voice", to: "whisper" },
      { from: "whisper", to: "chatbot" },
      { from: "emr", to: "chatbot" },
      { from: "chatbot", to: "report" },
      { from: "report", to: "graph" },
      { from: "report", to: "dashboard" },
      { from: "graph", to: "dashboard" },
    ],
  },
}

export default system
