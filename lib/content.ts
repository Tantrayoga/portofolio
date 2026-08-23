/**
 * Single source of truth for site content.
 *
 * The About / Skills / Projects pages read from here, so adding the stock
 * analysis app (or a new skill group) is a data edit, not a component edit.
 */

export const person = {
  name: "Ariel Tantrayoga Pinaringan",
  shortName: "Tantra",
  identity: "Third-year CS + Data Science at U of T. Backend and applied ML.",
  places: ["Toronto, CA", "Temanggung, ID"],
} as const;

export const links = {
  github: "https://github.com/Tantrayoga",
  linkedin: "https://linkedin.com/in/tantrayoga",
  email: "arieltantra1@gmail.com",
} as const;

/** Verified live on 2026-08-23 — every URL below returned 200. */
export type ProjectLink = { label: string; href: string };

export type Project = {
  slug: string;
  title: string;
  date: string;
  /** Homepage strip line — one sentence. */
  blurb: string;
  /** Full description for the Projects page. */
  description: string;
  tech: string[];
  links: ProjectLink[];
  featured: boolean;
};

// The stock analysis app (FastAPI, React, PostgreSQL, Celery/Redis, ML regime
// classification) leads this list once it ships.
export const projects: Project[] = [
  {
    slug: "global-trade-network",
    title: "Global Trade Network Dashboard",
    date: "Mar 2025",
    blurb:
      "Trade flows for 100+ countries as a weighted graph — community detection, disparity filtering, centrality.",
    description:
      "Modeled global trade flows for 100+ countries as a weighted network graph, applying Louvain community detection, a disparity filter, and centrality analysis to surface trade blocs and economic dependencies. Integrated World Bank GDP data, containerized with Docker, deployed publicly.",
    tech: ["Python", "Dash", "NetworkX", "Plotly", "Docker"],
    links: [
      { label: "Live", href: "https://wtrademap.onrender.com" },
      { label: "GitHub", href: "https://github.com/farrellsid/macromap_alpha" },
    ],
    featured: true,
  },
  {
    slug: "toronto-shelter-signal",
    title: "Toronto Shelter Signal",
    date: "SDSS Datathon 2026 · Mar 2026",
    blurb:
      "Shelter occupancy forecasting with walk-forward validation, ranked by regret rather than raw error.",
    description:
      "Led data pipeline development in a team of four: shelter occupancy forecasting on Toronto's public dataset using HistGradientBoostingRegressor with walk-forward validation. Designed evaluation beyond standard metrics with a Top-K ranking system and regret scoring for real-world load-balancing utility. Built a Tableau dashboard and Streamlit map for stakeholders.",
    tech: ["Pandas", "Scikit-learn", "Plotly", "Tableau", "Streamlit"],
    links: [
      {
        label: "Devpost",
        href: "https://devpost.com/software/toronto-shelter-signal",
      },
    ],
    featured: true,
  },
  {
    slug: "torio",
    title: "Torio",
    date: "Dec 2025",
    blurb:
      "Travel planner built entirely in Java. I owned place search and the external API layer.",
    description:
      "Team of four, built entirely in Java as a project constraint. Owned the place-search and external API integration layer, connecting geocoding, location-search, and weather APIs to power personalized itinerary generation. Contributed to UI and JUnit test coverage.",
    tech: ["Java", "Swing", "SQLite", "REST APIs", "JUnit"],
    links: [
      { label: "GitHub", href: "https://github.com/BlankJa/team-project" },
    ],
    featured: true,
  },
  {
    slug: "aidlink",
    title: "AIDLINK",
    date: "NewHacks 2024 · Oct 2024",
    blurb:
      "Geospatial disaster-response coordination, built in 24 hours.",
    description:
      "Geospatial disaster-response coordination platform built in 24 hours, connecting survivors with aid providers through real-time map-based interaction.",
    tech: ["Python", "Flask", "Firebase", "OpenStreetMap"],
    links: [
      { label: "Devpost", href: "https://devpost.com/software/aidlink-znkmis" },
    ],
    featured: false,
  },
];

export const featuredProjects = projects.filter((p) => p.featured);

export const skillGroups = [
  {
    label: "Languages",
    items: ["Python", "Java", "C/C++", "JavaScript", "SQL"],
  },
  {
    label: "Backend & systems",
    items: [
      "Django",
      "Flask",
      "REST APIs",
      "Docker",
      "Docker Compose",
      "Linux",
      "Celery",
      "Redis",
    ],
  },
  {
    label: "Data & ML",
    items: [
      "Pandas",
      "NumPy",
      "Scikit-learn",
      "PyTorch",
      "NetworkX",
      "Plotly",
      "Tableau",
      "Streamlit",
    ],
  },
  {
    label: "Databases & tools",
    items: [
      "PostgreSQL",
      "MySQL",
      "Firebase",
      "GCP",
      "Git/GitHub",
      "LaTeX",
    ],
  },
] as const;

export const bio = [
  "I'm Ariel — I go by Tantra. Third-year at the University of Toronto, double specialist in Computer Science and Data Science with a minor in Economics. I'm from Temanggung, a small town in Central Java, and I study in Toronto on a full-ride scholarship from Indonesia's Ministry of Education.",
  "I like building things end to end — from the data pipeline to the deployed product — and I'm drawn to where software engineering meets applied machine learning. I've interned on backend systems at Bank Rakyat Indonesia, competed in datathons and hackathons, and I'm currently President of PERMIKATO, the Indonesian student association across Toronto's universities.",
  "Outside of code I've done a lot of teaching — coaching students for Indonesia's national Informatics Olympiad and running computational thinking sessions for younger students. I care about making technical things click for people, in a classroom or a codebase.",
] as const;

/** The four homepage destinations. `span` drives the asymmetric grid. */
export const destinations = [
  {
    index: "01",
    label: "Projects",
    href: "/projects",
    note: "Trade networks, forecasting, and a Java travel planner.",
    span: "wide" as const,
  },
  {
    index: "02",
    label: "About",
    href: "/about",
    note: "Temanggung to Toronto.",
    span: "narrow" as const,
  },
  {
    index: "03",
    label: "Skills",
    href: "/skills",
    note: "What I can defend in depth.",
    span: "narrow" as const,
  },
  {
    index: "04",
    label: "Contact",
    href: `mailto:${links.email}`,
    note: "Open to SWE and data internships.",
    span: "wide" as const,
    external: true,
  },
];
