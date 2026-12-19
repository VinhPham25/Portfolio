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
      { id: "profile", label: "Assignment + mastery profile", group: "input", icon: "chart", note: "From a real student's failed attempt on this assignment: their 41-skill mastery profile right after it, from a knowledge-tracing model. All three generation arms share it." },
      { id: "bundle", label: "Reviewed mistake bundle", group: "input", icon: "document", note: "The reviewed mistakes from that attempt. Used by the conditioned and reflected arms." },
      { id: "oneshot", label: "One-shot generation (baseline)", group: "model", icon: "agent", note: "The baseline: the model writes the submission directly." },
      { id: "conditioned", label: "Conditioned generation", group: "model", icon: "agent", note: "The model writes the submission from the reviewed mistake bundle." },
      { id: "plan", label: "Mistake plan", group: "process", icon: "check", note: "Which mistakes the conditioned program should contain." },
      { id: "reflected", label: "Reflected revision", group: "process", icon: "cycle", note: "The model critiques the conditioned program and revises that same code, using only the code and the mistake plan. No test feedback." },
      { id: "synthetic", label: "Synthetic submissions", group: "store", icon: "database", note: "Three versions for each real case: one-shot, conditioned and reflected." },
      { id: "normalize", label: "Graph normalization", group: "process", icon: "graph" },
      { id: "embed", label: "Code embedding", group: "process", icon: "embed" },
      { id: "evaluate", label: "Similarity evaluator", group: "model", icon: "model", note: "Combines both signals to judge functional similarity." },
      { id: "tutor", label: "Tutoring data", group: "output", icon: "box" },
    ],
    edges: [
      { from: "profile", to: "oneshot" },
      { from: "profile", to: "conditioned" },
      { from: "bundle", to: "conditioned" },
      { from: "conditioned", to: "plan" },
      { from: "plan", to: "reflected" },
      { from: "oneshot", to: "synthetic" },
      { from: "conditioned", to: "synthetic" },
      { from: "reflected", to: "synthetic" },
      { from: "synthetic", to: "normalize" },
      { from: "synthetic", to: "embed" },
      { from: "normalize", to: "evaluate" },
      { from: "embed", to: "evaluate" },
      { from: "evaluate", to: "tutor" },
    ],
  },
}

export default system
