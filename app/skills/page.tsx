import type { Metadata } from "next";
import PageShell from "@/components/page-shell";
import { skillGroups } from "@/lib/content";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "Languages, backend and systems, data and ML, databases and tools.",
};

export default function Page() {
  return (
    <PageShell
      title="Skills"
      current="/skills"
      intro="Trimmed to what I can defend in depth — no padding."
    >
      <div className="flex flex-col">
        {skillGroups.map((group, index) => (
          <section
            key={group.label}
            className={`grid gap-x-10 gap-y-4 py-8 sm:grid-cols-[10rem_1fr] ${
              index > 0 ? "border-t border-line" : ""
            }`}
          >
            <h2 className="t-eyebrow sm:pt-2">{group.label}</h2>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm"
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
