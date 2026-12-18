# Vinh Pham, Portfolio

Personal portfolio for Vinh Pham, a computer science student at Georgia Tech working on machine learning for brain signals and education.

The site has one idea: a single 3D particle brain stands for one mind, and the page is a walk through it. Each section lights its own region of the brain, the brain's own dots write the name and the section headings, and every system opens into an architecture diagram that is also made of the brain's dots.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4 with a closed set of design tokens (no default palette, sizes or shadows)
- Three.js through React Three Fiber, with custom GLSL, one `Points` object (10,000 particles)
- Lucide icons, Vercel Analytics
- Fonts: Bricolage Grotesque and Geist Mono

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
npm run check:design    # design-token rules
npm run check:content   # content rules (see below)
```

Node 22.18 or newer is needed for `check:content`, which runs the TypeScript content files directly.

## Layout

```
app/                 page, layout, global styles and tokens, social preview image
components/          page sections, hero, header, cursor
components/cloud/    the 3D brain: canvas, shaders, text-to-dots sampling
components/explorer/ the diagram dialog and its 2D fallback
content/             all site text and data
content/systems/     one file per industry role, research project or project
lib/                 brain generation, diagram layout, site links
scripts/             content and design checks
public/              resume PDF, headshot, project images
docs/                working notes (git-ignored)
```

## Content

Everything on the page comes from `content/`. To add a project, create a file in `content/systems/`, register it in `content/index.ts`, and run `npm run check:content`.

Each system has a one-line `summary`, a `story` of at most four sentences (goal, work, result), an optional headline `metric`, links, and a `diagram` of nodes and edges. The page groups systems into Industry, Research and Projects, ordered by completion, and groups Industry and Research by organization.

`check:content` enforces the rules: story length, https links, no placeholder links, no hype words, no emoji, a diagram for every system, and every number in the text must appear in the source notes.

## Design rules

- One dark stage. Colors, type sizes, radii and the single easing curve are tokens in `app/globals.css`; `check:design` fails the build on raw values.
- Color is never the only signal: every accent is paired with a text label, and the five section colors were chosen to stay distinguishable under color-blind simulation.
- Title Case for headings and buttons.

## Accessibility and fallbacks

- No WebGL: the 3D layer is not rendered and all text is visible at once.
- Reduced motion: the intro, the dot-writing and the hero sequence are off, and the page is static.
- Screens narrower than 768px: the hero is not pinned and the brain is dimmed behind the text.
- Every diagram has a screen-reader text version, and the dialog is keyboard-operable (Esc closes it).

## Deploy

Hosted on Vercel. The production domain is read at build time from `VERCEL_PROJECT_PRODUCTION_URL` for canonical and social-preview URLs.
