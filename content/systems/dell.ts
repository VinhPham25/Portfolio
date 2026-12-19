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
  story:
    "The goal was to make a spoken conversation visible, so I built a robot that listens to people talk through an idea and draws it as a diagram. Whisper transcribes the speech, one LLM prompt turns it into a Mermaid diagram, and a second writes consistent G-code to drive the motors. I multithreaded the RAG pipeline behind it, cutting its runtime by 80%, from 5 minutes to about 50 to 60 seconds. The full speech-to-drawing run now takes 2 to 3 minutes, with processing under a minute, fast enough for the executive capstone demo.",
  tech: ["Python", "C", "OpenAI", "Whisper"],
  diagram: {
    nodes: [
      { id: "speech", label: "Speech", group: "input", icon: "mic" },
      { id: "whisper", label: "Whisper", group: "model", icon: "model", tag: "Thread 1", note: "Transcribes the speech. Runs at the same time as the two LLM threads instead of waiting for them." },
      { id: "rag", label: "RAG pipeline", group: "store", icon: "database", note: "Runtime cut by 80%." },
      { id: "llm1", label: "LLM: Mermaid", group: "model", icon: "agent", tag: "Thread 2", note: "Turns the transcript into a Mermaid diagram, in parallel with the other two threads." },
      { id: "llm2", label: "LLM: G-code", group: "model", icon: "agent", tag: "Thread 3", note: "Writes the G-code, prompted to keep its syntax consistent, in parallel with the other two threads." },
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
