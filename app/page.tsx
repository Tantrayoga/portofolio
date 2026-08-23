import HomeScene from "@/components/home-scene";
import SiteFooter from "@/components/site-footer";
import { person } from "@/lib/content";

export default function Page() {
  return (
    <>
      <header className="mx-auto w-full max-w-5xl px-6 pt-8 sm:px-8">
        <span className="t-meta text-ink">{person.shortName}</span>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-24 px-6 py-16 sm:gap-32 sm:px-8 sm:py-24"
      >
        <HomeScene />
      </main>

      <SiteFooter />
    </>
  );
}
