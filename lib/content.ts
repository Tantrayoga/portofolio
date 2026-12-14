/**
 * Single source of truth.
 *
 * Person, links, skills, projects, the skill -> project edges, experience,
 * leadership and the About chapters all live here, so the skills graph, the
 * project cards, the case studies, the chat and the command palette can never
 * drift out of sync. Adding a project or a skill is a data edit, never a
 * component edit.
 *
 * Every export is checked against the Zod schemas in `lib/schema.ts` by
 * `lib/validate-content.ts` during the build. Types are imported type-only so
 * the validator never reaches the client bundle.
 *
 * Nothing here is invented. Anything not yet known is a `[PLACEHOLDER]`;
 * `npm run check:placeholders` lists the ones still to fill.
 */
import type {
  Category,
  CategoryId,
  Chapter,
  Experience,
  Leadership,
  Links,
  Person,
  Project,
  Skill,
  SkillUse,
} from "./schema";

export type { CategoryId, Chapter, Project, Skill } from "./schema";

/* --- Person -------------------------------------------------------------- */

export const person = {
  name: "Ariel Tantrayoga Pinaringan",
  firstName: "Ariel",
  shortName: "Tantra",
  identity:
    "Third-year CS + Data Science at the University of Toronto. Backend engineering and applied machine learning.",
  positioning:
    "Backend engineering, low-latency systems and applied machine learning.",
  places: ["Toronto, CA", "Temanggung, Central Java, ID"],
  education: {
    school: "University of Toronto",
    campus: "St. George",
    year: "Third year",
    program: "Double Specialist in Computer Science + Data Science",
    minor: "Minor in Economics",
  },
  availability: {
    status: "Seeking Summer 2027 (May–Aug) SWE / Backend / ML / Fintech internships. Open to 4-month or 12–16 week terms.",
    roles: [
      "Software engineering",
      "Backend and distributed systems",
      "Applied ML / AI",
      "Data science",
      "Quantitative fintech",
    ],
  },
} satisfies Person;

export const links: Links = {
  github: "https://github.com/Tantrayoga",
  linkedin: "https://linkedin.com/in/tantrayoga",
  email: "arieltantra1@gmail.com",
  // resume: "/resume.pdf" — add the PDF to public/ and every résumé button appears.
};

/* --- Skills -------------------------------------------------------------- */

export const categories = [
  { id: "lang", label: "Languages", color: "var(--cat-lang)" },
  { id: "backend", label: "Backend & Systems", color: "var(--cat-backend)" },
  { id: "data", label: "Data & ML", color: "var(--cat-data)" },
  { id: "db", label: "Databases & Tools", color: "var(--cat-db)" },
] satisfies Category[];

/** Trimmed to what can be defended in an interview. Do not pad this list. */
export const skills = [
  { id: "Python", category: "lang" },
  { id: "Java", category: "lang" },
  { id: "C/C++", category: "lang" },
  { id: "JavaScript", category: "lang" },
  { id: "SQL", category: "lang" },

  { id: "Django", category: "backend" },
  { id: "FastAPI", category: "backend" },
  { id: "Flask", category: "backend" },
  { id: "REST APIs", category: "backend" },
  { id: "Docker", category: "backend" },
  { id: "Docker Compose", category: "backend" },
  { id: "Linux", category: "backend" },
  { id: "Celery", category: "backend" },
  { id: "Redis", category: "backend" },

  { id: "Pandas", category: "data" },
  { id: "NumPy", category: "data" },
  { id: "Scikit-learn", category: "data" },
  { id: "PyTorch", category: "data" },
  { id: "Hugging Face", category: "data" },
  { id: "llama.cpp", category: "data" },
  { id: "Azure OpenAI", category: "data" },
  { id: "NetworkX", category: "data" },
  { id: "Plotly", category: "data" },
  { id: "Tableau", category: "data" },
  { id: "Streamlit", category: "data" },

  { id: "PostgreSQL", category: "db" },
  { id: "MySQL", category: "db" },
  { id: "Firebase", category: "db" },
  { id: "SQLite", category: "db" },
  { id: "React", category: "db" },
  { id: "GCP", category: "db" },
  { id: "Git/GitHub", category: "db" },
  { id: "LaTeX", category: "db" },
] satisfies Skill[];

/* --- Projects ------------------------------------------------------------ */

/** Ordered by technical depth and impact. The order here is the order shown. */
export const projects: Project[] = [
  {
    slug: "ask-toronto",
    title: "Ask Toronto",
    date: "Nov 2026 – Dec 2026",
    tagline:
      "Text-to-SQL over Toronto open data with a small local model that knows when to say \"I can't answer that.\"",
    description:
      "Natural-language questions become SQL over about 600K rows of 2025 Toronto open data, answered by a LoRA fine-tuned Qwen2.5-Coder-1.5B running locally through llama.cpp. The research question: does quantizing it to 8-bit or 4-bit hurt its calibration and its ability to abstain on questions it can't answer?",
    tier: "flagship",
    role: "Solo build",
    tech: ["Python", "PyTorch", "Hugging Face PEFT", "TRL", "llama.cpp", "SQLite", "sqlglot", "FastAPI"],
    skillsUsed: [
      { skill: "Python", context: "Data pipeline, question dataset, evaluation and statistics" },
      { skill: "PyTorch", context: "LoRA fine-tuning of Qwen2.5-Coder-1.5B" },
      { skill: "Hugging Face", context: "PEFT and TRL's SFTTrainer for LoRA fine-tuning" },
      { skill: "llama.cpp", context: "GGUF conversion, F16 / Q8_0 / Q4_K_M quantization and the inference runtime" },
      { skill: "SQL", context: "Gold queries for 3,279 questions, executed and stored" },
      { skill: "SQLite", context: "Read-only database built from four Toronto Open Data sources" },
      { skill: "FastAPI", context: "The local demo server" },
    ],
    links: [
      { label: "Code", href: "https://github.com/Tantrayoga/ask-toronto", kind: "code" },
      {
        label: "Model on Hugging Face",
        href: "https://huggingface.co/tantrayoga/ask-toronto-sql-gguf",
        kind: "model",
        note: "4-bit GGUF · runs locally",
      },
    ],
    metrics: [
      { label: "Execution accuracy", value: "23% → 59%" },
      { label: "Abstention AUROC", value: "0.61 → 0.91" },
      { label: "8-bit matches F16", value: "97–98%" },
      { label: "4-bit on M4 Pro", value: "97 tok/s" },
    ],
    interactives: ["architecture"],
    caseStudy: {
      problem: [
        "Text-to-SQL models answer every question, including the ones they can't. Ask about a ward that doesn't exist or a year the data doesn't cover and the model still writes valid SQL, then reports the result with confidence. Before fine-tuning, the model here wrote SQL for 134 of the 144 unanswerable test questions, with a mean confidence near 0.9 at 23% accuracy.",
        "Running a model locally means quantizing it, and quantization is usually judged on accuracy alone. The research question was whether llama.cpp quantization (F16, Q8_0, Q4_K_M) quietly damages a fine-tuned model's calibration and its ability to abstain, and whether recalibration repairs the damage.",
        "The data needed real repair first: about 600K rows from four Toronto Open Data sources (311 service requests, TTC subway delays, DineSafe and the city's wards). Subway stations came in 819 raw spellings for 70 stations, which a rule-based matcher maps for 96% of rows, and the sources share no key except geography, so restaurants and stations are joined to the 25 wards spatially.",
      ],
      decisions: [
        {
          title: "Splitting the questions",
          chosen: "Split by template, so paraphrases never cross splits",
          rejected: "A random split over all 3,279 questions",
          why: "The questions come from 90 templates, each with many hand-written phrasings. A random split would put paraphrases of a test question into training, and the score would measure memorisation. The 527-question test set uses templates never seen in training, and 27% of it is unanswerable.",
        },
        {
          title: "Comparing precisions",
          chosen: "Every precision run through the same llama.cpp runtime, prompts and greedy decoding",
          rejected: "Hugging Face fp16 as the reference for the quantized models",
          why: "Switching runtime changes outputs more than 8-bit quantization does: HF fp16 and the F16 GGUF agreed on 75% and 90% of sampled questions, while Q8_0 agrees with F16 on 97–98%. A cross-runtime comparison would have mixed runtime differences into the quantization effect.",
        },
        {
          title: "How many training runs",
          chosen: "Two LoRA seeds, each evaluated at all three precisions",
          rejected: "A single fine-tuned model",
          why: "At F16 the two seeds are 6.1 points apart in accuracy and give the same output on only 62% of test questions. 4-bit cost one seed nothing and the other 4.4 points, so a single seed would have given either answer.",
        },
        {
          title: "Serving speed on CPU",
          chosen: "Keep the KV cache for the shared schema prompt between questions",
          rejected: "Processing the full prompt again for every question",
          why: "Every question shares the same system prompt, which holds the schema, so only the new question needs processing. On CPU alone that takes the 4-bit model from about 3.5 s to about 1 s per question, with identical outputs. Evaluation never uses it: every eval prompt is processed from scratch, so batch boundaries can't nudge the numbers.",
        },
        {
          title: "Trusting the model's SQL",
          chosen: "Parse with sqlglot, allow a single SELECT, open SQLite read-only with an authorizer and a timeout",
          rejected: "Relying on the model to refuse unsafe requests",
          why: "Abstention is a model behaviour, and it fails sometimes. The safety layer doesn't depend on it: injection attempts are blocked even when the model fails to refuse.",
        },
      ],
      validation: [
        "LoRA fine-tuning raised execution accuracy from 23% to 53% and 59% (two seeds) and abstention AUROC from 0.61 to 0.91. Correct abstentions on the 144 unanswerable test questions went from 10 to 108 and 113.",
        "8-bit is effectively free: Q8_0 gives the same output as F16 on 97–98% of questions, and no metric moves by more than 0.004.",
        "4-bit depends on the training seed: no change for one seed (McNemar p = 0.86), a 4.4-point accuracy drop for the other (McNemar p = 3.4e-5).",
        "Abstention thresholds have to be re-tuned after quantizing. Carrying the F16 threshold over to 4-bit dropped one seed's abstention F1 from 0.772 to 0.721.",
        "Temperature scaling fit on validation brings ECE from about 0.4 to 0.17–0.19 for every variant, but it can't repair ranking metrics such as AURC, because it never changes the order of the confidences.",
        "Method: 2 seeds, 95% bootstrap CIs over items and over templates, McNemar and paired bootstrap tests. 61 tests, including injection attempts against the safety layer.",
        "At 4-bit it decodes 97 tokens/s in 1.5 GB of RAM on an Apple M4 Pro. Served on CPU only, schema caching brings an answer down from about 3.5 s to about 1 s.",
        "The seed-1 4-bit model is published on Hugging Face (940 MiB; 55% execution accuracy on the test set). A CPU-only Docker Space is packaged too, but isn't live, because Hugging Face now requires a PRO account to run Docker Spaces.",
      ],
      retrospective:
        "Hand-verify the full test set, write more varied phrasings than 90 templates can give, and train more seeds to estimate how often 4-bit actually hurts.",
    },
  },
  {
    slug: "chronosml",
    title: "ChronosML",
    date: "Sep 2026 – Dec 2026",
    tagline: "A low-latency limit order book and matching engine in C++20.",
    description:
      "A C++20 trading engine. Binary orders stream from an ingest thread through a lock-free ring buffer into a zero-allocation limit order book, and a branchless order-book-imbalance signal is recomputed on every book update. About 15.2M orders/s, with a p99 of 209 ns per order on an Apple M4 Pro.",
    tier: "flagship",
    role: "Solo build",
    tech: ["C++", "CMake", "ARM NEON", "Catch2", "Google Benchmark", "GitHub Actions", "Python"],
    skillsUsed: [
      { skill: "C/C++", context: "The whole engine: order book, memory pool, lock-free queue, wire parser and SIMD signal" },
      { skill: "Linux", context: "Benchmarking and thread pinning on a shared Linux server" },
      { skill: "Git/GitHub", context: "CI on Linux x86-64, Linux ARM64 and macOS, with sanitizer builds" },
      { skill: "Python", context: "Latency histogram and tail plots" },
    ],
    links: [{ label: "Code", href: "https://github.com/Tantrayoga/chronos-ml", kind: "code" }],
    metrics: [
      { label: "Orders/s (M4 Pro)", value: "15.2M" },
      { label: "p50 latency", value: "42 ns" },
      { label: "p99 latency", value: "209 ns" },
      { label: "Tests (ASan, TSan)", value: "39" },
    ],
    interactives: ["architecture"],
    caseStudy: {
      problem: [
        "Most of my work is in Python, where the garbage collector and the frameworks hide what the hardware is doing. I wanted to see what it takes to process orders at the nanosecond level, and a limit order book is where market microstructure meets those hardware limits.",
        "The hot path has to handle each order without allocating, locking or blocking: decode a 22-byte big-endian wire message, match it at price-time priority, and recompute a trading signal on every book update, while a second thread keeps feeding orders in.",
      ],
      decisions: [
        {
          title: "Price levels",
          chosen: "One fixed, sorted array of levels, with bids and asks on either side of a single boundary",
          rejected: "A tree of price levels",
          why: "Finding a level is a binary search, and sweeping the book is a linear walk the hardware prefetcher handles well. There is no tree to rebalance and no pointer chasing, and each level keeps a running resting quantity, so reading top-of-book depth never walks a queue.",
        },
        {
          title: "Memory",
          chosen: "A FixedObjectPool allocated once at startup, with intrusive queues of 32-bit indices",
          rejected: "malloc and free for every order",
          why: "Allocating and releasing an order is O(1) and never calls malloc after startup. Each Order is exactly 40 bytes, so none straddles a cache line, and queueing an order allocates nothing.",
        },
        {
          title: "Handing orders between threads",
          chosen: "A lock-free SPSC ring buffer with acquire/release ordering and cache-line padding",
          rejected: "Sequentially consistent atomics on every operation",
          why: "The head index, the tail index and the ring each sit on their own cache line, so the producer and consumer never invalidate each other's line. Each side publishes with release and reads the other side with acquire; ThreadSanitizer checks that pairing across a 1M-item two-thread stress test.",
        },
        {
          title: "The signal",
          chosen: "Order-book imbalance in ARM NEON, thresholded branchlessly into Up / Flat / Down",
          rejected: "Scalar loops and if/else thresholds",
          why: "One vector subtract and one vector add cover four price levels at once, checked against a scalar reference over 10,000 trials. The threshold compiles to compare-and-set instructions, so there is no branch to mispredict. The model itself is a hand-set linear model over imbalance and spread: it shows hot-path integration and is not trained.",
        },
      ],
      validation: [
        "About 15.2M orders/s on an Apple M4 Pro, 7.1M on an M1 and 6.6M on a shared AMD EPYC 74F3 server (1M-order replay, median of 5 runs).",
        "Per-order latency (decode, match and signal) on the M4 Pro: p50 42 ns, p99 209 ns, p99.9 375 ns.",
        "39 tests, including a 1M-item two-thread queue stress test. CI builds and tests on Linux x86-64, Linux ARM64 and macOS, and runs the suite plus a 1M-order replay under AddressSanitizer, UndefinedBehaviorSanitizer and ThreadSanitizer on both Linux architectures.",
        "Pinning threads on the shared server made the worst case worse: 133 µs and 186 µs pinned against 28 µs unpinned. taskset keeps the engine on a core but doesn't keep other work off it, so other users, interrupts and the scheduler tick still preempted it.",
      ],
      retrospective:
        "Train the signal weights on real market data instead of hand-setting them, replay real NASDAQ ITCH data, and benchmark on a dedicated Linux host with isolated cores (isolcpus, nohz_full) and a fixed CPU governor, which the shared UofT server did not allow.",
    },
  },
  {
    slug: "global-trade-network",
    title: "Global Trade Network Dashboard",
    date: "Mar 2025",
    tagline: "Global trade flows as a statistically filtered network graph.",
    description:
      "Modeled global trade flows for 100+ countries as a weighted network graph, applying Louvain community detection, a disparity filter, and centrality analysis to surface trade blocs and economic dependencies. The disparity filter is what makes it legible — raw trade data is a hairball, and filtering to statistically significant edges is what lets the blocs actually appear. Integrated World Bank GDP data and containerized it with Docker.",
    tier: "featured",
    role: "Team project — 3 contributors",
    tech: ["Python", "Dash", "NetworkX", "Plotly", "Docker"],
    skillsUsed: [
      { skill: "Python", context: "Data pipeline and graph analysis" },
      { skill: "NetworkX", context: "Weighted trade graph, Louvain communities and centrality" },
      { skill: "Plotly", context: "Network-over-map visualisation in the Dash app" },
      { skill: "Docker", context: "Containerised the dashboard for deployment" },
      { skill: "Docker Compose", context: "Running the stack locally" },
      { skill: "Linux", context: "Container base and deployment environment" },
    ],
    links: [
      {
        label: "Live demo",
        href: "https://wtrademap.onrender.com",
        kind: "demo",
        note: "Free tier — takes ~40s to wake",
      },
      { label: "Code", href: "https://github.com/farrellsid/macromap_alpha", kind: "code" },
    ],
    metrics: [
      { label: "Countries modeled", value: "100+" },
      { label: "Backbone", value: "Disparity filter" },
      { label: "Communities", value: "Louvain" },
    ],
    interactives: ["architecture"],
    caseStudy: {
      problem: [
        "Raw bilateral trade data is a hairball. Every country trades with almost every other country to some degree, so a naive graph of 100+ nodes is a solid block of edges that tells you nothing. The interesting structure — who actually depends on whom — is buried under noise.",
      ],
      decisions: [
        {
          title: "Which edges to keep",
          chosen: "A disparity filter on each country's own trade profile",
          rejected: "A global threshold on raw trade volume",
          why: "Thresholding on volume just keeps the big economies. The disparity filter asks whether each edge is statistically significant relative to that country's own trade profile: a small nation's dominant partner survives, and a large nation's rounding-error partner does not.",
        },
        {
          title: "When to detect communities",
          chosen: "Louvain community detection on the filtered backbone",
          rejected: "Community detection on the raw graph",
          why: "On the raw graph nearly every country is connected to every other, so the communities are noise. Only after filtering does Louvain produce blocs that correspond to something real.",
        },
      ],
      validation: [
        "Covers 100+ countries, with World Bank GDP data joined to each node.",
        "Deployed and publicly reachable. The free tier cold-starts in about 40 seconds.",
      ],
      retrospective:
        "It's deployed on a free tier that spins down, so the first visitor of the day waits about forty seconds. That's the wrong trade-off for something meant to be shown to people, and a small always-on instance would fix it.",
    },
  },
  {
    slug: "toronto-shelter-signal",
    title: "Toronto Shelter Signal",
    date: "SDSS Datathon 2026 · Mar 2026",
    tagline: "Shelter occupancy forecasting, scored on decision quality.",
    description:
      "Led data pipeline development in a team of four: shelter occupancy forecasting on Toronto's public dataset using HistGradientBoostingRegressor with walk-forward validation. The decision that mattered was refusing to evaluate on RMSE alone — we added a Top-K ranking system with regret scoring, because what an operator needs is the right shelters ranked in the right order, not a low average error. Built a Tableau dashboard and Streamlit map for stakeholders.",
    tier: "featured",
    role: "Team of 4 — I led the data pipeline",
    tech: ["Python", "Pandas", "NumPy", "Scikit-learn", "Plotly", "Tableau", "Streamlit"],
    skillsUsed: [
      { skill: "Python", context: "Data pipeline and modelling" },
      { skill: "Pandas", context: "Cleaning and feature pipeline for daily occupancy data" },
      { skill: "NumPy", context: "Numerical features and the regret metric" },
      { skill: "Scikit-learn", context: "HistGradientBoostingRegressor with walk-forward evaluation" },
      { skill: "Plotly", context: "Forecast and ranking charts" },
      { skill: "Tableau", context: "Stakeholder dashboard" },
      { skill: "Streamlit", context: "Interactive shelter map" },
    ],
    links: [
      {
        label: "Devpost",
        href: "https://devpost.com/software/toronto-shelter-signal",
        kind: "writeup",
      },
    ],
    metrics: [
      { label: "Team", value: "4" },
      { label: "Scored on", value: "Top-K regret" },
      { label: "Validation", value: "Walk-forward" },
    ],
    interactives: [],
    caseStudy: {
      problem: [
        "Toronto publishes daily shelter occupancy data, and the obvious task is forecasting how full each shelter will be. But a model that is accurate on average is not necessarily useful: what an operator needs is to know which shelters to worry about tonight, in the right order.",
      ],
      decisions: [
        {
          title: "What to score the model on",
          chosen: "Top-K ranking with regret scoring",
          rejected: "RMSE alone",
          why: "If the model ranks the shelters and you act on the top K, how much worse off are you than if you had ranked them perfectly? That reframes the problem as decision quality rather than curve fitting, and it changed which model we picked.",
        },
        {
          title: "How to split the data",
          chosen: "Walk-forward validation",
          rejected: "A random train/test split",
          why: "Occupancy is a time series, and shuffling it lets the model peek at the future, which quietly inflates every score.",
        },
      ],
      validation: [
        "Walk-forward validation on Toronto's public daily shelter occupancy dataset.",
        "Models were compared on Top-K regret, which changed which model was selected.",
      ],
    },
  },
  {
    slug: "torio",
    title: "Torio",
    date: "Dec 2025",
    tagline: "A Java travel planner on a fault-tolerant multi-API adapter.",
    description:
      "A travel planning app built by a team of four, entirely in Java as a project constraint. I owned the place-search and external API integration layer, wiring geocoding, location-search and weather APIs into personalized itinerary generation. Most of the work was in making three APIs with different failure modes behave like one dependable service. Contributed to the UI and JUnit coverage.",
    tier: "archive",
    role: "Team project — I owned place search and the external API layer",
    tech: ["Java", "Swing", "SQLite", "REST APIs", "JUnit"],
    skillsUsed: [
      { skill: "Java", context: "The whole application, including the Swing UI" },
      { skill: "REST APIs", context: "Adapter over geocoding, location-search and weather services" },
      { skill: "SQL", context: "SQLite persistence" },
    ],
    links: [{ label: "Code", href: "https://github.com/BlankJa/team-project", kind: "code" }],
    metrics: [
      { label: "Team", value: "4" },
      { label: "Upstream APIs", value: "3" },
      { label: "JUnit tests (team)", value: "164" },
    ],
    interactives: [],
    caseStudy: {
      problem: [
        "Everything in Java, including the UI, as a hard project requirement. No web stack, no convenient HTTP client ecosystem — Swing and whatever we built ourselves.",
        "The itinerary generator depends on three unrelated third-party services, and each fails differently: one rate-limits, one returns empty results for valid queries, one times out.",
      ],
      decisions: [
        {
          title: "How to consume the upstream APIs",
          chosen: "One internal service with a single failure model",
          rejected: "Calling each API directly from the itinerary generator",
          why: "Wrapping geocoding, location search and weather behind one interface with consistent caching, retries and fallbacks meant the itinerary generator never had to know which upstream was misbehaving.",
        },
      ],
      validation: [
        "164 JUnit tests across 17 test files (team total, team of four).",
      ],
    },
  },
  {
    slug: "aidlink",
    title: "AIDLINK",
    date: "NewHacks 2024 · Oct 2024",
    tagline: "A live map matching disaster survivors with aid providers.",
    description:
      "Geospatial disaster-response coordination platform built in 24 hours, connecting survivors with aid providers through real-time map-based interaction.",
    tier: "archive",
    role: "Hackathon team — I built the Flask backend and Firebase realtime state",
    tech: ["Python", "Flask", "Firebase", "OpenStreetMap"],
    skillsUsed: [
      { skill: "Python", context: "Application backend" },
      { skill: "Flask", context: "Web server and routes" },
      { skill: "Firebase", context: "Realtime state shared between survivors and providers" },
    ],
    links: [
      {
        label: "Devpost",
        href: "https://devpost.com/software/aidlink-znkmis",
        kind: "writeup",
      },
    ],
    metrics: [
      { label: "Build time", value: "24 h" },
      { label: "Event", value: "NewHacks 2024" },
    ],
    interactives: [],
    caseStudy: {
      problem: [
        "In the hours after a disaster the bottleneck is rarely willingness to help — it's matching. Survivors don't know who has supplies nearby, and aid providers don't know where need is concentrated. AIDLINK put both on one live map.",
      ],
      decisions: [
        {
          title: "Stack",
          chosen: "Flask, Firebase for realtime state, OpenStreetMap for the map layer",
          rejected: "Anything that needed more setup than a day allows",
          why: "They were chosen entirely because they were the fastest path to something demonstrable in 24 hours.",
        },
      ],
      validation: [
        "Built and demonstrated inside the 24-hour hackathon window.",
      ],
      retrospective:
        "It is a prototype and reads like one, which is the honest thing to say about a hackathon build.",
    },
  },
];

export const flagshipProjects: Project[] = projects.filter((p) => p.tier === "flagship");
export const featuredProjects: Project[] = projects.filter((p) => p.tier === "featured");
export const otherProjects: Project[] = projects.filter((p) => p.tier === "archive");

export function projectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/* --- Experience ---------------------------------------------------------- */

export const experience: Experience[] = [
  {
    id: "bri",
    org: "Bank Rakyat Indonesia",
    role: "Software Engineering Intern",
    period: "Jul 2025 – Aug 2025",
    location: "Regional Office Yogyakarta",
    summary:
      "Extended the regional office's existing self-hosted Django platform with new modules, and built a reconciliation and AI-assisted review pipeline and a network monitor alongside it.",
    stack: [
      "Python",
      "Django",
      "PostgreSQL",
      "Celery",
      "Redis",
      "Docker",
      "Pandas",
      "OpenPyXL",
      "PyMuPDF",
      "Scikit-learn",
      "Azure OpenAI",
      "AdminLTE / Bootstrap",
      "Telegram Bot API",
    ],
    skillsUsed: [
      { skill: "Python", context: "Reconciliation pipeline and the new platform modules" },
      { skill: "Django", context: "New modules in the regional office's existing self-hosted platform" },
      { skill: "SQL", context: "Computing every figure and flagging discrepancies before any AI review" },
      { skill: "PostgreSQL", context: "The platform's database" },
      { skill: "Celery", context: "Asynchronous heavy jobs and scheduled network-monitoring jobs" },
      { skill: "Redis", context: "Broker for the Celery workers" },
      { skill: "Docker", context: "Part of the platform's stack" },
      { skill: "Pandas", context: "Excel splitting, consolidation and spreadsheet validation" },
      { skill: "Scikit-learn", context: "Part of the platform's stack" },
      { skill: "Azure OpenAI", context: "GPT-4o returning schema-validated JSON summaries for staff to verify" },
    ],
    outcomes: [
      "Extended the regional office's self-hosted Django platform with new modules for Excel splitting and consolidation, spreadsheet validation, PDF processing and task management. Heavy jobs run asynchronously on Celery + Redis, so the site never blocks. The modules replaced manual filtering, merging and checking of branch reports.",
      "Built a reconciliation and AI-assisted review pipeline. Python and SQL compute every figure and flag discrepancies first; only minimized, non-customer data then goes to Azure OpenAI (GPT-4o), which returns schema-validated JSON summaries for staff to verify.",
      "Built TrafficDashboard, a network monitor for 3 ISPs (GMedia, IndiHome, Biznet) on MikroTik infrastructure, with scheduled Celery jobs, tiered data retention and Telegram alerts.",
    ],
  },
];

/* --- Leadership ---------------------------------------------------------- */

export const leadership = {
  org: "PERMIKATO",
  fullName: "Persatuan Mahasiswa Indonesia Kanada, Toronto Chapter",
  role: "President",
  term: "2026/2027",
  summary:
    "Leading the Indonesian student association that spans multiple Toronto university campuses.",
  outcomes: [],
  link: { href: "https://permikato.com/", label: "permikato.com" },
} satisfies Leadership;

/* --- Skill -> work edges -------------------------------------------------- */

export type SkillWork = {
  kind: "project" | "experience";
  id: string;
  title: string;
  /** Short label for graph nodes and matrix columns. */
  short: string;
  href: string;
  date: string;
  context: string;
};

const SHORT_TITLE: Record<string, string> = {
  "ask-toronto": "Ask Toronto",
  chronosml: "ChronosML",
  "global-trade-network": "Trade Network",
  "toronto-shelter-signal": "Shelter Signal",
  torio: "Torio",
  aidlink: "AIDLINK",
  bri: "BRI Internship",
};

/**
 * This site itself, as a piece of work: it is the only thing on the site that
 * uses React, so without it React would read as unbacked.
 */
export const portfolioWork = {
  id: "portfolio",
  title: "This portfolio",
  short: "This site",
  href: "https://github.com/Tantrayoga/portofolio",
  date: "Aug 2026 – Dec 2026",
  skillsUsed: [
    { skill: "React", context: "This site: React 19 on Next.js" },
    { skill: "JavaScript", context: "This site, written in TypeScript" },
    { skill: "Git/GitHub", context: "Source for this site, deployed to Vercel from GitHub" },
  ],
} satisfies Omit<SkillWork, "kind" | "context"> & { skillsUsed: SkillUse[] };

/** Every project and role, as the things a skill can have been used in. */
export const works: Omit<SkillWork, "context">[] = [
  ...projects.map((p) => ({
    kind: "project" as const,
    id: p.slug,
    title: p.title,
    short: SHORT_TITLE[p.slug] ?? p.title,
    href: `/projects/${p.slug}`,
    date: p.date,
  })),
  ...experience.map((e) => ({
    kind: "experience" as const,
    id: e.id,
    title: `${e.org} — ${e.role}`,
    short: SHORT_TITLE[e.id] ?? e.org,
    href: `/projects#${e.id}`,
    date: e.period,
  })),
  {
    kind: "project" as const,
    id: portfolioWork.id,
    title: portfolioWork.title,
    short: portfolioWork.short,
    href: portfolioWork.href,
    date: portfolioWork.date,
  },
];

function usesOf(workId: string) {
  const project = projects.find((p) => p.slug === workId);
  if (project) return project.skillsUsed;
  if (workId === portfolioWork.id) return portfolioWork.skillsUsed;
  return experience.find((e) => e.id === workId)?.skillsUsed ?? [];
}

/** Where a skill was applied, with the context it was applied in. */
export function worksUsingSkill(skillId: string): SkillWork[] {
  return works.flatMap((work) => {
    const use = usesOf(work.id).find((u) => u.skill === skillId);
    return use ? [{ ...work, context: use.context }] : [];
  });
}

/** The skills a project or role exercised, with context. */
export function skillsOfWork(workId: string) {
  return usesOf(workId);
}

/** Category of a tech tag, when the tag is one of the listed skills. */
export function categoryOfTech(tech: string): CategoryId | null {
  const normalised = tech === "C++" ? "C/C++" : tech;
  return skills.find((s) => s.id === normalised)?.category ?? null;
}

/* --- About: the chapters ------------------------------------------------- */

export const chapters: Chapter[] = [
  {
    id: "temanggung",
    label: "Where it starts",
    title: "Temanggung",
    paragraphs: [
      "I'm Ariel — I go by Tantra. I grew up in Temanggung, a small town in Central Java surrounded by tobacco fields and two volcanoes. It isn't the kind of place people leave for Toronto.",
      "There wasn't much of a tech scene. What there was instead was a lot of time, a secondhand computer, and the particular stubbornness of wanting to understand how something works before being told you're allowed to.",
    ],
  },
  {
    id: "boarding-school",
    label: "The first door",
    title: "SMA Pradita Dirgantara",
    paragraphs: [
      "The first real turn was getting into SMA Pradita Dirgantara, a boarding high school, on the Yayasan Ardhya Garini scholarship — full ride, out of around four thousand applicants that year.",
      "Leaving home at that age to live and study somewhere entirely new was its own kind of adjustment, well before Toronto was ever on the table. It's where I first learned that a scholarship isn't just funding — it's a door somebody decided to hold open for you.",
    ],
    stat: { value: "~4%", caption: "acceptance rate, of ~4,000 applicants" },
  },
  {
    id: "scholarship",
    label: "The second door",
    title: "Beasiswa Indonesia Maju",
    paragraphs: [
      "In my final year there I applied for Beasiswa Indonesia Maju — a separate, later competition, this time against students from across all of Indonesia, for a full ride to study abroad.",
      "I got it. It covers everything, and it comes with the understanding that you're meant to bring what you learn back. That framing has stuck with me more than the funding has.",
    ],
  },
  {
    id: "toronto",
    label: "Arriving",
    title: "Toronto",
    paragraphs: [
      "I came to the University of Toronto for a double specialist in Computer Science and Data Science, with a minor in Economics. I'm in my third year.",
      "The academic part was hard in the way I expected. The part I didn't plan for was doing all of it in a third language, in a city where I knew nobody, while the time difference meant home was asleep whenever I needed it. You learn to build a life rather than wait for one.",
    ],
  },
  {
    id: "projects",
    label: "Making things",
    title: "Building things end to end",
    paragraphs: [
      "Outside of classes I've spent a lot of weekends at hackathons and datathons — not because I'm any good at winning them, I mostly haven't, but because a 24-hour deadline is a good excuse to actually finish something. A trade network turned into a graph, shelter occupancy turned into a forecast, a road trip across Java turned into a travel planner that had to work by Sunday morning.",
      "The rest of what I build, I build for no real reason — a weekend where I got curious about something and wanted to see whether it would work. That's most of what's on this site. I care less about winning anything and more about carrying an idea all the way from a napkin sketch to something that actually runs.",
    ],
  },
  {
    id: "intern",
    label: "First job",
    title: "Bank Rakyat Indonesia",
    paragraphs: [
      "My first real exposure to production systems was interning on backend systems at Bank Rakyat Indonesia in Yogyakarta — the internship that taught me what production actually means, that the code is the easy half and the hard half is everything around it.",
    ],
  },
  {
    id: "permikato",
    label: "Now",
    title: "PERMIKATO",
    paragraphs: [
      "I'm President of PERMIKATO for 2026/2027, the Indonesian student association spanning Toronto's universities.",
      "Running something that spans several campuses instead of one means you can't lead it the way you'd lead a normal club — there's no single building, no one crowd to rally, and every event has to work for people who don't share a commute or a common room. The thing I care about is that it's genuinely for everyone, including students at the smaller campuses who tend to get left out when everything is organised around the main one. Being far from home is easier when someone has already made room for you.",
    ],
    link: { href: "https://permikato.com/", label: "permikato.com" },
  },
];

/* --- About, chapter 05: the terminal ------------------------------------- */

export type TerminalLine = { text: string; tone?: "muted" | "ok" | "info" };
export type TerminalSession = { id: string; command: string; lines: TerminalLine[] };

/**
 * Illustrative sessions for the stylised terminal. They name the real projects
 * and the real decisions, but the output is drawn, not captured — the terminal
 * says so in its caption.
 */
export const terminalSessions: TerminalSession[] = [
  {
    id: "log",
    command: "git log --oneline",
    lines: [
      { text: "shelter: score models on top-k regret, not rmse alone", tone: "info" },
      { text: "shelter: walk-forward split, no shuffling", tone: "info" },
      { text: "trade: disparity filter before louvain", tone: "info" },
      { text: "torio: one adapter over geocoding, search, weather", tone: "info" },
      { text: "aidlink: survivors and providers on one live map", tone: "info" },
    ],
  },
  {
    id: "build",
    command: "docker compose up --build",
    lines: [
      { text: "# friday 11pm, hour 19 of 24", tone: "muted" },
      { text: "building dashboard ..." },
      { text: "installing networkx, plotly, dash ..." },
      { text: "✓ image built", tone: "ok" },
      { text: "✓ container started", tone: "ok" },
      { text: "listening on :8050", tone: "muted" },
    ],
  },
  {
    id: "test",
    command: "pytest -q",
    lines: [
      { text: "test_walk_forward_never_sees_future ......... ok", tone: "ok" },
      { text: "test_topk_regret_is_zero_for_perfect_rank .... ok", tone: "ok" },
      { text: "test_disparity_filter_keeps_dominant_edge .... ok", tone: "ok" },
      { text: "all green — ship it", tone: "muted" },
    ],
  },
];
