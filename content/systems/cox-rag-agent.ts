import type { System } from "../types"

const system: System = {
  id: "cox-rag-agent",
  kind: "industry",
  title: "RAG Slack agent for engineering support",
  org: "Cox Automotive",
  role: "Software Engineer Intern",
  dates: "May 2026 – Aug 2026",
  location: "Austin, TX",
  current: false,
  metric: { value: "60%", label: "lower support handling time" },
  summary:
    "A Slack agent that answers engineer and support-ticket questions from a knowledge base that improves itself.",
  bullets: [
    "Drove full-lifecycle development of a RAG Slack agent on AWS AgentCore with a self-improving dual staging/prod knowledge base to answer engineer and support ticket questions, reducing handling time 60% ($12.75K projected annual savings per team)",
  ],
  tech: ["AWS AgentCore", "AWS Bedrock", "Python", "Terraform", "Docker"],
  diagram: {
    nodes: [
      { id: "question", label: "Slack question", group: "input", icon: "chat" },
      { id: "ticket", label: "Support ticket", group: "input", icon: "document", note: "Detected automatically and sent to the triage path." },
      { id: "agent", label: "RAG agent", group: "model", icon: "agent" },
      { id: "triage", label: "Triage agent", group: "model", icon: "agent", note: "Posts a recommendation in the ticket thread." },
      { id: "retrieve", label: "Retrieve + rerank", group: "process", icon: "search" },
      { id: "prod", label: "Production knowledge base", group: "store", icon: "database" },
      { id: "answer", label: "Cited answer", group: "output", icon: "chat" },
      { id: "page", label: "Page engineer", group: "output", icon: "bell", note: "Triggered when confidence is low." },
      { id: "sources", label: "Wiki + chat history", group: "input", icon: "document", note: "Synced nightly." },
      { id: "ingest", label: "Ingest + redact PII", group: "process", icon: "filter" },
      { id: "staging", label: "Staging knowledge base", group: "store", icon: "database" },
      { id: "feedback", label: "Engineer feedback", group: "input", icon: "person" },
      { id: "review", label: "Curator review", group: "process", icon: "check", note: "A person approves changes before they reach production." },
    ],
    edges: [
      { from: "question", to: "agent" },
      { from: "ticket", to: "triage" },
      { from: "triage", to: "retrieve" },
      { from: "agent", to: "retrieve" },
      { from: "retrieve", to: "prod" },
      { from: "prod", to: "answer", label: "citation grounding" },
      { from: "agent", to: "page", label: "low confidence" },
      { from: "sources", to: "ingest" },
      { from: "ingest", to: "staging" },
      { from: "feedback", to: "staging" },
      { from: "staging", to: "review" },
      { from: "review", to: "prod", label: "promote" },
    ],
  },
}

export default system
