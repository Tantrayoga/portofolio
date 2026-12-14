import HomeScene from "@/components/home-scene";
import SiteHeader from "@/components/site-header";
import ContactLinks from "@/components/ui/contact-links";
import { person } from "@/lib/content";

/*
  Home: one screen, no scroll, on a desktop-sized viewport (see `.home-screen`
  in globals.css). On anything narrower or shorter it is an ordinary scrolling
  page. Header and footer together put everything a recruiter needs in view
  without a click: name, positioning, availability, résumé, GitHub, LinkedIn,
  email, search, theme and motion.
*/
export default function Page() {
  return (
    <div className="home-screen flex min-h-dvh flex-col">
      <SiteHeader bordered={false} wide />

      <main id="main" className="flex min-h-0 flex-1 flex-col">
        <HomeScene />
      </main>

      <footer className="shrink-0 border-t border-rule">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-6 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <ContactLinks />
          <p className="t-meta">{person.places.join(" · ")}</p>
        </div>
      </footer>
    </div>
  );
}
