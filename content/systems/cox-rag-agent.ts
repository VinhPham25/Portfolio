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
  story:
    "Engineers on a platform team were losing up to 8 hours a week to repeat Slack questions and manual ticket work, so I built the agent that handles it, from scratch. A RAG agent on AWS AgentCore answers questions with citations, and a triage path posts a recommendation on each new support ticket and pages the on-duty engineer when confidence is low. A staging and production knowledge base lets it improve from engineer feedback. For the 30+ engineers it serves, handling time per ticket fell from 15 to 6 minutes (60%, a projected $12.75K a year per team), with a median answer in about 9 seconds and 97% citation accuracy.",
  tech: ["AWS AgentCore", "AWS Bedrock", "Python", "Terraform", "Docker"],
  diagram: {
    nodes: [
      { id: "question", label: "Slack question", group: "input", icon: "chat" },
      { id: "ticket", label: "New support ticket", group: "input", icon: "document", note: "Detected automatically, and also synced nightly into the knowledge base." },
      { id: "sources", label: "Wiki + chat history", group: "input", icon: "document", note: "Synced nightly." },
      { id: "feedback", label: "Engineer feedback", group: "input", icon: "person" },
      { id: "slack", label: "Slack interface", group: "process", icon: "monitor", note: "Receives questions and tickets, returns replies and pings engineers." },
      { id: "ingest", label: "Ingestion pipeline", group: "process", icon: "filter", note: "Extracts, filters noise, redacts PII, formats, chunks and writes metadata." },
      { id: "agent", label: "Support agent", group: "model", icon: "agent", note: "One agent answers questions and triages tickets. It reranks what it retrieves and grounds every answer in citations." },
      { id: "page", label: "Page engineer if low confidence", group: "output", icon: "bell", note: "The on-duty engineer is paged directly when the agent is not confident in its answer." },
      { id: "reply", label: "Reply in thread", group: "output", icon: "chat", note: "A cited, confidence-scored answer to a question, or a recommendation on a ticket." },
      { id: "fbwrite", label: "Slack note or wiki PR", group: "process", icon: "branch", note: "Feedback is written onto the Slack message as a citation, or opened as a wiki pull request. Merging syncs it to staging." },
      { id: "staging", label: "Staging knowledge base", group: "store", icon: "database", note: "New material and feedback land here first." },
      { id: "prod", label: "Production knowledge base", group: "store", icon: "database", note: "The agent retrieves from here, using AWS Bedrock Knowledge Bases on S3 Vectors. A curator reviews changes before they are promoted." },
    ],
    edges: [
      { from: "question", to: "slack" },
      { from: "ticket", to: "slack" },
      { from: "slack", to: "agent" },
      { from: "agent", to: "page" },
      { from: "agent", to: "reply" },
      { from: "reply", to: "feedback" },
      { from: "feedback", to: "fbwrite" },
      { from: "fbwrite", to: "staging" },
      { from: "sources", to: "ingest", label: "nightly sync" },
      { from: "ticket", to: "ingest", label: "nightly sync" },
      { from: "ingest", to: "staging" },
      { from: "staging", to: "prod", label: "promote" },
      { from: "prod", to: "agent" },
    ],
  },
}

export default system
