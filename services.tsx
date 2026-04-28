import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — Algoa Tech" },
      { name: "description", content: "AI automation, CRM systems, websites, and the Algoa Lead System." },
    ],
  }),
  component: ServicesPage,
});

const SERVICES = [
  { t: "AI Automation", d: "Automate repetitive tasks and workflows with intelligent systems." },
  { t: "CRM & Lead Systems", d: "Capture every lead, route enquiries, and automate follow-up." },
  { t: "Workflow Automation", d: "Custom n8n workflows that connect your tools end-to-end." },
  { t: "Website Development", d: "Sites built to generate leads and establish credibility." },
  { t: "Algoa Lead System", d: "Our flagship lead tracking SaaS for small business owners." },
  { t: "Remote Support", d: "Hands-on help when you need it — fast." },
];

function ServicesPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="container mx-auto px-6 py-20">
        <p className="text-xs uppercase tracking-widest text-primary mb-3">Core Services</p>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight max-w-3xl">
          Built for businesses that need <span className="text-primary text-glow">results.</span>
        </h1>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
          {SERVICES.map((s) => (
            <div
              key={s.t}
              className="rounded-xl border border-border bg-card p-6 hover:border-primary/40 transition"
            >
              <h3 className="font-semibold text-lg mb-2">{s.t}</h3>
              <p className="text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
