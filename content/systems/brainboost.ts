import type { System } from "../types"

const system: System = {
  id: "brainboost-lab",
  kind: "research",
  title: "Synthetic student data for ML tutoring",
  org: "BrainBoost Lab, Georgia Institute of Technology",
  orgShort: "BrainBoost Lab",
  role: "Undergraduate Researcher (PI: Dr. Rodrigo Borela Valente)",
  dates: "Aug 2026 – Present",
  location: "Atlanta, GA",
  current: true,
  metric: { value: "2.8% → 62.5%", label: "targeted mistake reproduction" },
  summary:
    "An LLM pipeline that writes realistic student code, mistakes included, to train tutoring models.",
  story:
    "ML tutoring models need realistic student code, mistakes included, so I'm building an LLM pipeline that generates it from real student profiles. Given a student's mistake and learner profile, it writes a synthetic submission, and mistake-conditioned generation with self-reflection raised targeted mistake reproduction from 2.8% to 62.5%. I'm also developing a hybrid evaluation that compares each synthetic submission with the held-out real one, using dependency-graph normalization and code embeddings to judge both appearance and passed test cases. On several years of real submissions from Georgia Tech's CS 1301, it reaches 86% accuracy, against 52% for embeddings alone.",
  tech: ["LLMs", "Python", "Code embeddings", "Dependency graphs"],
  diagram: {
    nodes: [
      { id: "profiles", label: "Student profiles", group: "input", icon: "person" },
      { id: "generate", label: "LLM generation", group: "model", icon: "agent", note: "Asks the LLM for code that contains a specific, targeted mistake." },
      { id: "reflect", label: "Self-reflection", group: "process", icon: "cycle", note: "The model checks whether the mistake appeared and revises." },
      { id: "synthetic", label: "Synthetic submissions", group: "store", icon: "database" },
      { id: "normalize", label: "Graph normalization", group: "process", icon: "graph" },
      { id: "embed", label: "Code embedding", group: "process", icon: "embed" },
      { id: "evaluate", label: "Similarity evaluator", group: "model", icon: "model", note: "Combines both signals to judge functional similarity." },
      { id: "tutor", label: "Tutoring data", group: "output", icon: "box" },
    ],
    edges: [
      { from: "profiles", to: "generate" },
      { from: "generate", to: "reflect" },
      { from: "reflect", to: "generate", label: "revise" },
      { from: "reflect", to: "synthetic" },
      { from: "synthetic", to: "normalize" },
      { from: "synthetic", to: "embed" },
      { from: "normalize", to: "evaluate" },
      { from: "embed", to: "evaluate" },
      { from: "evaluate", to: "tutor" },
    ],
  },
}

export default system
