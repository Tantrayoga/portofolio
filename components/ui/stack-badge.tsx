import { categories, categoryOfTech } from "@/lib/content";

/*
  A tech tag with a category dot. The dot is the only place a category hue is
  used outside the skills graph, and it means the same thing in both: which
  cluster the technology belongs to. Tags that are not listed skills get a
  neutral dot instead of a guessed colour.
*/
export default function StackBadge({ tech }: { tech: string }) {
  const category = categoryOfTech(tech);
  const color = category
    ? categories.find((c) => c.id === category)?.color
    : "var(--rule)";
  return (
    <span className="t-meta inline-flex items-center gap-1.5 rounded-full border border-rule bg-card px-2.5 py-1 text-ink">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
      {tech}
    </span>
  );
}

export function StackBadges({ tech, className }: { tech: string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className ?? ""}`}>
      {tech.map((t) => (
        <li key={t}>
          <StackBadge tech={t} />
        </li>
      ))}
    </ul>
  );
}
