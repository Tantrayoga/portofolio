/**
 * Zod schemas for the site's single source of truth.
 *
 * Why this lives apart from the data: `lib/content.ts` is imported by client
 * components, and pulling Zod into it would ship a validator to every visitor
 * for data that cannot change after the build. So the data files import these
 * as *types only* (erased at compile time), and `lib/validate-content.ts` runs
 * the real `parse` on the server during the build, where a bad edit fails the
 * build instead of reaching production.
 */
import { z } from "zod";
import { isPlaceholder } from "./placeholder";

const text = z.string().min(1);

/** An absolute http(s) URL, a root-relative path, a mailto, or a placeholder. */
const href = z
  .string()
  .refine(
    (v) => isPlaceholder(v) || /^(https?:\/\/|mailto:|\/)[^\s]+$/.test(v),
    "must be an http(s) URL, a root-relative path, a mailto: link or a [PLACEHOLDER]",
  );

/* --- Person ------------------------------------------------------------- */

export const PersonSchema = z.object({
  name: text,
  firstName: text,
  shortName: text,
  identity: text,
  positioning: text,
  places: z.array(text).min(1),
  education: z.object({
    school: text,
    campus: text,
    year: text,
    program: text,
    minor: text,
  }),
  availability: z.object({
    status: text,
    roles: z.array(text).min(1),
  }),
});

export const LinksSchema = z.object({
  github: href,
  linkedin: href,
  email: z.email(),
  /** Omitted until there is a PDF to link; every résumé button hides itself. */
  resume: href.optional(),
});

/* --- Skills ------------------------------------------------------------- */

export const CategoryIdSchema = z.enum(["lang", "backend", "data", "db"]);

export const CategorySchema = z.object({
  id: CategoryIdSchema,
  label: text,
  color: text,
});

export const SkillSchema = z.object({
  id: text,
  category: CategoryIdSchema,
});

/** One skill as it was actually used somewhere, with the context it was used in. */
export const SkillUseSchema = z.object({
  skill: text,
  context: text,
});

/* --- Projects ----------------------------------------------------------- */

export const ProjectLinkSchema = z.object({
  label: text,
  href,
  kind: z.enum(["demo", "code", "model", "writeup"]),
  note: text.optional(),
});

export const MetricSchema = z.object({
  label: text,
  value: text,
});

export const DecisionSchema = z.object({
  title: text,
  chosen: text,
  rejected: text,
  why: text,
});

export const CaseStudySchema = z.object({
  problem: z.array(text).min(1),
  decisions: z.array(DecisionSchema).min(1),
  validation: z.array(text).min(1),
  /** Omitted rather than invented when there is nothing honest to say yet. */
  retrospective: text.optional(),
});

export const ProjectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: text,
  date: text,
  /** One line, for cards and the command palette. */
  tagline: text,
  /** Two or three sentences: what was built and the decision that mattered. */
  description: text,
  tier: z.enum(["flagship", "featured", "archive"]),
  role: text,
  tech: z.array(text).min(1),
  skillsUsed: z.array(SkillUseSchema).min(1),
  links: z.array(ProjectLinkSchema),
  metrics: z.array(MetricSchema).min(1).max(4),
  interactives: z.array(z.enum(["architecture"])),
  caseStudy: CaseStudySchema,
});

/* --- Experience and leadership ----------------------------------------- */

export const ExperienceSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  org: text,
  role: text,
  /** Shown as written, e.g. "Jul 2025 – Aug 2025". */
  period: text,
  location: text,
  summary: text,
  stack: z.array(text).min(1),
  skillsUsed: z.array(SkillUseSchema).min(1),
  outcomes: z.array(text).min(1),
  note: text.optional(),
});

export const LeadershipSchema = z.object({
  org: text,
  fullName: text,
  role: text,
  term: text,
  summary: text,
  /** Empty until there is something measured to say; the list then hides. */
  outcomes: z.array(text),
  link: z.object({ href, label: text }),
});

/* --- About chapters ----------------------------------------------------- */

export const ChapterSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  label: text,
  title: text,
  paragraphs: z.array(text).min(1),
  stat: z.object({ value: text, caption: text }).optional(),
  link: z.object({ href, label: text }).optional(),
});

/* --- Media -------------------------------------------------------------- */

export const AspectSchema = z.enum(["16/9", "16/10", "3/2", "4/3", "4/5", "1/1", "21/9"]);

const mediaBase = {
  /** Stable id, also the placeholder label. */
  id: text,
  /** Where it appears, for the hand-off table. */
  context: text,
  aspect: AspectSchema,
  /** Intrinsic size to supply. */
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  /** Describes the content, not "photo of…". */
  alt: text,
  caption: text.optional(),
  /** The `sizes` attribute: how wide it renders at each breakpoint. */
  sizes: text,
  /** Dominant colour, painted under the image while it decodes. */
  tone: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .optional(),
  /**
   * `cover` (default) fills the box and crops; `contain` shows the whole
   * asset, for charts and screenshots whose edges carry information.
   */
  fit: z.enum(["cover", "contain"]).optional(),
  /**
   * Extra images, shown in the lightbox after the primary one. A bare path
   * shares the slot's alt text (another photo of the same scene); an object
   * carries its own, for an image that shows something different.
   */
  gallery: z.array(z.union([text, z.object({ src: text, alt: text })])).optional(),
};

export const MediaSlotSchema = z.discriminatedUnion("kind", [
  z.object({ ...mediaBase, kind: z.literal("image"), src: text.nullable() }),
  z.object({
    ...mediaBase,
    kind: z.literal("video"),
    src: text.nullable(),
    poster: text.nullable(),
  }),
]);

/* --- Architecture diagrams ---------------------------------------------- */

export const ArchNodeSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  label: text,
  sublabel: text,
  /** Centre of the node on the 1000x625 (16:10) diagram canvas. */
  x: z.number().min(0).max(1000),
  y: z.number().min(0).max(625),
  kind: z.enum(["source", "process", "store", "sink"]),
  spec: z.object({
    /** What the stage does, in one or two sentences. */
    role: text,
    /** Latency or throughput, when it has been measured. Omitted otherwise. */
    performance: text.optional(),
    /** Wire or storage format at this stage. */
    format: text,
    chosen: text,
    over: text,
    because: text,
  }),
});

export const ArchEdgeSchema = z.object({
  from: text,
  to: text,
  label: text.optional(),
});

export const ArchDiagramSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: text,
  caption: text,
  /** Shown under the diagram when the topology is deliberately generalised. */
  disclaimer: text.optional(),
  nodes: z.array(ArchNodeSchema).min(2),
  edges: z.array(ArchEdgeSchema).min(1),
});

/* --- Inferred types ----------------------------------------------------- */

export type Person = z.infer<typeof PersonSchema>;
export type Links = z.infer<typeof LinksSchema>;
export type CategoryId = z.infer<typeof CategoryIdSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type SkillUse = z.infer<typeof SkillUseSchema>;
export type ProjectLink = z.infer<typeof ProjectLinkSchema>;
export type Metric = z.infer<typeof MetricSchema>;
export type Decision = z.infer<typeof DecisionSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Leadership = z.infer<typeof LeadershipSchema>;
export type Chapter = z.infer<typeof ChapterSchema>;
export type Aspect = z.infer<typeof AspectSchema>;
export type MediaSlot = z.infer<typeof MediaSlotSchema>;
export type ArchNode = z.infer<typeof ArchNodeSchema>;
export type ArchEdge = z.infer<typeof ArchEdgeSchema>;
export type ArchDiagram = z.infer<typeof ArchDiagramSchema>;
