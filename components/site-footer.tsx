import { links, person } from "@/lib/content";

const external = [
  { label: "GitHub", href: links.github },
  { label: "LinkedIn", href: links.linkedin },
  { label: links.email, href: `mailto:${links.email}` },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto w-full max-w-5xl px-6 sm:px-8 py-10 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-6">
        <p className="t-meta">
          © {new Date().getFullYear()} {person.name}
        </p>
        <ul className="flex flex-wrap items-center gap-x-7 gap-y-2">
          {external.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="text-sm text-mist hover:text-turmeric transition-colors duration-200"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
