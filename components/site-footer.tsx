import { person } from "@/lib/content";
import ContactLinks from "./ui/contact-links";

export default function SiteFooter() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex w-full max-w-5xl flex-col-reverse gap-6 px-6 py-10 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <p className="t-meta">
          © {new Date().getFullYear()} {person.name} · {person.places.join(" · ")}
        </p>
        <ContactLinks />
      </div>
    </footer>
  );
}
