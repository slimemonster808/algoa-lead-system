import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { statusColor } from "@/lib/leadConstants";
import { Users, Sparkles, CalendarClock, AlertTriangle, Trophy, DollarSign, ArrowRight, Plus } from "lucide-react";

export const Route = createFileRoute("/app/")({
  component: DashboardPage,
});

type Lead = {
  id: string;
  business_name: string;
  contact_person: string | null;
  status: string;
  value: number;
  follow_up_date: string | null;
  created_at: string;
};

function DashboardPage() {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("leads")
      .select("id,business_name,contact_person,status,value,follow_up_date,created_at")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setLeads((data as Lead[]) || []);
        setLoading(false);
      });
  }, [user]);

  const today = new Date().toISOString().slice(0, 10);
  const total = leads.length;
  const newLeads = leads.filter((l) => l.status === "New").length;
  const dueToday = leads.filter((l) => l.follow_up_date === today && l.status !== "Won" && l.status !== "Lost").length;
  const overdue = leads.filter(
    (l) => l.follow_up_date && l.follow_up_date < today && l.status !== "Won" && l.status !== "Lost",
  ).length;
  const won = leads.filter((l) => l.status === "Won").length;
  const pipeline = leads
    .filter((l) => l.status !== "Lost")
    .reduce((sum, l) => sum + Number(l.value || 0), 0);

  const stats = [
    { label: "Total leads", value: total, icon: Users, hint: "All-time" },
    { label: "New leads", value: newLeads, icon: Sparkles, hint: "Awaiting first contact" },
    { label: "Follow-ups today", value: dueToday, icon: CalendarClock, hint: "Due today" },
    { label: "Overdue", value: overdue, icon: AlertTriangle, hint: "Past due", danger: true },
    { label: "Won leads", value: won, icon: Trophy, hint: "Closed deals" },
    { label: "Pipeline value", value: `R ${pipeline.toLocaleString()}`, icon: DollarSign, hint: "Active value" },
  ];

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-8 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-widest text-primary mb-2">Dashboard</p>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            Welcome back<span className="text-primary">.</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Here's what's happening in your pipeline today.
          </p>
        </div>
        <Link
          to="/app/leads/new"
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground glow-primary"
        >
          <Plus className="w-4 h-4" /> Add Lead
        </Link>
      </div>

      {loading ? (
        <SkeletonGrid />
      ) : total === 0 ? (
        <EmptyState />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className={`rounded-xl border bg-card p-5 hover:border-primary/40 transition ${
                  s.danger && Number(s.value) > 0 ? "border-destructive/40" : "border-border"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                  <s.icon className={`w-4 h-4 ${s.danger && Number(s.value) > 0 ? "text-destructive" : "text-primary"}`} />
                </div>
                <p className="text-2xl md:text-3xl font-black tracking-tight">{s.value}</p>
                <p className="text-[11px] text-muted-foreground mt-1">{s.hint}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="font-semibold">Recent leads</h2>
              <Link to="/app/leads" className="text-xs text-primary inline-flex items-center gap-1 hover:underline">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <ul className="divide-y divide-border">
              {leads.slice(0, 6).map((l) => (
                <li key={l.id}>
                  <Link
                    to="/app/leads/$leadId"
                    params={{ leadId: l.id }}
                    className="flex items-center justify-between px-5 py-4 hover:bg-secondary/40 transition"
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">{l.business_name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {l.contact_person || "—"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${statusColor(l.status)}`}>
                        {l.status}
                      </span>
                      <span className="text-sm tabular-nums hidden sm:block">
                        R {Number(l.value).toLocaleString()}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-28 rounded-xl border border-border bg-card animate-pulse" />
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
      <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto mb-4">
        <Sparkles className="w-6 h-6 text-primary" />
      </div>
      <h2 className="text-xl font-bold">No leads yet</h2>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
        Add your first lead to get started, or load demo data from Settings to explore the system.
      </p>
      <div className="mt-6 flex items-center gap-3 justify-center flex-wrap">
        <Link
          to="/app/leads/new"
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground glow-primary"
        >
          <Plus className="w-4 h-4" /> Add a lead
        </Link>
        <Link
          to="/app/settings"
          className="inline-flex items-center gap-2 rounded-md border border-border bg-secondary px-4 py-2 text-sm font-semibold"
        >
          Load demo data
        </Link>
      </div>
    </div>
  );
}
