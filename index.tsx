import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArrowRight, MessageCircle, Zap, Target, BarChart3, Bell, Users } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Algoa Lead System — Capture, Track & Win More Leads" },
      {
        name: "description",
        content:
          "Built by Algoa Tech. A simple, fast lead tracking and follow-up system designed for small businesses.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid pointer-events-none" />
        <div className="absolute inset-0 bg-hero pointer-events-none" />
        <div className="container mx-auto px-6 pt-20 pb-28 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-xs text-primary mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              New — Algoa Lead System is live
            </div>
            <h1 className="text-5xl md:text-7xl font-black leading-[1.05] tracking-tight">
              Capture Every Lead.{" "}
              <span className="text-primary text-glow">Follow Up Faster.</span>{" "}
              Win More Work.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
              The Algoa Lead System helps small businesses track enquiries, manage follow-ups,
              and never let a lead slip through the cracks. Built by Algoa Tech for owners
              who'd rather close deals than chase spreadsheets.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition glow-primary"
              >
                Open the Lead System <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://algoatech.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-6 py-3 text-sm font-semibold hover:bg-secondary transition"
              >
                <MessageCircle className="w-4 h-4" /> Talk to Algoa Tech
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-2">
              {["Lead Tracking", "Follow-Ups", "Pipeline", "Message Generator", "CSV Export"].map(
                (t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-full text-xs bg-secondary text-secondary-foreground border border-border"
                  >
                    {t}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-xs uppercase tracking-widest text-primary mb-3">What it does</p>
          <h2 className="text-3xl md:text-4xl font-bold">
            Everything a small business needs to stop losing leads.
          </h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: Users, title: "Capture every enquiry", desc: "Add leads in seconds with all the info that matters." },
            { icon: Bell, title: "Follow-ups on autopilot", desc: "Daily list of who to call, today and overdue." },
            { icon: Target, title: "Pipeline at a glance", desc: "See total value, won deals, and conversion." },
            { icon: MessageCircle, title: "Smart message generator", desc: "One-tap WhatsApp follow-ups in your tone." },
            { icon: BarChart3, title: "Status & temperature", desc: "Hot, Warm, Cold — never guess priority again." },
            { icon: Zap, title: "Fast & mobile-friendly", desc: "Works on the go, even with one hand." },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group rounded-xl border border-border bg-card p-6 hover:border-primary/40 transition"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center mb-4 group-hover:glow-primary transition">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-1">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 pb-20">
        <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card p-10 md:p-16 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />
          <h2 className="relative text-3xl md:text-5xl font-black tracking-tight">
            Ready to stop chasing leads in WhatsApp?
          </h2>
          <p className="relative mt-4 text-muted-foreground max-w-xl mx-auto">
            Sign up free, load the demo, and see your pipeline come together in under 60 seconds.
          </p>
          <Link
            to="/login"
            className="relative mt-8 inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition glow-primary"
          >
            Launch Algoa Lead System <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
