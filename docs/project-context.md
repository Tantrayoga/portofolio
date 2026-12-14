# Project context

Paste this at the start of a new chat. It describes the whole site as it
stands, the decisions behind it and the constraints that must hold, so work can
continue without rediscovering any of it.

**The avatar's artwork is finished. Do not redraw or re-export it.** Its
behaviour (springs, expressions) lives in `components/avatar/index.tsx` and is
open to change.

---

## 1. Who this is for

Ariel Tantrayoga Pinaringan ("Tantra"), third-year undergraduate at the
University of Toronto (St. George): Double Specialist in Computer Science +
Data Science, Minor in Economics. Splits time between Toronto and Temanggung,
Central Java. Backend and distributed systems, applied ML, quantitative
engineering. President of PERMIKATO for 2026/2027.

Audience: recruiters and hiring managers for SWE, backend, ML/AI, data science
and quantitative fintech internships.

**Hard content rules**

- **Never show a GPA.** `lib/validate-content.ts` fails the build if "GPA" or
  "CGPA" appears in the content, and the Playwright suite checks every route.
- **Never invent a fact or a metric.** Every number on the site comes from
  Tantra or from the project's own README. Anything not yet known is either a
  `[PLACEHOLDER]` (rendered as a dashed chip; `npm run check:placeholders`
  lists them, and a test fails if one is visible) or is left out entirely.
  Currently there are none.
- PERMIKATO sits below the technical work in the hierarchy. Its outcomes list
  is empty on purpose and hides itself.
- **BRI wording:** Tantra *extended* an existing self-hosted Django platform.
  Never say Tantra built the platform from scratch, and never use "air-gapped"
  (the build fails on it). The diagram is generalised.
- **No résumé button** until a PDF exists: add `resume: "/resume.pdf"` to
  `links` in `lib/content.ts` and every résumé button appears.
- No Codeforces section.

## 2. Stack

Next.js 16.3.2 (App Router, Turbopack), React 19, TypeScript, Tailwind v4.
Motion: `framer-motion`, `gsap` + ScrollTrigger, `lenis`. Graph: `d3-force`.
Charts: `d3-scale`, `d3-shape`. WebGL: `three` (plain, no react-three-fiber).
Validation: `zod`. Tests: `@playwright/test`, `@axe-core/playwright`.
Build tooling: `sharp`, `svgo`.

```
npm run dev                   # localhost:3000
npm run build                 # also validates all content against Zod
npm run lint                  # must stay clean
npm run test:e2e              # Playwright, against the production build
npm run check:placeholders    # lists every [PLACEHOLDER] still in the data
npm run build:avatar          # regenerates the avatar from art/avatar/
```

**This is not the Next.js in your training data.** `AGENTS.md` requires reading
the relevant guide in `node_modules/next/dist/docs/` before writing code.

## 3. Routes

```
/                        one screen, no scroll on desktop — hero, avatar, chat
/skills                  force graph (or matrix), wired to projects
/projects                flagship, featured, archive, experience, leadership
/projects/[slug]         six static case studies
/_not-found              404 with the avatar searching
/icon /apple-icon /opengraph-image /sitemap.xml /robots.txt
```

**The About page is parked, not deleted.** It lives in `app/_about/` (an
underscore folder is not routed), so `/about` is a 404 and nothing links to it.
Its components (`components/about-narrative.tsx`, `components/about/`), its
chapters in `lib/content.ts` and its photos in `public/media/about/` are kept.
To bring it back, rename the folder to `app/about` and restore the links in
the header, the ⌘K palette, the home chat, the sitemap and the backdrop's
route list.

## 4. Single source of truth

| File | Holds |
|---|---|
| `lib/content.ts` | person, links, skills, projects (with case studies), experience, leadership, competitive programming, About chapters, terminal sessions |
| `lib/media.ts` | every image/video slot, with its reserved aspect ratio |
| `lib/architecture.ts` | the architecture diagrams, as nodes and edges |
| `lib/schema.ts` | Zod schemas; all content types are inferred from these |
| `lib/validate-content.ts` | runs the schemas and cross-reference checks at build time |
| `lib/placeholder.ts` | the `[PLACEHOLDER]` convention |
| `lib/site-url.ts` | the public origin: `NEXT_PUBLIC_SITE_URL`, else Vercel's production URL, else localhost |

Content files import schema **types only**, so Zod never ships to the client. **Adding a project, a skill or
a diagram is a data edit, never a component edit.**

Projects, in order: Ask Toronto and ChronosML (flagship), Global Trade
Network Dashboard and Toronto Shelter Signal (featured), Torio and AIDLINK
(archive). The Quantitative Market Regime & Backtest Engine was removed
because it is not built; its Backtest Explorer went with it.

A project's media slot is optional. Without a screenshot, its card shows its
architecture diagram; without either, the card is text-only (Shelter Signal).
A `21/9` image (Ask Toronto's charts) spans the full card instead of sitting in
the half-width column. Gallery images can carry their own alt text. Each project's `skillsUsed` carries the
context the skill was used in; those are the edges of the skills graph.

Every case study renders through one template: hero metadata and headline
metrics → the problem → interactive component → key decisions (chosen vs.
rejected) → validation and outcomes → what I'd do differently → links. A
section with nothing honest to say is omitted, not padded.

## 5. Design system

"Precision editorial engineering tool": Swiss grid discipline, one accent,
hairlines. Deliberately not the AI-default look (cream + terracotta), and not a
stock dark template.

Every colour is a semantic token in `app/globals.css` with a light and a dark
value. Theme is `data-theme` on `<html>`, light by default, set before first
paint by an inline script.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--paper` | `#f6f7f9` | `#0b0e14` | page |
| `--card` | `#ffffff` | `#111622` | raised surfaces |
| `--ink` | `#10141c` | `#f1f5f9` | primary text |
| `--graphite` | `#4a5568` | `#94a3b8` | secondary text |
| `--rule` | `#e2e8f0` | `#1e293b` | hairlines |
| `--accent` | `#1f4fd8` | `#4f7df3` | the only accent |
| `--accent-tint` | accent at 8% | accent at 12% | selected surfaces |
| `--on-accent` | `#ffffff` | `#0b0e14` | text on an accent fill |

`--cat-lang`, `--cat-backend`, `--cat-data`, `--cat-db` (plus `--cat-on`) exist
**only** for the skills graph and the stack-badge dots. `--ok` is the
availability dot.

Type: **Fraunces** display / **Archivo** body / **JetBrains Mono** for every
metric, timestamp and shortcut (tabular numerals). Self-hosted via `next/font`.
Scale classes: `.t-display .t-page .t-chapter .t-row .t-card .t-eyebrow
.t-lead .t-body .t-meta .t-stat .t-num`.

Surface details: a 2.5% film-grain layer (`.grain`), and `components/ui/frame`
— a hairline box with a crosshair at each corner, reserved for technical
modules.

**Guardrails. These are deliberate; do not reintroduce any of them.**

- No custom cursor. The native pointer is never hidden.
- No preloader or loading screen.
- No typewriter or fade-in on hero text: it is at `opacity: 1` in the server
  HTML.
- No scroll-jacking. The document scrolls natively; Lenis only eases wheel
  steps at 1:1 distance and is off on touch and under reduced motion.
- No skill percentage bars, logo walls, or equal-weight bento grids.
- Scroll-driven animation uses `transform` and `opacity` only. No `clip-path`,
  `width`, `height`, `top` or `left`.

## 6. Motion system

`lib/motion.ts` is the single source of curves, durations and springs;
`app/globals.css` mirrors it as custom properties.

Reduced motion has two layers, both read through `lib/prefs.ts`:

1. the OS `prefers-reduced-motion` setting, and
2. the page toggle (header and ⌘K), stored in `localStorage` and applied as
   `data-motion="reduced" | "full"` on `<html>`. An explicit choice wins in
   either direction.

Components subscribe with `useReducedMotionPref()`, so the toggle takes effect
immediately: it unmounts the WebGL backdrop, destroys Lenis, swaps the About
deck for the reading flow, switches Skills to the matrix and freezes the
avatar.

## 7. Interactive islands

Each has a rationale comment at the top of its file.

- **Avatar** — `components/avatar/index.tsx`. 13 layers: 4 raster WebP + 9
  vector features. Critically damped springs (eyes 280/26, head 120/22, torso
  60/20, with masses chosen so zeta ≈ 1). Random blinks every 3.2–5.8s. States:
  smile with lid squint (chat or nav hover), attentive brows with gaze on the
  caret (typing), puzzled (404), idle breathing and sway after 2.6s. Driven by
  window events `avatar:look`, `avatar:mood`, `avatar:expression`.
- **Scripted chat** — `components/home-chat.tsx`. Weighted regex routing,
  answers built from `lib/content.ts`. Not an LLM and says so.
- **Scroll wireframe** — `components/three/scroll-wireframe.tsx`, gated by
  `backdrop.tsx`. A GLSL ridge-line terrain (simplex noise, twin peaks,
  distance fog) coupled to scroll velocity and the cursor. Loaded only at
  ≥768px, with motion on, on `/` and `/about`, after idle. DPR capped at 1.5;
  paused when hidden.
- **About narrative** — `components/about-narrative.tsx`. Pinned, scrubbed deck
  on desktop using `position: sticky` and transform-only GSAP timelines; plain
  reading flow otherwise. Both are in the server HTML and CSS picks one before
  hydration.
- **Skills graph** — `components/skill-graph.tsx` (d3-force), with
  `components/skills/skill-matrix.tsx` as the table view. Hubs, skills and work
  nodes; selection dims the rest to 18%, pulls neighbours in with a radial
  force and opens a slide-over inspector. Full keyboard equivalents.
- **Architecture stepper** — `components/projects/architecture-stepper.tsx`.
  Used by Ask Toronto, ChronosML, the trade network and the BRI role. Node
  sublabels must stay within ~23 characters or they overflow the node.
- **Command palette** — `components/command-palette.tsx`. ⌘K / Ctrl+K,
  combobox + listbox, focus trap and restoration.

## 8. Non-negotiable constraints

Every one of these is currently met and covered by `tests/portfolio.spec.ts`.

- **WCAG 2.2 AA**, zero axe violations in both themes on every route.
- **No horizontal overflow at 375px** on any route.
- **CLS ≤ 0.05.** Every island reserves its box first: avatar 1:1,
  architecture diagram 16:10, every media slot its own ratio.
- **60fps.** Measured through the pinned About scroll: median 16.7ms, no frame
  over 32ms.
- **Readable with JavaScript off.** Client-only islands carry `.js-only`, and
  their server-rendered equivalents carry `.no-js-show`.
- **Keyboard-complete.** Skip link first; visible 2px focus ring; no drag-only
  interaction; targets at least 24×24px.
- **Code splitting.** three.js and d3-force are dynamic imports and never
  part of the first paint.

## 9. Known gaps — the actual work left

- **Screenshots.** Toronto Shelter Signal, Torio and AIDLINK have no media yet
  (text-only cards). Ask Toronto could use a demo screenshot alongside its
  results chart. Add a slot in `lib/media.ts` when there is one.
- **Résumé PDF.** Not linked yet; see the content rules above.
- **Deployment.** Target is Vercel (Hobby plan). No domain is hardcoded:
  `lib/site-url.ts` uses `NEXT_PUBLIC_SITE_URL` if set, otherwise Vercel's
  `VERCEL_PROJECT_PRODUCTION_URL`.
- **About page** is parked in `app/_about/` (see above).

## 10. How to verify a change

Do not trust that it looks right. The failures on this project were all found
by measuring or by looking at a screenshot, not by reading code.

```bash
npm run build && npm run lint && npm run test:e2e
```

Traps that cost real time here:

- **Playwright's `fullPage` screenshots do not scroll**, so anything revealed
  on intersection looks blank. Scroll to the element instead.
- **`transition-colors` includes `outline-color`**, so a focus ring sampled
  immediately reads the pre-transition colour. Wait ~450ms.
- **A `transform` or `will-change: transform` ancestor captures
  `position: fixed`.** The page-transition wrapper animates a transform, so
  overlays render through `components/ui/portal` and the backdrop lives in the
  root layout.
- **A CSS transform and a GSAP `yPercent` add up.** A card parked with
  `translate3d(0,100%,0)` in the HTML must be handed to GSAP with
  `gsap.set(el, { y: 0, yPercent: 100 })` first.
- **A `<table>` ignores `.sr-only`'s 1px width** and stretches the page. Put
  `sr-only` on a wrapper.
- **Unlayered CSS beats Tailwind utilities.** Component classes go in
  `@layer components` so a utility can still override them.

## 11. Working style that fits this project

Screenshot your own output and criticise it before calling anything done.
State what was verified and what was not. If something is a placeholder, say so
rather than letting it look finished.
