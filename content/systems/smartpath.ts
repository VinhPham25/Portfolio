import type { System } from "../types"

const system: System = {
  id: "smartpath-ai",
  kind: "project",
  title: "SmartPathAI",
  org: "Big Data Big Impact",
  role: "Project Lead",
  dates: "Aug 2025 – Present",
  location: "Atlanta, GA",
  current: true,
  metric: { value: "20k+", label: "expected Georgia Tech users" },
  summary:
    "A learning platform that turns course PDFs into interactive knowledge-graph study paths.",
  story:
    "SmartPathAI turns course PDFs into interactive knowledge-graph study paths, and it is built for GT's 20k+ students. I led it, coordinating architecture across 5 teams and partnering with the College of Computing to bring in faculty course materials. I built the multimodal pipeline that extracts each PDF's concepts into Neo4j using pdfplumber, OCR and LLM image processing. Having the LLM generate JSON, which it does far more reliably than Cypher, and converting it with parallel extraction made study-path generation about 50x faster than the first version.",
  tech: ["Python", "Neo4j", "GraphRAG", "OpenAI", "OCR"],
  links: [
    { label: "Live site", href: "https://smart-path-ai-roan.vercel.app/" },
    { label: "Web app repository", href: "https://github.com/VinhPham25/Smart-Path-AI/tree/save-chat-history" },
    { label: "AI server repository", href: "https://github.com/VinhPham25/smartpathai-aiserver" },
  ],
  diagram: {
    nodes: [
      { id: "pdfs", label: "Course PDFs", group: "input", icon: "document" },
      { id: "faculty", label: "Faculty materials", group: "input", icon: "person", note: "Integrated with Georgia Tech's College of Computing." },
      { id: "extract", label: "OCR + LLM extraction", group: "process", icon: "filter", note: "Reads text, scanned pages and figures." },
      { id: "concepts", label: "Concept extraction", group: "process", icon: "gear" },
      { id: "embeddings", label: "Embeddings", group: "model", icon: "embed" },
      { id: "graph", label: "Neo4j graph", group: "store", icon: "graph" },
      { id: "paths", label: "Study paths", group: "process", icon: "branch" },
      { id: "students", label: "20k+ students", group: "output", icon: "people" },
    ],
    edges: [
      { from: "pdfs", to: "extract" },
      { from: "faculty", to: "extract" },
      { from: "extract", to: "concepts" },
      { from: "concepts", to: "embeddings" },
      { from: "embeddings", to: "graph" },
      { from: "concepts", to: "graph", label: "graph updates" },
      { from: "graph", to: "paths" },
      { from: "paths", to: "students" },
    ],
  },
}

export default system
