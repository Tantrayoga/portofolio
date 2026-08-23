import type { Metadata } from "next";
import PageShell from "@/components/page-shell";
import { bio, links } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Third-year CS + Data Science double specialist at the University of Toronto, from Temanggung, Central Java.",
};

const elsewhere = [
  { label: "GitHub", href: links.github },
  { label: "LinkedIn", href: links.linkedin },
  { label: links.email, href: `mailto:${links.email}` },
];

export default function Page() {
  return (
    <PageShell title="About" current="/about">
      <div className="flex max-w-[68ch] flex-col gap-6 text-[1.0625rem] leading-[1.75]">
        {bio.map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="t-eyebrow">Elsewhere</h2>
        <ul className="flex flex-wrap gap-x-7 gap-y-2">
          {elsewhere.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="text-mist hover:text-turmeric transition-colors duration-200"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
