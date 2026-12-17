import type { System } from "../types"

const system: System = {
  id: "dell-robot",
  kind: "industry",
  title: "Speech-to-diagram robot",
  org: "Dell Technologies",
  role: "Software Engineer Intern",
  dates: "Feb 2025 – May 2025",
  location: "Austin, TX",
  current: false,
  metric: { value: "80%", label: "faster RAG pipeline" },
  summary:
    "A robot that listens to a conversation and draws the concept as a diagram.",
  bullets: [
    "Developed an AI-powered robot that translates speech into Mermaid diagrams for concept visualization and discussion, using dual-LLM prompting to automate diagram generation and produce consistent G-code syntax for reliable robotic motor control",
    "Optimized RAG pipeline runtime by 80% via multithreading, enabling real-time demo performance for executive capstone review",
  ],
  tech: ["Python", "C", "OpenAI", "Whisper"],
  diagram: {
    nodes: [
      { id: "speech", label: "Speech", group: "input", icon: "mic" },
      { id: "whisper", label: "Whisper", group: "model", icon: "model" },
      { id: "rag", label: "RAG pipeline", group: "store", icon: "database", note: "Runtime cut by 80%." },
      { id: "llm1", label: "LLM: Mermaid", group: "model", icon: "agent" },
      { id: "llm2", label: "LLM: G-code", group: "model", icon: "agent", note: "Prompted to keep the G-code syntax consistent." },
      { id: "motors", label: "Motor controller", group: "process", icon: "gear" },
      { id: "robot", label: "Robot draws it", group: "output", icon: "robot" },
    ],
    edges: [
      { from: "speech", to: "whisper" },
      { from: "whisper", to: "llm1" },
      { from: "rag", to: "llm1", label: "context" },
      { from: "llm1", to: "llm2" },
      { from: "llm2", to: "motors" },
      { from: "motors", to: "robot" },
    ],
  },
}

export default system
