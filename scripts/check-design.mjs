// Mechanical checks for the rules in docs/DESIGN.md.
// Usage: npm run check:design   (exits 1 if any error is found)
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, extname } from "node:path"

const ROOTS = ["app", "components", "content", "lib"]
const ALLOWED_SPACING = new Set(["0", "1", "2", "3", "4", "6", "8", "12", "16", "24", "32", "px"])
const SPACING_RE =
  /(?<![\w-])-?(?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y)-(\d+(?:\.\d+)?)(?![\w.])/g

const classRules = [
  ["gradient", /(?:linear|radial|conic)-gradient|\bbg-gradient|\bbg-(?:linear|radial|conic)|\b(?:from|via|to)-(?:ink|signal|flow|[a-z]+-\d{2,3})\b/, "No gradients"],
  ["shadow", /\b(?:drop-)?shadow(?:-[\w\[\]]+)?\b(?=[\s"'`])/, "No shadows or glow"],
  ["blur", /\b(?:backdrop-)?blur(?:-[\w\[\]]+)?\b(?=[\s"'`])/, "No blur or glass"],
  ["rounded", /\brounded(?:-(?:full|md|lg|xl|2xl|3xl|t|b|l|r)[\w-]*)?\b(?=[\s"'`])/, "Radii: only rounded-none or rounded-sm"],
  ["italic", /\bitalic\b|<em>|<i>/, "No decorative italics"],
  ["caps", /\buppercase\b|tracking-(?:wider|widest)/, "No tiny all-caps labels"],
  ["text-size", /\btext-(?:[3-9]xl)\b|\btext-\[\d/, "Font size outside the scale"],
  ["palette", /\b(?:text|bg|border|ring|fill|stroke|decoration|from|to|via)-(?:gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)\b/, "Color outside the 3-color palette"],
  ["hex", /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])/, "Raw hex outside tokens (use token classes)"],
  ["bounce", /animate-(?:bounce|pulse|ping)/, "No bounce or pulse"],
]
const warnRules = [["center", /\btext-center\b/, "Centered text: avoid unless deliberate"]]
const hype = /\b(?:cutting-edge|innovative|passionate|seamless(?:ly)?|revolutionary|leverage[sd]?|elevate[sd]?|game-chang\w+|state-of-the-art|unleash\w*|supercharge\w*)\b/i
const emoji = /\p{Extended_Pictographic}/u

const files = []
const walk = (dir) => {
  let entries
  try { entries = readdirSync(dir) } catch { return }
  for (const e of entries) {
    const p = join(dir, e)
    if (statSync(p).isDirectory()) walk(p)
    else if ([".ts", ".tsx", ".css"].includes(extname(p))) files.push(p)
  }
}
ROOTS.forEach(walk)

let errors = 0
let warnings = 0
const report = (kind, file, line, msg, text) => {
  console.log(`${kind} ${file}:${line}  ${msg}\n    ${text.trim().slice(0, 120)}`)
  if (kind === "error") errors++
  else warnings++
}

for (const file of files) {
  if (file.startsWith("app/type-test") || file.startsWith("app/mockup") || file.startsWith("components/mockup")) continue // scratch pages, deleted before launch
  if (file.endsWith("shaders.ts")) continue // GLSL, not class names
  const isCss = file.endsWith(".css")
  readFileSync(file, "utf8").split("\n").forEach((text, i) => {
    const n = i + 1
    if (text.includes("design-check-ignore")) return
    if (isCss) {
      if (/(?:linear|radial|conic)-gradient\(|box-shadow|text-shadow|backdrop-filter|filter:\s*blur/.test(text) && !text.trim().startsWith("/*") && !text.includes("--"))
        report("error", file, n, "No gradients, shadows or blur", text)
      return
    }
    const code = text.replace(/\/\/.*$/, "")
    for (const [, re, msg] of classRules) if (re.test(code)) report("error", file, n, msg, text)
    for (const [, re, msg] of warnRules) if (re.test(code)) report("warn ", file, n, msg, text)
    for (const m of code.matchAll(SPACING_RE))
      if (!ALLOWED_SPACING.has(m[1])) report("error", file, n, `Spacing ${m[0]} is off the 4px grid set (0,1,2,3,4,6,8,12,16,24,32)`, text)
    if (hype.test(text)) report("error", file, n, "Hype word", text)
    if (emoji.test(text)) report("error", file, n, "Emoji", text)
  })
}

console.log(`\ncheck:design scanned ${files.length} files: ${errors} error(s), ${warnings} warning(s)`)
process.exit(errors ? 1 : 0)
