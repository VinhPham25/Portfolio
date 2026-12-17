import type { System } from "../types"

const system: System = {
  id: "mbe-lab",
  kind: "research",
  title: "Brain-signal analysis for surgical training",
  org: "Mind, Brain, Education (MBE) Lab, Georgia Institute of Technology",
  orgShort: "MBE Lab",
  role: "Undergraduate Researcher (PI: Dr. Mason Borzin)",
  dates: "Jan 2026 – Present",
  location: "Atlanta, GA",
  current: true,
  badge: "PURA recipient, Spring 2027",
  metric: { value: "54%", label: "expert and novice separation" },
  summary:
    "An fNIRS preprocessing pipeline and a transfer-entropy framework that show how information moves between brain regions.",
  bullets: [
    "Designed an fNIRS brain-signal preprocessing pipeline using Butterworth filtering, PCA motion correction, and GLM regression; benchmarked against reference software on ASTaUND surgical-training data to establish the MBE Lab's data analysis workflow",
    "Built a multivariate transfer-entropy framework using neural gas symbolization and PCA-compressed conditioning to measure information flow across brain regions, showing a 54% expert/novice separation to identify patterns informing surgical training",
  ],
  tech: ["Python", "fNIRS", "Transfer entropy", "PCA", "GLM"],
  diagram: {
    nodes: [
      { id: "fnirs", label: "fNIRS channels", group: "input", icon: "wave", note: "Near-infrared light measures blood-oxygen changes across the scalp." },
      { id: "astaund", label: "Surgical-training data", group: "store", icon: "database" },
      { id: "filter", label: "Butterworth filter", group: "process", icon: "filter" },
      { id: "motion", label: "Motion correction", group: "process", icon: "scan" },
      { id: "glm", label: "GLM regression", group: "process", icon: "chart" },
      { id: "symbolize", label: "Neural gas symbols", group: "process", icon: "embed" },
      { id: "condition", label: "PCA conditioning", group: "process", icon: "gear" },
      { id: "te", label: "Transfer entropy", group: "model", icon: "model", note: "Measures how much one region's past activity predicts another's future." },
      { id: "flow", label: "Information flow", group: "output", icon: "graph" },
      { id: "separation", label: "Expert vs novice", group: "output", icon: "chart" },
    ],
    edges: [
      { from: "astaund", to: "fnirs" },
      { from: "fnirs", to: "filter" },
      { from: "filter", to: "motion" },
      { from: "motion", to: "glm" },
      { from: "glm", to: "symbolize" },
      { from: "symbolize", to: "condition" },
      { from: "condition", to: "te" },
      { from: "te", to: "flow" },
      { from: "flow", to: "separation" },
    ],
  },
}

export default system
