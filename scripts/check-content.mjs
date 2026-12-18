// Validates content/ against docs/CONTENT.md rules. Usage: npm run check:content
// Needs Node 22.18+ (runs the .ts content files directly by stripping types).
import { readdirSync, readFileSync, existsSync } from "node:fs"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"

const root = resolve(import.meta.dirname, "..")
const errors = []
const err = (where, msg) => errors.push(`${where}: ${msg}`)

const load = async (rel) => (await import(pathToFileURL(join(root, rel)).href)).default

const files = readdirSync(join(root, "content/systems")).filter((f) => f.endsWith(".ts"))
const systems = []
for (const f of files) systems.push({ file: f, data: await load(`content/systems/${f}`) })

const extras = {}
for (const name of ["education", "skills", "about"]) {
  const mod = await import(pathToFileURL(join(root, `content/${name}.ts`)).href)
  extras[name] = mod[name]
}

// ---- Structure
const KINDS = new Set(["industry", "research", "project"])
const GROUPS = new Set(["input", "process", "model", "store", "output"])
const ids = new Set()
for (const { file, data: s } of systems) {
  const at = `systems/${file}`
  if (!s.id || ids.has(s.id)) err(at, `missing or duplicate id "${s.id}"`)
  ids.add(s.id)
  if (!KINDS.has(s.kind)) err(at, `bad kind "${s.kind}"`)
  for (const k of ["title", "org", "summary"]) if (!s[k]) err(at, `missing ${k}`)
  if (!s.story) err(at, "missing story")
  else {
    const sentences = s.story.split(/(?<=[.!?])\s+/).length
    const words = s.story.split(/\s+/).length
    if (sentences > 4) err(at, `story has ${sentences} sentences (max 4)`)
    if (words > 125) err(at, `story is ${words} words (max 125)`)
  }
  for (const l of s.links ?? []) if (!/^https:\/\//.test(l.href)) err(at, `link "${l.label}" must be an https URL`)
  if (!s.tech?.length) err(at, "needs tech list")
  if (s.metric && (!s.metric.value || !s.metric.label)) err(at, "metric needs value and label")
  if (s.summary && s.summary.length > 140) err(at, `summary is ${s.summary.length} chars (max 140)`)

  const d = s.diagram
  if (!d) {
    err(at, "needs a diagram")
    continue
  }
  const nodeIds = new Set()
  for (const n of d.nodes) {
    if (nodeIds.has(n.id)) err(at, `duplicate node id "${n.id}"`)
    nodeIds.add(n.id)
    if (!GROUPS.has(n.group)) err(at, `node "${n.id}" has bad group "${n.group}"`)
    if (n.label.length > 48) err(at, `node "${n.id}" label too long (${n.label.length})`)
  }
  const seen = new Set()
  for (const e of d.edges) {
    if (!nodeIds.has(e.from)) err(at, `edge from unknown node "${e.from}"`)
    if (!nodeIds.has(e.to)) err(at, `edge to unknown node "${e.to}"`)
    const key = `${e.from}>${e.to}`
    if (seen.has(key)) err(at, `duplicate edge ${key}`)
    seen.add(key)
  }
  const connected = new Set(d.edges.flatMap((e) => [e.from, e.to]))
  for (const id of nodeIds) if (!connected.has(id)) err(at, `node "${id}" has no edges`)
  if (!d.nodes.some((n) => n.group === "input")) err(at, "diagram has no input node")
  if (!d.nodes.some((n) => n.group === "output")) err(at, "diagram has no output node")
}

// ---- Text rules
const strings = []
const collect = (v, where) => {
  if (typeof v === "string") strings.push([where, v])
  else if (Array.isArray(v)) v.forEach((x) => collect(x, where))
  else if (v && typeof v === "object") for (const x of Object.values(v)) collect(x, where)
}
for (const { file, data } of systems) collect(data, `systems/${file}`)
for (const [name, data] of Object.entries(extras)) collect(data, name)

const banned = [
  [/\bamazon\b|api gateway/i, "Amazon offer is intentionally off the site"],
  [/\bCIP\b|common integrations|\brally\b|zendesk|overwatch|strands|codebuild|engineering-kb|raji|savarinath|trevor|rybicki/i, "internal Cox name or tool"],
  [/cutting-edge|innovative|passionate|seamless|revolutionary|leverag|elevate|game-chang|state-of-the-art|unleash|supercharge/i, "hype word"],
  [/\p{Extended_Pictographic}/u, "emoji"],
  [/https?:\/\/github\.com\/?$/i, "placeholder GitHub link"],
]
for (const [where, text] of strings)
  for (const [re, msg] of banned) if (re.test(text)) err(where, `${msg}: "${text.slice(0, 70)}"`)

// ---- Numbers must appear in docs/CONTENT.md
const contentPath = join(root, "docs/CONTENT.md")
if (existsSync(contentPath)) {
  const tok = (t) => [...t.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => m[0].replace(/,+$/, ""))
  const known = new Set(tok(readFileSync(contentPath, "utf8")))
  for (const [where, text] of strings)
    for (const n of /^https?:\/\//.test(text) ? [] : tok(text)) if (!known.has(n)) err(where, `number "${n}" not found in docs/CONTENT.md: "${text.slice(0, 70)}"`)
} else {
  console.log("note: docs/CONTENT.md not found, skipping number check")
}

console.log(`check:content scanned ${systems.length} systems, ${strings.length} strings: ${errors.length} error(s)`)
for (const e of errors) console.log("  error " + e)
process.exit(errors.length ? 1 : 0)
