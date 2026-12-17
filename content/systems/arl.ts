import type { System } from "../types"

const system: System = {
  id: "arl-vibrometry",
  kind: "research",
  title: "Variability in additively manufactured beams",
  org: "Applied Research Laboratories (ARL), University of Texas at Austin",
  role: "Undergraduate Researcher (PI: Dr. Christina Naify)",
  dates: "Jun 2025 – Aug 2025",
  location: "Austin, TX",
  current: false,
  metric: { value: "95%+", label: "precision, 30% over prior methods" },
  summary:
    "An automated laser-vibrometer study of how much 180+ 3D-printed beams differ from one another.",
  bullets: [
    "Designed an experimental study for evaluating dynamic variability in 180+ additively manufactured beams and automated laser Doppler vibrometer tuning via MATLAB to achieve 95%+ precision, a 30% improvement over previous research methods",
    "Optimized regression algorithm runtime by 50%, accelerating statistical analysis to drive research conclusions and publication",
  ],
  tech: ["MATLAB", "Python", "SciPy", "Matplotlib", "CAD", "COMSOL Multiphysics"],
  diagram: {
    nodes: [
      { id: "beams", label: "180+ beams", group: "input", icon: "box" },
      { id: "ldv", label: "Laser vibrometer", group: "process", icon: "scan" },
      { id: "tuning", label: "MATLAB tuning", group: "process", icon: "gear", note: "95%+ precision, 30% better than previous methods." },
      { id: "regression", label: "Regression", group: "model", icon: "model", note: "Runtime cut by 50%." },
      { id: "conclusions", label: "Findings", group: "output", icon: "chart" },
    ],
    edges: [
      { from: "beams", to: "ldv" },
      { from: "ldv", to: "tuning" },
      { from: "tuning", to: "regression" },
      { from: "regression", to: "conclusions" },
    ],
  },
}

export default system
