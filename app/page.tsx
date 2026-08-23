import HomeScene from "@/components/home-scene";
import WorkStrip from "@/components/work-strip";
import SiteFooter from "@/components/site-footer";
import { person } from "@/lib/content";

export default function Page() {
  return (
    <>
      <header className="mx-auto w-full max-w-5xl px-6 sm:px-8 pt-8">
        <span className="t-meta text-ivory">{person.shortName}</span>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-24 px-6 sm:gap-32 sm:px-8 py-16 sm:py-24"
      >
        <HomeScene />
        <WorkStrip />
      </main>

      <SiteFooter />
    </>
  );
}
