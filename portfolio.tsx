import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfolio — Algoa Tech" },
      { name: "description", content: "Selected work from Algoa Tech." },
    ],
  }),
  component: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="container mx-auto px-6 py-20">
        <p className="text-xs uppercase tracking-widest text-primary mb-3">Recent Work</p>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight">
          Real systems. <span className="text-primary text-glow">Real results.</span>
        </h1>
        <div className="grid md:grid-cols-2 gap-6 mt-12">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[16/10] rounded-xl border border-border bg-card overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/15 to-transparent opacity-0 group-hover:opacity-100 transition" />
              <div className="absolute bottom-0 p-6">
                <h3 className="font-semibold text-lg">Case Study {i}</h3>
                <p className="text-sm text-muted-foreground">Lead automation for a service business.</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <SiteFooter />
    </div>
  ),
});
