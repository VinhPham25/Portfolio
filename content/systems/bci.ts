import type { System } from "../types"

const system: System = {
  id: "bci-cursor",
  kind: "project",
  title: "Brain-computer interface cursor control",
  org: "SynapseX research team, Georgia Institute of Technology",
  role: "Machine learning developer",
  dates: "Aug 2025 – Dec 2025",
  current: false,
  metric: { value: "4 directions", label: "classified from EEG signals" },
  summary:
    "A pipeline that turns visually evoked EEG signals into cursor commands.",
  story:
    "I was the machine learning developer on the SynapseX team's brain-computer interface, which moves a cursor using visually evoked EEG signals. I built a synthetic EEG generator to develop against, a filter-bank CCA feature extractor to pull out the evoked response, and a calibrated LDA and SVM ensemble to classify it. The model predicts four cursor directions and is served through FastAPI so the cursor can be driven by it live.",
  tech: ["Python", "scikit-learn", "SciPy", "NumPy", "FastAPI"],
  links: [
    { label: "Repository", href: "https://github.com/VinhPham25/Brain-Computer-Interface" },
  ],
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
