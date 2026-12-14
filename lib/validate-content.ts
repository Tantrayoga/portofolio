/**
 * Build-time validation of the single source of truth.
 *
 * Imported once by the root layout, a Server Component, so it runs while the
 * site is prerendered and never ships to the browser. A schema violation or a
 * dangling reference throws here and fails `next build`.
 */
import { z } from "zod";
import {
  categories,
  chapters,
  experience,
  leadership,
  links,
  person,
  portfolioWork,
  projects,
  skills,
} from "./content";
import { aboutMedia, projectMedia } from "./media";
import { diagrams } from "./architecture";
import {
  ArchDiagramSchema,
  CategorySchema,
  ChapterSchema,
  ExperienceSchema,
  LeadershipSchema,
  LinksSchema,
  MediaSlotSchema,
  PersonSchema,
  ProjectSchema,
  SkillSchema,
} from "./schema";

function check<T>(label: string, schema: z.ZodType<T>, value: unknown) {
  const result = schema.safeParse(value);
  if (!result.success) {
    const lines = result.error.issues
      .map((issue) => `  ${label}.${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid content in lib/:\n${lines}`);
  }
}

function fail(message: string): never {
  throw new Error(`Invalid content in lib/: ${message}`);
}

let validated = false;

export function assertContentValid() {
  if (validated) return;

  check("person", PersonSchema, person);
  check("links", LinksSchema, links);
  check("categories", z.array(CategorySchema), categories);
  check("skills", z.array(SkillSchema), skills);
  check("projects", z.array(ProjectSchema), projects);
  check("experience", z.array(ExperienceSchema), experience);
  check("leadership", LeadershipSchema, leadership);
  check("chapters", z.array(ChapterSchema), chapters);
  check("aboutMedia", z.record(z.string(), MediaSlotSchema), aboutMedia);
  check("projectMedia", z.record(z.string(), MediaSlotSchema), projectMedia);
  check("diagrams", z.record(z.string(), ArchDiagramSchema), diagrams);

  // Cross-references the schemas cannot see.
  const skillIds = new Set(skills.map((s) => s.id));
  if (skillIds.size !== skills.length) fail("duplicate skill id");

  const slugs = new Set(projects.map((p) => p.slug));
  if (slugs.size !== projects.length) fail("duplicate project slug");

  for (const project of projects) {
    for (const use of project.skillsUsed) {
      if (!skillIds.has(use.skill)) {
        fail(`project "${project.slug}" uses unknown skill "${use.skill}"`);
      }
    }
    if (project.interactives.includes("architecture") && !(project.slug in diagrams)) {
      fail(`project "${project.slug}" asks for an architecture diagram that does not exist`);
    }
  }

  // A media slot is optional (no screenshot means a text-only card), but one
  // that names no project is a typo.
  for (const key of Object.keys(projectMedia)) {
    if (!slugs.has(key)) fail(`media slot "${key}" does not match any project`);
  }

  for (const use of portfolioWork.skillsUsed) {
    if (!skillIds.has(use.skill)) fail(`portfolio work uses unknown skill "${use.skill}"`);
  }

  for (const role of experience) {
    for (const use of role.skillsUsed) {
      if (!skillIds.has(use.skill)) fail(`experience "${role.id}" uses unknown skill "${use.skill}"`);
    }
  }

  for (const diagram of Object.values(diagrams)) {
    const nodeIds = new Set(diagram.nodes.map((n) => n.id));
    for (const edge of diagram.edges) {
      if (!nodeIds.has(edge.from) || !nodeIds.has(edge.to)) {
        fail(`diagram "${diagram.id}" has an edge to a missing node (${edge.from} -> ${edge.to})`);
      }
    }
  }

  // The site must never show a GPA. Catch it at the source.
  const narrative = JSON.stringify({ person, chapters, projects, experience, leadership });
  if (/\bC?GPA\b/i.test(narrative)) fail("GPA must not appear anywhere in the content");

  // BRI wording: the platform was extended, not built, and never "air-gapped".
  if (/air.?gapped/i.test(narrative)) fail('"air-gapped" must not appear in the content');

  validated = true;
}
