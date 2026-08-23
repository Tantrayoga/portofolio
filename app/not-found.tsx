import PageShell from "@/components/page-shell";

export default function NotFound() {
  return (
    <PageShell
      title="404"
      intro="That page doesn't exist — it may have been renamed, or never existed at all."
    >
      <p className="text-mist">Try one of these instead.</p>
    </PageShell>
  );
}
