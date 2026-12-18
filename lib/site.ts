// Single source for links and navigation. Facts come from docs/CONTENT.md.

export const site = {
  name: "Vinh Pham",
  email: "vinh.pham2529@gmail.com",
  links: {
    linkedin: "https://www.linkedin.com/in/vinh-t-pham/",
    github: "https://github.com/VinhPham25",
    resume: "/Vinh%20Pham%20-%20Resume.pdf",
  },
  statement: "I build AI that turns human signals into decisions.",
  support:
    "Computer science at Georgia Tech. Research on brain signals and on LLMs for education, and production systems at Cox, Cortado Group and Dell.",
} as const

// Now lives in the hero, so it has no entry here.
export const nav = [
  { href: "#industry", label: "Industry" },
  { href: "#research", label: "Research" },
  { href: "#projects", label: "Projects" },
  { href: "#education", label: "Education" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
] as const
