# Project context

Paste this at the start of a new chat. It describes the whole site as it
stands, the decisions behind it and the constraints that must hold, so work can
continue without rediscovering any of it.

**The avatar is finished. Do not change it.** Everything else is open.

---

## 1. Who this is for

Ariel Tantrayoga Pinaringan ("Tantra"), third-year Computer Science + Data
Science double specialist at the University of Toronto, minor in Economics.
Indonesian, from Temanggung in Central Java, studying in Toronto on a full-ride
scholarship from Indonesia's Ministry of Education. Backend engineering and
applied machine learning. President of PERMIKATO, the Indonesian student
association across Toronto's universities.

Audience: recruiters and hiring managers for SWE/data internships, TA
committees, collaborators.

Links — GitHub `https://github.com/Tantrayoga`, LinkedIn
`https://linkedin.com/in/tantrayoga`, email `arieltantra1@gmail.com`.

## 2. Stack

Next.js 16.3.2 (App Router, Turbopack), React 19, TypeScript, Tailwind v4.
Motion: `framer-motion`, `gsap` + ScrollTrigger, `lenis`. Graph: `d3-force`.
Build tooling: `sharp`, `svgo`, `playwright` (dev only).

```
npm run dev            # localhost:3000
npm run build
npm run lint           # must stay clean
npm run build:avatar   # regenerates the avatar from art/avatar/
```

**This is not the Next.js in your training data.** `AGENTS.md` requires reading
the relevant guide in `node_modules/next/dist/docs/` before writing code.

## 3. Routes

```
/                        single screen, no scroll — avatar + chat entry
/about                   six-chapter scroll narrative
/skills                  force-directed graph, wired to projects
/projects                featured cards + full list
/projects/[slug]         four static detail pages
/_not-found              404 with the avatar searching
/icon /apple-icon /opengraph-image /sitemap.xml /robots.txt
```

## 4. Design system

Light editorial. The direction was chosen deliberately *against* the AI-default
look (cream + high-contrast serif + terracotta). Do not drift back toward it.

| Token | Value | Role |
|---|---|---|
| `--paper` | `#f6f7f9` | page |
| `--card` | `#ffffff` | raised surfaces |
| `--ink` | `#10141c` | primary text, 17.1:1 |
| `--graphite` | `#565e6e` | secondary text, 6.0:1 |
| `--rule` | `#dfe3e9` | borders |
| `--accent` | `#1f4fd8` | the only accent, 6.2:1 |

Four extra hues (`--cat-lang`, `--cat-backend`, `--cat-data`, `--cat-db`) exist
**only** for the Skills graph clusters and appear nowhere else.

Type: **Instrument Serif** display / **Archivo** body / **JetBrains Mono**
utility, self-hosted through `next/font` with no layout shift. Scale classes in
`app/globals.css` under `@layer components`: `.t-display .t-page .t-chapter
.t-row .t-card .t-eyebrow .t-lead .t-body .t-meta .t-stat`. They sit in the
components layer so Tailwind utilities can still override colour.

## 5. Motion system

`lib/motion.ts` is the single source; `app/globals.css` mirrors it as custom
properties so CSS and JS cannot drift. **Every animation draws from these** —
nothing invents its own curve or duration.

- Entrances `expo.out` / `power4.out`; exits the softer `power2.inOut`
- Micro-interactions 0.24–0.36s, real moves 0.6–1.2s
- Nothing linear, nothing on a browser default

Shared primitives in `components/motion/`: `smooth-scroll` (Lenis driven by
GSAP's ticker so scrub stays locked), `preloader` (FLIP hand-off into the
header wordmark, 1.2s minimum hold), `page-transition`, `cursor` (state via a
`data-cursor` attribute), `magnetic`, `char-ripple` (per-character nav hover,
interruptible), `reveal-lines` (masked heading reveal), `stagger-in`,
`count-up`.

## 6. Content

`lib/content.ts` is the single source of truth for person, links, skills,
projects, the skill→project edges and the About chapters. `lib/media.ts` is the
media manifest. **Adding a project or a skill is a data edit, never a component
edit.**

Skills are deliberately trimmed to what he can defend in an interview. Do not
pad the list.

Projects, featured in this order: Global Trade Network Dashboard (Mar 2025),
Toronto Shelter Signal (SDSS Datathon 2026), Torio (Dec 2025). Then AIDLINK
(NewHacks 2024) in the full list. A stock analysis web app (FastAPI, React,
PostgreSQL, Celery/Redis, ML regime classification) is in progress and becomes
the lead featured entry once it ships — leave room for it.

**Every outbound link was verified live.** The Render demo cold-starts in about
40 seconds after idling, which the card says explicitly rather than letting a
recruiter think it is broken. Do not add a live link without checking it
responds.

## 7. The avatar — finished, leave alone

Hand-drawn art supplied as 13 SVGs on one shared 1000×1200 canvas, already
positioned relative to each other.

Split by **how each part moves**, not by what it is:

- Four rigid layers ship as WebP in `public/avatar/` (210KB total): body,
  hair-back, head, hair-front. They only ever move rigidly, which a raster
  handles perfectly. As SVG they were 1.5MB.
- Features that move relative to the head stay vector in
  `components/avatar/parts/art.tsx` (generated): nose, brows, both eyes, both
  mouths. Each eye is split by colour so the iris tracks while sclera and
  lashes stay put.

Two source files are intentionally unused — `Full.svg` and `Head Full.svg` have
the features baked in, so nothing could animate.

Behaviour: cursor tracking with eyes leading and head following, both springs at
or past critical damping so nothing overshoots; torso follows at ~26% on a
slower spring; blink; smile with lower-lid squint on chat hover; a glance when
a nav item is hovered, via the `avatar:look` event; idle sway after 2.6s still.

Rebuild with `npm run build:avatar`. Source art in `art/avatar/`.

## 8. Non-negotiable constraints

Every one of these is currently met and verified. Do not regress them.

- **WCAG AA contrast.** Zero violations. Never fade body copy — a scrubbed
  paragraph at 0.55 opacity failed an audit and had to become transform-only.
- **Animate only transform and opacity.** No layout properties.
- **60fps.** Median 16.7ms, zero frames over 32ms, both while the avatar tracks
  and through the About scroll.
- **CLS 0.**
- **`prefers-reduced-motion`** disables Lenis, the custom cursor, avatar
  tracking, scrub and magnetism. Content stays fully visible.
- **Works with JavaScript off.** The whole narrative, project list and detail
  copy are in the server HTML. Reveals render visible by default and only arm
  below-fold elements.
- **375px.** No horizontal overflow anywhere. Mobile fallbacks are *designed*,
  not degraded — the Skills graph becomes a real grouped list, and About drops
  pinning entirely rather than scrubbing on a phone.
- **Visible keyboard focus** on every interactive element, 2px accent ring.

## 9. Known gaps — the actual work left

**Media.** Nine slots are still placeholders. Each reserves its exact final
aspect ratio, so filling them shifts nothing. Set `src` (or `frames`) in
`lib/media.ts`:

| Slot | Aspect | Shoot at |
|---|---|---|
| `about/temanggung` | 4:5 | 1200×1500 |
| `about/scholarship` | 3:2 | 1600×1067 |
| `about/toronto-arrival` | 3:2 | sequence, ~40 frames |
| `about/teaching` | 3:2 | 1600×1067 |
| `about/building` | 16:9 | video 1920×1080 + poster |
| `about/permikato` | 3:2 | 1600×1067 |
| `project/toronto-shelter-signal` | 16:9 | 1800×1125 |
| `project/torio` | 16:9 | video 1920×1080 + poster |
| `project/aidlink` | 1:1 | 480×480 |

**Per-repo links.** All four projects point at the GitHub profile root, not
individual repos.

**Not deployed.** No git remote, no custom domain. `NEXT_PUBLIC_SITE_URL` feeds
metadataBase, sitemap and robots at deploy time.

**Chat is scripted, not an LLM.** `components/home-chat.tsx` matches keywords
with weighted scoring and answers from real content. It says so plainly when
asked rather than pretending. Structured so a real model could slot in behind
the same interface.

**Possible next steps, in rough order of value:** fill the media slots; deploy;
swap in per-repo links; add the stock analysis project; consider a real model
behind the chat.

## 10. How to verify a change

Do not trust that it looks right — the failures on this project were all found
by measuring, not by reading code.

```bash
npm run build && npm run lint      # both must be clean
```

Then drive the real page with Playwright and **look at the screenshot**. Check
axe (`@axe-core/playwright`, tags `wcag2a wcag2aa wcag21a wcag21aa
best-practice`), contrast against computed backgrounds, horizontal overflow at
1440/768/375, reduced-motion behaviour, JavaScript-disabled content, CLS, and
frame times during scroll and cursor tracking.

Two traps that cost real time here:

- **Playwright's `fullPage` screenshots do not scroll**, so anything revealed
  by IntersectionObserver looks blank. That is a capture artifact, not a bug —
  verify by scrolling to the element and reading its computed opacity.
- **Tailwind's `transition-colors` includes `outline-color`**, so a focus ring
  sampled immediately after focus reads the pre-transition colour. Wait ~400ms
  before asserting.

## 11. Working style that fits this project

Screenshot your own output and criticise it before calling anything done. Every
real improvement here came from looking at a render at 600px, not from
reasoning about the code. State what was verified and what was not. If
something is a placeholder, say so rather than letting it look finished.
