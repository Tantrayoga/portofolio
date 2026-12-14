"use client";

import { useState } from "react";
import Link from "next/link";
import { categories, skills, works, worksUsingSkill, type CategoryId } from "@/lib/content";

/*
  The skills as a structured, filterable matrix: the same edges the graph
  draws, as a real table. It is the default on narrow screens and under
  reduced motion, the alternative view everywhere else, and the only view
  without JavaScript, so it is rendered on the server with every row present.

  At md and up each project is a column and a dot marks a use. Below that the
  columns collapse into one "Applied in" cell per skill, so nothing scrolls
  sideways on a phone.
*/
const chip =
  "inline-flex min-h-8 items-center rounded-full border px-3 text-sm transition-colors duration-[var(--dur-micro)]";

export default function SkillMatrix() {
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [work, setWork] = useState("all");

  const visible = skills.filter(
    (skill) =>
      (category === "all" || skill.category === category) &&
      (work === "all" || worksUsingSkill(skill.id).some((w) => w.id === work)),
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="js-only flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {[{ id: "all" as const, label: "All", color: "var(--graphite)" }, ...categories].map((c) => {
            const on = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => setCategory(c.id)}
                className={`${chip} ${on ? "border-ink bg-ink text-paper" : "border-rule bg-card text-ink hover:border-accent"}`}
              >
                {c.id !== "all" ? (
                  <span aria-hidden className="mr-2 h-1.5 w-1.5 rounded-full" style={{ background: c.color }} />
                ) : null}
                {c.label}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-sm">
          <span className="t-eyebrow">Applied in</span>
          <select
            value={work}
            onChange={(e) => setWork(e.target.value)}
            className="min-h-8 rounded-full border border-rule bg-card px-3 text-sm text-ink"
          >
            <option value="all">Anything</option>
            {works.map((w) => (
              <option key={w.id} value={w.id}>
                {w.short}
              </option>
            ))}
          </select>
        </label>
      </div>

      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">
          Skills by category, and the projects and roles each one was applied in
        </caption>
        <thead>
          <tr className="border-b border-rule align-bottom">
            <th scope="col" className="t-eyebrow py-3 pr-4 font-medium">
              Skill
            </th>
            <th scope="col" className="t-eyebrow py-3 font-medium md:hidden">
              Applied in
            </th>
            {works.map((w) => (
              <th key={w.id} scope="col" className="hidden w-[11%] px-1 py-3 text-center font-normal md:table-cell">
                <Link
                  href={w.href}
                  className="t-meta inline-flex min-h-6 items-center text-ink underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
                >
                  {w.short}
                </Link>
              </th>
            ))}
          </tr>
        </thead>

        {categories
          .filter((c) => visible.some((s) => s.category === c.id))
          .map((c) => (
            <tbody key={c.id}>
              <tr>
                <th
                  scope="colgroup"
                  colSpan={works.length + 2}
                  className="t-eyebrow pb-2 pt-7 font-medium"
                  style={{ color: c.color }}
                >
                  {c.label}
                </th>
              </tr>
              {visible
                .filter((s) => s.category === c.id)
                .map((skill) => {
                  const uses = worksUsingSkill(skill.id);
                  return (
                    <tr key={skill.id} className="border-t border-rule align-top">
                      <th scope="row" className="t-num whitespace-nowrap py-2.5 pr-4 font-medium">
                        {skill.id}
                      </th>
                      <td className="py-2.5 md:hidden">
                        {uses.length ? (
                          <ul className="flex flex-col gap-1.5">
                            {uses.map((u) => (
                              <li key={u.id}>
                                <Link
                                  href={u.href}
                                  className="underline decoration-rule underline-offset-4 hover:text-accent"
                                >
                                  {u.short}
                                </Link>
                                <span className="text-graphite"> — {u.context}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-graphite">Coursework; nothing published yet</span>
                        )}
                      </td>
                      {works.map((w) => {
                        const use = uses.find((u) => u.id === w.id);
                        return (
                          <td key={w.id} className="hidden px-1 py-2.5 text-center md:table-cell">
                            {use ? (
                              <span title={use.context}>
                                <span
                                  aria-hidden
                                  className="inline-block h-2.5 w-2.5 rounded-full"
                                  style={{ background: c.color }}
                                />
                                <span className="sr-only">Used: {use.context}</span>
                              </span>
                            ) : (
                              <span className="sr-only">Not used</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
            </tbody>
          ))}
      </table>

      {visible.length === 0 ? (
        <p className="text-graphite">No skill matches both filters.</p>
      ) : (
        <p className="t-meta">
          {visible.length} of {skills.length} skills shown. A skill with no dot is from coursework
          rather than a published project.
        </p>
      )}
    </div>
  );
}
