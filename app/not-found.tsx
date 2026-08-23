import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        className="mx-auto w-full max-w-5xl flex-1 px-6 py-24 sm:px-8"
      >
        <div className="flex max-w-[40ch] flex-col gap-6">
          <p className="t-eyebrow">404</p>
          <h1 className="t-page">Not here</h1>
          <p className="t-lead">
            That page doesn&apos;t exist — it may have been renamed, or never
            existed at all.
          </p>
          <Link
            href="/"
            className="text-accent underline-offset-4 hover:underline"
          >
            Back to the start
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
