/**
 * Single source of truth.
 *
 * Skills, projects and the edges between them all live here, so the Skills
 * graph, the skill->project filtering and the project cards can never drift
 * out of sync. Adding the stock analysis app is a data edit, nothing more.
 */

export const person = {
  name: "Ariel Tantrayoga Pinaringan",
  firstName: "Ariel",
  shortName: "Tantra",
  identity:
    "Third-year CS + Data Science at the University of Toronto. Backend engineering and applied machine learning.",
  places: ["Toronto, CA", "Temanggung, ID"],
} as const;

export const links = {
  github: "https://github.com/Tantrayoga",
  linkedin: "https://linkedin.com/in/tantrayoga",
  email: "arieltantra1@gmail.com",
} as const;

/* --- Skills -------------------------------------------------------------- */

export const categories = [
  { id: "lang", label: "Languages", color: "var(--cat-lang)" },
  { id: "backend", label: "Backend & systems", color: "var(--cat-backend)" },
  { id: "data", label: "Data & ML", color: "var(--cat-data)" },
  { id: "db", label: "Databases & tools", color: "var(--cat-db)" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export type Skill = { id: string; category: CategoryId };

export const skills: Skill[] = [
  { id: "Python", category: "lang" },
  { id: "Java", category: "lang" },
  { id: "C/C++", category: "lang" },
  { id: "JavaScript", category: "lang" },
  { id: "SQL", category: "lang" },

  { id: "Django", category: "backend" },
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
  { id: "NetworkX", category: "data" },
  { id: "Plotly", category: "data" },
  { id: "Tableau", category: "data" },
  { id: "Streamlit", category: "data" },

  { id: "PostgreSQL", category: "db" },
  { id: "MySQL", category: "db" },
  { id: "Firebase", category: "db" },
  { id: "GCP", category: "db" },
  { id: "Git/GitHub", category: "db" },
  { id: "LaTeX", category: "db" },
];

/* --- Projects ------------------------------------------------------------ */

export type Media =
  | { kind: "image"; src: string; alt: string }
  | { kind: "video"; src: string; poster?: string }
  | null;

export type Project = {
  slug: string;
  title: string;
  date: string;
  /** 2-3 sentences: what was built, and the interesting technical decision. */
  description: string;
  /** Displayed tech tags. */
  tech: string[];
  /**
   * Skills actually exercised, used for the graph edges. Deliberately separate
   * from `tech` — the tags describe the pitch, these describe the work.
   */
  skillsUsed: string[];
  links: { label: string; href: string; note?: string }[];
  media: Media;
  featured: boolean;
  /** Detail-page sections. Kept out of the card, which stays a summary. */
  detail?: { heading: string; body: string }[];
  /** Team size / role, shown as detail metadata. */
  role?: string;
};

// The stock analysis app (FastAPI, React, PostgreSQL, Celery/Redis, ML regime
// classification) becomes the lead featured entry once it ships.
export const projects: Project[] = [
  {
    slug: "global-trade-network",
    title: "Global Trade Network Dashboard",
    date: "Mar 2025",
    description:
      "Modeled global trade flows for 100+ countries as a weighted network graph, applying Louvain community detection, a disparity filter, and centrality analysis to surface trade blocs and economic dependencies. The disparity filter is what makes it legible — raw trade data is a hairball, and filtering to statistically significant edges is what lets the blocs actually appear. Integrated World Bank GDP data and containerized it with Docker.",
    tech: ["Python", "Dash", "NetworkX", "Plotly", "Docker"],
    skillsUsed: [
      "Python",
      "NetworkX",
      "Plotly",
      "Docker",
      "Docker Compose",
      "Linux",
    ],
    links: [
      {
        label: "Live demo",
        href: "https://wtrademap.onrender.com",
        note: "Free tier — takes ~40s to wake",
      },
      { label: "Code", href: "https://github.com/farrellsid/macromap_alpha" },
    ],
    media: {
      kind: "image",
      src: "/media/global-trade-network.png",
      alt: "The dashboard showing global trade flows as a network overlaid on a world map, filtered to significant edges.",
    },
    featured: true,
    role: "Solo build",
    detail: [
      {
        heading: "The problem",
        body: "Raw bilateral trade data is a hairball. Every country trades with almost every other country to some degree, so a naive graph of 100+ nodes is a solid block of edges that tells you nothing. The interesting structure — who actually depends on whom — is buried under noise.",
      },
      {
        heading: "The decision that mattered",
        body: "Applying a disparity filter before anything else. Rather than thresholding on raw trade volume, which just keeps the big economies, the filter asks whether each edge is statistically significant relative to that country's own trade profile. A small nation's dominant partner survives; a large nation's rounding-error partner does not. Only after that does Louvain community detection produce blocs that correspond to something real.",
      },
      {
        heading: "What I'd change",
        body: "It's deployed on a free tier that spins down, so the first visitor of the day waits about forty seconds. That's the wrong trade-off for something meant to be shown to people, and a small always-on instance would fix it.",
      },
    ],
  },
  {
    slug: "toronto-shelter-signal",
    title: "Toronto Shelter Signal",
    date: "SDSS Datathon 2026 · Mar 2026",
    description:
      "Led data pipeline development in a team of four: shelter occupancy forecasting on Toronto's public dataset using HistGradientBoostingRegressor with walk-forward validation. The decision that mattered was refusing to evaluate on RMSE alone — we added a Top-K ranking system with regret scoring, because what an operator needs is the right shelters ranked in the right order, not a low average error. Built a Tableau dashboard and Streamlit map for stakeholders.",
    tech: ["Pandas", "Scikit-learn", "Plotly", "Tableau", "Streamlit"],
    skillsUsed: [
      "Python",
      "Pandas",
      "NumPy",
      "Scikit-learn",
      "Plotly",
      "Tableau",
      "Streamlit",
    ],
    links: [
      {
        label: "Devpost",
        href: "https://devpost.com/software/toronto-shelter-signal",
      },
    ],
    media: null,
    featured: true,
    role: "Team of 4 — I led the data pipeline",
    detail: [
      {
        heading: "The problem",
        body: "Toronto publishes daily shelter occupancy data, and the obvious task is forecasting how full each shelter will be. But a model that is accurate on average is not necessarily useful: what an operator needs is to know which shelters to worry about tonight, in the right order.",
      },
      {
        heading: "The decision that mattered",
        body: "Refusing to evaluate on RMSE alone. We added a Top-K ranking metric with regret scoring — if the model ranks the shelters and you act on the top K, how much worse off are you than if you had ranked them perfectly? That reframes the problem as decision quality rather than curve fitting, and it changed which model we picked.",
      },
      {
        heading: "How it was validated",
        body: "Walk-forward validation rather than a random split. Occupancy is a time series, and shuffling it lets the model peek at the future, which quietly inflates every score.",
      },
    ],
  },
  {
    slug: "torio",
    title: "Torio",
    date: "Dec 2025",
    description:
      "A travel planning app built by a team of four, entirely in Java as a project constraint. I owned the place-search and external API integration layer, wiring geocoding, location-search and weather APIs into personalized itinerary generation. Most of the work was in making three APIs with different failure modes behave like one dependable service. Contributed to the UI and JUnit coverage.",
    tech: ["Java", "Swing", "SQLite", "REST APIs", "JUnit"],
    skillsUsed: ["Java", "REST APIs", "SQL"],
    links: [{ label: "Code", href: "https://github.com/BlankJa/team-project" }],
    media: null,
    featured: true,
    role: "Team of 4 — I owned place search and the API layer",
    detail: [
      {
        heading: "The constraint",
        body: "Everything in Java, including the UI, as a hard project requirement. No web stack, no convenient HTTP client ecosystem — Swing and whatever we built ourselves.",
      },
      {
        heading: "The decision that mattered",
        body: "Treating three unrelated third-party APIs — geocoding, location search and weather — as one internal service with a single failure model. Each fails differently: one rate-limits, one returns empty results for valid queries, one times out. Wrapping them behind one interface with consistent caching, retries and fallbacks meant the itinerary generator never had to know which upstream was misbehaving.",
      },
    ],
  },
  {
    slug: "aidlink",
    title: "AIDLINK",
    date: "NewHacks 2024 · Oct 2024",
    description:
      "Geospatial disaster-response coordination platform built in 24 hours, connecting survivors with aid providers through real-time map-based interaction.",
    tech: ["Python", "Flask", "Firebase", "OpenStreetMap"],
    skillsUsed: ["Python", "Flask", "Firebase"],
    links: [
      { label: "Devpost", href: "https://devpost.com/software/aidlink-znkmis" },
    ],
    media: null,
    featured: false,
    role: "Hackathon team — 24 hours",
    detail: [
      {
        heading: "The idea",
        body: "In the hours after a disaster the bottleneck is rarely willingness to help — it's matching. Survivors don't know who has supplies nearby, and aid providers don't know where need is concentrated. AIDLINK put both on one live map.",
      },
      {
        heading: "Built in a day",
        body: "Flask, Firebase for realtime state and OpenStreetMap for the map layer, chosen entirely because they were the fastest path to something demonstrable in 24 hours. It is a prototype and reads like one, which is the honest thing to say about a hackathon build.",
      },
    ],
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const otherProjects = projects.filter((p) => !p.featured);

export function projectBySlug(slug: string) {
  return projects.find((p) => p.slug === slug);
}

/** Projects that exercised a given skill — drives the graph's click behaviour. */
export function projectsUsingSkill(skillId: string) {
  return projects.filter((p) => p.skillsUsed.includes(skillId));
}

/* --- About: the chapters ------------------------------------------------- */

export type Chapter = {
  id: string;
  label: string;
  title: string;
  paragraphs: string[];
  stat?: { value: string; caption: string };
};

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
    id: "scholarship",
    label: "The door",
    title: "Beasiswa Indonesia Maju",
    paragraphs: [
      "In my final year of high school I applied for Beasiswa Indonesia Maju — a full-ride scholarship from Indonesia's Ministry of Education for students going to university abroad. Roughly four thousand people applied.",
      "I got it. It covers everything, and it comes with the understanding that you're meant to bring what you learn back. That framing has stuck with me more than the funding has.",
    ],
    stat: { value: "~4,000", caption: "applicants for the cohort" },
  },
  {
    id: "toronto",
    label: "Arriving",
    title: "Toronto",
    paragraphs: [
      "I came to the University of Toronto for a double specialist in Computer Science and Data Science, with a minor in Economics. I'm in my third year, carrying a 3.84 CGPA and on the Dean's List.",
      "The academic part was hard in the way I expected. The part I didn't plan for was doing all of it in a third language, in a city where I knew nobody, while the time difference meant home was asleep whenever I needed it. You learn to build a life rather than wait for one.",
    ],
    stat: { value: "3.84", caption: "CGPA · Dean's List" },
  },
  {
    id: "teaching",
    label: "Passing it on",
    title: "Teaching",
    paragraphs: [
      "I've spent a lot of time teaching, and it's the work I'd defend hardest. I coached students for OSN, Indonesia's national Informatics Olympiad, and tutored around twenty junior high students in math and intro programming on lesson plans I wrote myself.",
      "I've run computational-thinking seminars for roughly four hundred elementary and junior high students, and co-founded TechXellence to deliver digital literacy workshops across Java.",
      "Teaching is the fastest way to find out whether you actually understand something. If a thirteen-year-old can't follow your explanation, the problem is usually the explanation.",
    ],
    stat: { value: "~400", caption: "students taught in seminars" },
  },
  {
    id: "building",
    label: "Shipping",
    title: "Building things end to end",
    paragraphs: [
      "I interned on backend systems at Bank Rakyat Indonesia in Yogyakarta, which is where I learned what production actually means — that code is the easy half, and the hard half is everything around it.",
      "Since then it's been datathons and hackathons: trade networks as graphs, shelter occupancy forecasting, a travel planner constrained to Java. I'm drawn to the seam where software engineering meets applied machine learning, and to finishing things rather than prototyping them.",
    ],
  },
  {
    id: "permikato",
    label: "Now",
    title: "PERMIKATO",
    paragraphs: [
      "I'm President of PERMIKATO for 2026/2027, the Indonesian student association spanning Toronto's universities.",
      "The thing I care about is that it's genuinely for everyone — including students at the smaller campuses who tend to get left out when everything is organised around the main one. Being far from home is easier when someone has already made room for you.",
    ],
  },
];
