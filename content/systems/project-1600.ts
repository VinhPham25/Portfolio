import type { System } from "../types"

const system: System = {
  id: "project-1600",
  kind: "project",
  title: "Project 1600",
  org: "Multi-district SAT mentorship program",
  role: "Founder",
  dates: "May 2023 – Jan 2026",
  current: false,
  metric: { value: "160+", label: "point average SAT gain across 30+ students" },
  summary:
    "A multi-district SAT mentorship program with its own curriculum and enrollment website.",
  story:
    "I founded Project 1600, a multi-district SAT mentorship program, and built a 10-week curriculum from official Bluebook practice material, with two 90-minute lessons a week and real released SAT problems as homework. I taught small groups of fewer than five alongside two mentors I recruited, using my own strategies and thought process on the same curriculum. Over three years it reached 30+ students across 5+ districts. Comparing each student's first diagnostic with their final real SAT score, the average gain was 160+ points.",
  tech: ["Curriculum design", "Mentorship", "Web development"],
  diagramLabel: "View Diagram",
  diagram: {
    nodes: [
      { id: "website", label: "Program website", group: "input", icon: "monitor", note: "Used for enrollment, course materials and advertising." },
      { id: "bluebook", label: "Official Bluebook practice", group: "input", icon: "document", note: "Official practice material the curriculum was built from." },
      { id: "students", label: "Students, 5+ districts", group: "input", icon: "people", note: "30+ students over three years." },
      { id: "curriculum", label: "10-week curriculum", group: "process", icon: "chart", note: "Two 1.5-hour lessons a week covering the main SAT topics. Every student got the same curriculum." },
      { id: "diagnostic", label: "Diagnostic test", group: "process", icon: "gear", note: "A real practice test that gives each student a starting score." },
      { id: "lessons", label: "Small-group lessons", group: "process", icon: "person", note: "Fewer than five students per class, taught by three mentors: me and two I recruited. I tailored how I taught it, including which topics to stress, how to work practice problems and my own strategies and thought process." },
      { id: "homework", label: "Released SAT problems", group: "process", icon: "document", note: "Real released SAT problems assigned as homework." },
      { id: "final", label: "Final SAT", group: "output", icon: "monitor", note: "The real exam." },
      { id: "gain", label: "160+ point average gain", group: "output", icon: "chart", note: "Each student's final real SAT score minus their first diagnostic score, averaged across students." },
    ],
    edges: [
      { from: "bluebook", to: "curriculum" },
      { from: "website", to: "students", label: "enroll" },
      { from: "students", to: "diagnostic" },
      { from: "diagnostic", to: "lessons" },
      { from: "curriculum", to: "lessons" },
      { from: "lessons", to: "homework" },
      { from: "homework", to: "final" },
      { from: "final", to: "gain" },
    ],
  },
}

export default system
