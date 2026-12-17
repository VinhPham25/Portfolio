export const education = {
  school: "Georgia Institute of Technology",
  degree: "B.S. in Computer Science",
  scholar: "Honors Program Scholar",
  gpa: "4.0/4.0",
  graduation: "May 2028",
  // One line only, per the design: BS/MS track in AI or ML.
  graduate: "BS/MS program in Artificial Intelligence or Machine Learning, M.S. expected Fall 2029",
  award: {
    name: "President's Undergraduate Research Award (PURA)",
    amount: "$2,000",
    for: "Research at the Mind, Brain, Education (MBE) Lab",
    term: "Spring 2027",
    href: "https://experiential.learning.gatech.edu/urop/pura-salary/",
  },
  // From the previous version of the site; not on the resume. Confirm before launch.
  honors: ["Dean's List", "National Merit Scholar"],
  coursework: [
    "Machine Learning",
    "Artificial Intelligence",
    "Algorithms Honors",
    "Natural Language Understanding",
    "Computer Vision",
    "Data Structures & Algorithms",
    "Linear Algebra",
    "Systems & Networks",
    "Computer Organization & Programming",
    "Discrete Math",
  ],
} as const
