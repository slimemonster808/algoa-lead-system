import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { statusColor } from "@/lib/leadConstants";
import { toast } from "sonner";
import { CheckCircle2, XCircle, Trophy, CalendarClock } from "lucide-react";

export const Route = createFileRoute("/app/follow-ups")({
  component: FollowUpsPage,
});

type Lead = {
  id: string;
  business_name: string;
  contact_person: string | null;
  phone: string | null;
  status: string;
  value: number;
  follow_up_date: string | null;
};

function FollowUpsPage() {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const today = new Date().toISOString().slice(0, 10);

  const fetch = async () => {
    const { data } = await supabase
      .from("leads")
      .select("id,business_name,contact_person,phone,status,value,follow_up_date")
      .not("follow_up_date", "is", null)
      .lte("follow_up_date", today)
      .not("status", "in", "(Won,Lost)")
      .order("follow_up_date", { ascending: true });
    setLeads((data as Lead[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    if (user) fetch();
  }, [user]);

  const update = async (id: string, status: string, activity: string) => {
    if (!user) return;
    await supabase.from("leads").update({ status }).eq("id", id);
    await supabase.from("lead_activities").insert({
      user_id: user.id,
      lead_id: id,
      type: "status_change",
      description: activity,
    });
    toast.success(activity);
    fetch();
  };

  const overdue = leads.filter((l) => (l.follow_up_date || "") < today);
  const dueToday = leads.filter((l) => l.follow_up_date === today);

  return (
    <div>
      <p className="text-xs uppercase tracking-widest text-primary mb-2">Follow-Ups</p>
      <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-8">
        Today's call list
      </h1>

      {loading ? (
        <div className="h-64 rounded-xl border border-border bg-card animate-pulse" />
      ) : leads.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
          <CheckCircle2 className="w-10 h-10 text-primary mx-auto mb-3" />
          <h2 className="font-bold text-lg">All caught up!</h2>
          <p className="text-sm text-muted-foreground mt-1">No follow-ups due today.</p>
        </div>
      ) : (
        <div className="space-y-8">
          <Section title="Overdue" leads={overdue} onUpdate={update} danger />
          <Section title="Due today" leads={dueToday} onUpdate={update} />
        </div>
      )}
    </div>
  );
}

function Section({
  title, leads, onUpdate, danger,
}: { title: string; leads: Lead[]; onUpdate: (id: string, s: string, a: string) => void; danger?: boolean }) {
  if (leads.length === 0) return null;
  return (
    <div>
      <h2 className={`text-sm font-semibold mb-3 inline-flex items-center gap-2 ${danger ? "text-destructive" : "text-foreground"}`}>
        <CalendarClock className="w-4 h-4" /> {title} ({leads.length})
      </h2>
      <div className="rounded-xl border border-border bg-card divide-y divide-border">
        {leads.map((l) => (
          <div key={l.id} className="flex items-center justify-between gap-4 px-4 py-4 flex-wrap">
            <div className="min-w-0">
              <Link to="/app/leads/$leadId" params={{ leadId: l.id }} className="font-medium hover:text-primary">
                {l.business_name}
              </Link>
              <p className="text-xs text-muted-foreground">
                {l.contact_person || "—"} · Due {l.follow_up_date}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${statusColor(l.status)}`}>{l.status}</span>
              <button
                onClick={() => onUpdate(l.id, "Contacted", "Marked as contacted")}
                className="text-xs px-3 py-1.5 rounded-md border border-border bg-secondary hover:bg-secondary/70"
              >
                Mark contacted
              </button>
              <button
                onClick={() => onUpdate(l.id, "Won", "Marked as Won")}
                className="text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground font-semibold inline-flex items-center gap-1"
              >
                <Trophy className="w-3 h-3" /> Won
              </button>
              <button
                onClick={() => onUpdate(l.id, "Lost", "Marked as Lost")}
                className="text-xs px-3 py-1.5 rounded-md border border-destructive/40 text-destructive inline-flex items-center gap-1"
              >
                <XCircle className="w-3 h-3" /> Lost
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
