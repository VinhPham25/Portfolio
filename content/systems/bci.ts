import type { System } from "../types"

const system: System = {
  id: "bci-cursor",
  kind: "earlier",
  title: "Brain-computer interface cursor control",
  org: "SynapseX research team, Georgia Institute of Technology",
  role: "Machine learning developer",
  current: false,
  metric: { value: "4 directions", label: "classified from EEG signals" },
  summary:
    "A pipeline that turns visually evoked EEG signals into cursor commands.",
  bullets: [
    "Built a synthetic EEG generator, a filter-bank CCA feature extractor and a calibrated LDA and SVM ensemble that predicts four cursor directions, served through FastAPI",
  ],
  tech: ["Python", "scikit-learn", "SciPy", "NumPy", "FastAPI"],
  diagram: {
    nodes: [
      { id: "synthetic", label: "Synthetic EEG", group: "input", icon: "wave", note: "Simulates realistic noise, alpha rhythms and artifacts so models can be tested without hardware." },
      { id: "bandpass", label: "Bandpass 8–40 Hz", group: "process", icon: "filter" },
      { id: "fbcca", label: "Filter-bank CCA", group: "process", icon: "gear" },
      { id: "ensemble", label: "LDA + SVM vote", group: "model", icon: "model" },
      { id: "direction", label: "Four directions", group: "process", icon: "branch" },
      { id: "api", label: "FastAPI", group: "process", icon: "server" },
      { id: "cursor", label: "Cursor command", group: "output", icon: "cursor" },
    ],
    edges: [
      { from: "synthetic", to: "bandpass" },
      { from: "bandpass", to: "fbcca" },
      { from: "fbcca", to: "ensemble" },
      { from: "ensemble", to: "direction" },
      { from: "direction", to: "api" },
      { from: "api", to: "cursor" },
    ],
  },
}

export default system
