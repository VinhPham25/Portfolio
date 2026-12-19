import type { System } from "../types"

const system: System = {
  id: "arl-vibrometry",
  kind: "research",
  title: "Variability in additively manufactured beams",
  org: "Applied Research Laboratories (ARL), University of Texas at Austin",
  orgShort: "ARL, UT Austin",
  role: "Undergraduate Researcher (PI: Dr. Christina Naify)",
  dates: "Jun 2025 – Aug 2025",
  location: "Austin, TX",
  current: false,
  metric: { value: "95%+", label: "precision, 30% over prior methods" },
  summary:
    "An automated laser-vibrometer study of how much 180+ 3D-printed beams differ from one another.",
  story:
    "The goal was to measure how much 180+ additively manufactured (3D-printed) beams differ from one another. I designed the experiment, modeled the beams in SolidWorks and printed them on three types of 3D printer, then automated the tuning of the laser Doppler vibrometer in MATLAB, reaching 95%+ precision in measurement repeatability and analysis variance, a 30% improvement over previous methods. I also cut the regression algorithm's runtime by 50%, which sped up the statistics behind the conclusions. I wrote up the results in a paper published in the ARL research journal.",
  tech: ["MATLAB", "Python", "SciPy", "Matplotlib", "CAD", "COMSOL Multiphysics"],
  links: [
    { label: "Paper on LinkedIn", href: "https://www.linkedin.com/in/vinh-t-pham/overlay/Position/2711748342/treasury/?profileId=ACoAAEhlsYsBJptLf0f-r8JNoYbDR-wPLunUD8s" },
  ],
  diagram: {
    nodes: [
      { id: "cad", label: "SolidWorks beam model", group: "input", icon: "document", note: "Each beam is modeled in SolidWorks." },
      { id: "print", label: "3D printing", group: "process", icon: "gear", note: "The beams were printed on three types of 3D printer, one of them a Bambu Lab." },
      { id: "beams", label: "180+ printed beams", group: "store", icon: "box" },
      { id: "ldv", label: "Laser vibrometer", group: "process", icon: "scan", note: "Measures how each beam vibrates." },
      { id: "tuning", label: "MATLAB tuning", group: "process", icon: "gear", note: "Automates the vibrometer's tuning. 95%+ precision, 30% better than previous methods." },
      { id: "regression", label: "Regression", group: "model", icon: "model", note: "Runtime cut by 50%." },
      { id: "conclusions", label: "Findings", group: "output", icon: "chart" },
    ],
    edges: [
      { from: "cad", to: "print" },
      { from: "print", to: "beams" },
      { from: "beams", to: "ldv" },
      { from: "ldv", to: "tuning" },
      { from: "tuning", to: "regression" },
      { from: "regression", to: "conclusions" },
    ],
  },
}

export default system
