# Portfolio brief — for brainstorming with Claude

> **How to use this:** paste everything below into a new Claude chat, then add
> your question at the end. The brief gives Claude the whole picture: who I am,
> what the site does today, every project, and the rules the site must keep.

---

## The ask

I'm a student. My portfolio website is already built and working. I want to
brainstorm **what to change next** and **how to do it**. I especially want
ideas for **combining all my projects into one coherent story**, so the site
reads as one engineer with a clear direction rather than a list of unrelated
builds.

Please help me with:

1. **Narrative.** What single thread or positioning ties my projects, my
   internship and my background together? Give me 2–3 options and the
   trade-offs of each, for recruiters in SWE, backend, ML and quant fintech.
2. **Combining projects.** Should some projects be merged, reframed or
   connected under a shared theme? For example, "measuring what actually
   matters, down to the hardware". Only suggest what is honest given what each
   project actually is.
3. **Site changes.** What would you change in the structure, home page,
   project pages or interactions to support that narrative? Be concrete: which
   page, what content, what interaction.
4. **Execution plan.** Put the changes in order, smallest effort and highest
   impact first. Tell me what I need to gather myself, such as metrics,
   screenshots and repo links.
5. **What to cut.** Tell me where the site is overbuilt or where something
   weakens the story.

**Rules for your suggestions:**

- **Never invent metrics, results or experiences.** If a suggestion needs a
  number I haven't given, write it as a `[PLACEHOLDER]` and tell me to measure it.
- **No GPA anywhere on the site.** This is a hard rule.
- Keep my bank internship within public bounds. No internal details.

---

## 1. Who I am

- **Name:** Ariel Tantrayoga Pinaringan. I go by **Tantra**.
- **Education:**
  - Third-year undergraduate at the **University of Toronto (St. George)**.
  - Double Specialist in Computer Science + Data Science, Minor in Economics.
- **Location:** I split my time between Toronto, Canada and Temanggung, Central
  Java, Indonesia.
- **Focus:** backend engineering, low-latency systems and applied machine learning.
- **Seeking:** Summer 2027 (May–Aug) internships in SWE, backend, ML/AI, data
  science or quantitative fintech. Open to 4-month or 12–16 week terms.
- **Audience for the site:** recruiters and hiring managers in those fields.

### Background story

This was the 7-chapter About page. That page is currently hidden from the site, but the story still matters:

1. **Temanggung.** I grew up in a small town in Central Java between tobacco
   fields and two volcanoes. There was no tech scene, just a secondhand
   computer and stubborn curiosity.
2. **SMA Pradita Dirgantara.** I went to this boarding high school on a
   full-ride scholarship from the Yayasan Ardhya Garini foundation. About 4,000
   students applied and roughly 4% were accepted. That taught me that "a
   scholarship is a door somebody held open".
3. **Beasiswa Indonesia Maju.** This is a national, full-ride scholarship to
   study abroad. It comes with the expectation that I bring what I learn back to
   Indonesia.
4. **Toronto.** I'm studying at U of T in my third language, in a city where I
   knew nobody, with home 11–12 time zones away.
5. **Building things end to end.**
   - I go to hackathons and datathons because a hard deadline makes me finish
     things. Mostly I haven't won.
   - The rest I build out of curiosity.
   - I care about carrying an idea all the way through.
6. **Bank Rakyat Indonesia.** This was my first real production experience. It
   taught me that code is the easy half.
7. **PERMIKATO.** I'm President for 2026/2027 of the Indonesian student
   association that spans several Toronto campuses.

---

## 2. Experience and leadership

### Bank Rakyat Indonesia: Software Engineering Intern

- **Where and when:** Regional Office Yogyakarta, Jul 2025 – Aug 2025.
- **Wording rule:** I *extended* an existing self-hosted Django platform. I did
  not build the platform from scratch.
- **What I did:**
  - Added modules for Excel splitting and consolidation, spreadsheet
    validation, PDF processing and task management. Heavy jobs run
    asynchronously on Celery + Redis so the site never blocks. These replaced
    manual filtering, merging and checking of branch reports.
  - Built a reconciliation and AI-assisted review pipeline. Python and SQL
    compute every figure and flag discrepancies first. Only minimized,
    non-customer data then goes to Azure OpenAI (GPT-4o), which returns
    schema-validated JSON summaries for staff to verify.
  - Built TrafficDashboard, a network monitor for 3 ISPs (GMedia, IndiHome,
    Biznet) on MikroTik infrastructure, with scheduled Celery jobs, tiered data
    retention and Telegram alerts.
- **Stack:** Python, Django, PostgreSQL, Celery, Redis, Docker, Pandas,
  OpenPyXL, PyMuPDF, scikit-learn, Azure OpenAI, AdminLTE/Bootstrap, Telegram
  Bot API.

### PERMIKATO: President, 2026/2027

- **Full name:** Persatuan Mahasiswa Indonesia Kanada, Toronto Chapter, the
  Indonesian student association across multiple Toronto universities.
- **Website:** permikato.com
- On the site, this sits **below** the technical work on purpose, with no
  outcome numbers.

---

## 3. All projects, in current site order

### 1. Ask Toronto (flagship): Nov 2026 – Dec 2026, solo

**Text-to-SQL over Toronto open data with a small local model that knows when
to say "I can't answer that."**

- **Research question:** does llama.cpp quantization (F16, Q8_0, Q4_K_M) hurt
  a fine-tuned model's calibration and its ability to abstain?
- **Stack:** Python, PyTorch, Hugging Face PEFT + TRL (LoRA), llama.cpp GGUF,
  SQLite, sqlglot, FastAPI.
- **Data:** about 600K rows from 4 Toronto Open Data sources (311 requests,
  TTC subway delays, DineSafe, wards). 819 raw station spellings matched to 70
  stations (96% of rows). Spatial joins to 25 wards.
- **Dataset:** 3,279 questions from 90 templates, split by template so
  paraphrases never leak. 27% of the 527-question test set is unanswerable.
- **Results:**
  - LoRA fine-tuning of Qwen2.5-Coder-1.5B raised execution accuracy from 23%
    to 59% (53% for the other seed) and abstention AUROC from 0.61 to 0.91.
  - 8-bit is free: 97–98% of outputs are identical to F16, and no metric moves
    more than 0.004.
  - 4-bit depends on the training seed: no change for one seed, a 4.4-point
    accuracy drop for the other (McNemar p = 3.4e-5).
  - Abstention thresholds must be re-tuned after quantizing (F1 fell from 0.772
    to 0.721 with the carried-over F16 threshold).
  - 97 tokens/s and 1.5 GB RAM at 4-bit on an M4 Pro.
- **Method:** 2 seeds, 95% bootstrap CIs over items and templates, McNemar and
  paired bootstrap tests, temperature scaling fit on val.
- **Safety:** model SQL is parsed with sqlglot, single SELECT only; SQLite is
  read-only with an authorizer; queries time out. Injection is blocked even
  when the model fails to refuse. 61 tests.
- **Serving:** reusing the schema's KV cache between questions takes a CPU-only
  answer from about 3.5 s to about 1 s, with identical outputs.
- **Links:** GitHub, plus the 4-bit model on Hugging Face
  (tantrayoga/ask-toronto-sql-gguf). No live demo: a Docker Space is packaged
  but not live, because Hugging Face requires PRO for Docker Spaces.

### 2. ChronosML (flagship): Sep 2026 – Dec 2026, solo

**A low-latency limit order book and matching engine in C++20.**

- **Pipeline:** ingest thread → lock-free SPSC ring buffer (65,536 slots) →
  zero-allocation order book (4,096 price levels, 1M-order fixed pool) → ARM
  NEON order-book imbalance → branchless Up/Flat/Down signal.
- **Key techniques:**
  - Price-time priority matching over one fixed, sorted array of levels.
  - A FixedObjectPool with intrusive queues; each Order is 40 bytes.
  - SPSC queue with acquire/release ordering and cache-line padding.
  - 22-byte big-endian wire messages.
  - NEON imbalance checked against a scalar reference; branchless inference.
- **Results:** 15.2M orders/s on an Apple M4 Pro, 7.1M on M1, 6.6M on a
  shared AMD EPYC server. Per-order latency on M4 Pro: p50 42 ns, p99 209 ns,
  p99.9 375 ns.
- **Testing:** 39 tests; ASan/UBSan/TSan in CI on x86-64 and ARM64.
- **Finding:** thread pinning on a shared server made the worst case worse (133
  and 186 µs pinned vs 28 µs unpinned).
- **Honest limit:** the signal is a hand-set linear model, not trained.

### 3. Global Trade Network Dashboard (featured): Mar 2025, team project (3 contributors)

**Global trade flows as a statistically filtered network graph.**

- **Stack:** Python, Dash, NetworkX, Plotly, Docker.
- **What it does:**
  - Models 100+ countries as a weighted network graph.
  - A disparity filter extracts the statistically significant backbone of the
    graph, instead of applying a raw volume threshold.
  - Louvain community detection runs on that backbone to find trade blocs.
  - Centrality analysis shows which countries others depend on.
  - World Bank GDP data is joined to each country.
- **Live demo:** wtrademap.onrender.com. It runs on the free tier, so the first
  visit takes about 40 seconds to load.
- **Code:** github.com/farrellsid/macromap_alpha
- **Retrospective:** a free tier that cold-starts is the wrong choice for
  something meant to be shown to people.

### 4. Toronto Shelter Signal (featured): SDSS Datathon 2026, Mar 2026

**Shelter occupancy forecasting, scored on decision quality.**

- **Team:** four people. I led the data pipeline.
- **Stack:** Python, Pandas, NumPy, scikit-learn
  (HistGradientBoostingRegressor), Plotly, Tableau, Streamlit.
- **Key decision:** score models on **Top-K ranking regret**, not RMSE alone.
  Regret measures how much worse off an operator is acting on the model's top-K
  shelters than on a perfect ranking. This changed which model we selected.
- **Validation:** walk-forward.
- **Write-up:** Devpost.

### 5. Torio (archive): Dec 2025

**A Java travel planner on a fault-tolerant multi-API adapter.**

- **Team project** (four people). I owned place search and the external API
  layer.
- **Tests:** 164 JUnit tests across 17 test files (team total).
- **Stack:** Java only, which was a project requirement: Swing, SQLite, REST
  APIs, JUnit.
- **Key decision:** wrap three unreliable upstream services (geocoding, location
  search and weather) behind one internal service with a single failure model.
  That service handles caching, retries and fallbacks.
- **Code:** github.com/BlankJa/team-project

### 6. AIDLINK (archive): NewHacks 2024, Oct 2024

**A live map matching disaster survivors with aid providers.**

- Built in 24 hours with Python, Flask, Firebase (for realtime state) and
  OpenStreetMap. I built the Flask backend and the Firebase realtime state.
- I'm honest that it's a prototype.
- **Write-up:** Devpost.

### Skills

The skills list is deliberately trimmed to what I can defend in an interview.

| Category | Skills |
|---|---|
| Languages | Python, Java, C/C++, JavaScript, SQL |
| Backend & systems | Django, FastAPI, Flask, REST APIs, Docker, Docker Compose, Linux, Celery, Redis |
| Data & ML | Pandas, NumPy, scikit-learn, PyTorch, Hugging Face, llama.cpp, Azure OpenAI, NetworkX, Plotly, Tableau, Streamlit |
| Databases & tools | PostgreSQL, MySQL, SQLite, Firebase, GCP, Git/GitHub, LaTeX |

### Threads I've noticed across the projects

These are starting points only, so challenge them.

- **Measuring what actually matters:**
  - Abstention and calibration rather than accuracy alone (Ask Toronto).
  - Tail latency rather than averages (ChronosML).
  - Top-K regret rather than RMSE (Shelter Signal).
- **Honest evaluation:** two seeds and significance tests, template-level
  splits, walk-forward validation, and reporting when a result got worse.
- **Engineering that doesn't trust its inputs:**
  - Ask Toronto's SQL safety layer.
  - Torio's fault-tolerant API adapter.
  - BRI's rule that code computes the figures before any AI sees them.
- **Building for people:** Ask Toronto, AIDLINK and Shelter Signal all work on
  city or community data. Add to that the scholarship's expectation that I
  bring my learning home, and PERMIKATO.

---

## 4. The website as it is today

### Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, framer-motion,
GSAP ScrollTrigger, Lenis, d3, three.js, Zod and Playwright.

### Pages

| Route | What's there |
|---|---|
| `/` | One screen with no scrolling on desktop: hero text, an animated avatar of me, and a scripted chat box |
| `/skills` | An interactive force-directed graph linking skills to the projects that used them, with a table view as an alternative |
| `/projects` | Flagship, then featured, then archive, then experience, then leadership |
| `/projects/[slug]` | Six case studies, one per project |
| `/about` | Currently hidden. The 7-chapter story exists but isn't linked |
| 404 | A "lost" avatar searching for the page |

**Case-study template:** headline metrics, then the problem, then an
interactive piece, then key decisions (chosen vs. rejected), then validation,
then what I'd do differently, then links. Any section with nothing honest to say
is omitted.

### Signature pieces

- **Avatar:** hand-drawn, built from 13 layers. It follows the cursor with
  springs, blinks, smiles when you chat, watches the text box while you type and
  looks puzzled on the 404 page.
- **Scripted chat:** answers questions about me from the site's content. It is
  not an LLM and says so.
- **WebGL backdrop:** a wireframe ridge-line terrain that reacts to scrolling and
  the cursor.
- **Architecture stepper:** step through each project's pipeline, one stage
  at a time, with what was chosen over what.
- **⌘K command palette:** jump to any page or project, and toggle the theme and
  motion settings.

### Design

- **Direction:** "precision editorial engineering tool". That means Swiss grid
  discipline, thin hairline rules and one blue accent.
- **Themes:** light and dark.
- **Fonts:** Fraunces for display, Archivo for body text, JetBrains Mono for
  numbers.
- **Details:** subtle film grain and crosshair-cornered frames around technical
  modules.

### Deliberate guardrails

Keep these unless there's a strong reason:

- No custom cursor, no preloader, and no typewriter hero.
- No scroll-jacking.
- No skill-percentage bars, logo walls or bento grids.
- Accessibility to WCAG 2.2 AA.
- Works with JavaScript off and is fully keyboard-accessible.
- No layout shift (CLS ≤ 0.05).
- Heavy libraries load only when needed.

### What's unfinished

- Screenshots are missing for Shelter Signal, Torio and AIDLINK (their cards
  are text-only).
- No résumé PDF is linked yet.
- The site isn't deployed yet (target: Vercel).

---

## My question

[Write your specific question here. For example: "Give me 3 ways to reframe
the site around one story, then a step-by-step plan for the best one."]
