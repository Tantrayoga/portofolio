import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import LostAvatar from "@/components/lost-avatar";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        className="mx-auto flex w-full max-w-5xl flex-1 items-center px-6 py-20 sm:px-8"
      >
        <div className="w-full">
          <LostAvatar />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
