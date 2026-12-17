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
  metric: { value: "20k+", label: "Georgia Tech students served" },
  summary:
    "A learning platform that turns course PDFs into interactive knowledge-graph study paths.",
  bullets: [
    "Led deployment of an AI learning platform for 20k+ GT students, turning PDFs into interactive knowledge-graph study paths; coordinated architecture across 5 teams and partnered with GT's College of Computing to integrate faculty course materials",
    "Built a multimodal PDF-to-GraphRAG pipeline using pdfplumber, OCR, and LLM image processing to extract concepts into Neo4j; combined OpenAI embeddings, parallel extraction, and structured graph updates to generate study paths ~50× faster",
  ],
  tech: ["Python", "Neo4j", "GraphRAG", "OpenAI", "OCR"],
  links: [{ label: "Live site", href: "https://smart-path-ai-roan.vercel.app/" }],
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
