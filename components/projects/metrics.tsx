import CountUp from "../motion/count-up";
import Ph from "../ui/ph";
import { hasPlaceholder } from "@/lib/placeholder";
import type { Project } from "@/lib/content";

/*
  Headline metrics. Real figures count up in tabular numerals; anything not
  yet measured shows as its placeholder chip, at a smaller size, so it cannot
  be mistaken for a result.
*/
export default function Metrics({
  metrics,
  size = "lg",
  className,
}: {
  metrics: Project["metrics"];
  size?: "sm" | "lg";
  className?: string;
}) {
  return (
    <dl
      className={`grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 ${className ?? ""}`}
    >
      {metrics.map((metric) => {
        const placeholder = hasPlaceholder(metric.value);
        // Short figures ("100+", "24 h", "4") get the large numeral treatment.
        const numeric = /^\D{0,2}[\d,.]+\D{0,3}$/.test(metric.value);
        return (
          <div
            key={metric.label}
            className="flex flex-col-reverse justify-end gap-1.5 border-l border-rule pl-4"
          >
            <dt className="t-eyebrow">{metric.label}</dt>
            <dd
              className={
                placeholder
                  ? "text-sm"
                  : numeric
                    ? size === "lg"
                      ? "t-num text-[1.75rem] leading-none text-ink"
                      : "t-num text-lg leading-none text-ink"
                    : size === "lg"
                      ? "text-lg font-medium leading-tight text-ink"
                      : "text-[0.9375rem] font-medium leading-tight text-ink"
              }
            >
              {placeholder ? (
                <Ph text={metric.value} />
              ) : numeric ? (
                <CountUp value={metric.value} />
              ) : (
                metric.value
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
