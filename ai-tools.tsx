import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export const Route = createFileRoute("/ai-tools")({
  head: () => ({
    meta: [
      { title: "AI Tools — Algoa Tech" },
      { name: "description", content: "AI tools and the Algoa Lead System." },
    ],
  }),
  component: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="container mx-auto px-6 py-20">
        <p className="text-xs uppercase tracking-widest text-primary mb-3">AI Tools</p>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight max-w-3xl">
          Practical AI tools for <span className="text-primary text-glow">everyday business.</span>
        </h1>
        <div className="mt-12 rounded-2xl border border-primary/30 bg-card p-10">
          <h2 className="text-2xl font-bold">Algoa Lead System</h2>
          <p className="text-muted-foreground mt-2 max-w-xl">
            Our flagship tool. Capture leads, automate follow-ups, and never lose a deal again.
          </p>
          <Link
            to="/app"
            className="inline-flex mt-6 items-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground glow-primary"
          >
            Open the system
          </Link>
        </div>
      </section>
      <SiteFooter />
    </div>
  ),
});
