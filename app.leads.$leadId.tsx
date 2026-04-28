import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { LEAD_SOURCES, LEAD_STATUSES, LEAD_TEMPERATURES, statusColor, tempColor } from "@/lib/leadConstants";
import { toast } from "sonner";
import { ArrowLeft, Mail, Phone, MessageSquare, Trash2, Flame, Save, Plus } from "lucide-react";

export const Route = createFileRoute("/app/leads/$leadId")({
  component: LeadDetailPage,
});

type Lead = {
  id: string;
  business_name: string;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  source: string | null;
  service: string | null;
  status: string;
  value: number;
  follow_up_date: string | null;
  temperature: string;
  notes: string | null;
  created_at: string;
};

type Activity = {
  id: string;
  type: string;
  description: string;
  created_at: string;
};

function LeadDetailPage() {
  const { leadId } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [lead, setLead] = useState<Lead | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    const [{ data: l }, { data: a }] = await Promise.all([
      supabase.from("leads").select("*").eq("id", leadId).maybeSingle(),
      supabase.from("lead_activities").select("*").eq("lead_id", leadId).order("created_at", { ascending: false }),
    ]);
    setLead((l as Lead) || null);
    setActivities((a as Activity[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    if (user) refresh();
  }, [user, leadId]);

  const save = async () => {
    if (!lead) return;
    const { error } = await supabase
      .from("leads")
      .update({
        business_name: lead.business_name,
        contact_person: lead.contact_person,
        email: lead.email,
        phone: lead.phone,
        source: lead.source,
        service: lead.service,
        status: lead.status,
        value: lead.value,
        follow_up_date: lead.follow_up_date,
        temperature: lead.temperature,
        notes: lead.notes,
      })
      .eq("id", lead.id);
    if (error) return toast.error(error.message);
    if (user) {
      await supabase.from("lead_activities").insert({
        user_id: user.id,
        lead_id: lead.id,
        type: "updated",
        description: "Lead details updated",
      });
    }
    toast.success("Saved");
    refresh();
  };

  const addNote = async () => {
    if (!note.trim() || !user || !lead) return;
    const { error } = await supabase.from("lead_activities").insert({
      user_id: user.id,
      lead_id: lead.id,
      type: "note",
      description: note.trim(),
    });
    if (error) return toast.error(error.message);
    setNote("");
    refresh();
  };

  const remove = async () => {
    if (!lead || !confirm("Delete this lead?")) return;
    await supabase.from("leads").delete().eq("id", lead.id);
    toast.success("Deleted");
    navigate({ to: "/app/leads" });
  };

  if (loading) return <div className="h-64 rounded-xl border border-border bg-card animate-pulse" />;
  if (!lead) return <p className="text-muted-foreground">Lead not found.</p>;

  return (
    <div className="max-w-5xl">
      <Link to="/app/leads" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to leads
      </Link>

      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">{lead.business_name}</h1>
          <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${statusColor(lead.status)}`}>{lead.status}</span>
            <span className="inline-flex items-center gap-1"><Flame className={`w-3.5 h-3.5 ${tempColor(lead.temperature)}`} /> {lead.temperature}</span>
            <span className="tabular-nums">R {Number(lead.value).toLocaleString()}</span>
          </div>
        </div>
        <div className="flex gap-2">
          {lead.phone && (
            <a href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-md border border-border bg-secondary px-3 py-2 text-sm">
              <MessageSquare className="w-4 h-4" /> WhatsApp
            </a>
          )}
          <button onClick={remove} className="inline-flex items-center gap-2 rounded-md border border-destructive/40 text-destructive px-3 py-2 text-sm hover:bg-destructive/10">
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="font-semibold mb-4">Lead details</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Business name">
                <input className={inputCls} value={lead.business_name} onChange={(e) => setLead({ ...lead, business_name: e.target.value })} />
              </Field>
              <Field label="Contact person">
                <input className={inputCls} value={lead.contact_person || ""} onChange={(e) => setLead({ ...lead, contact_person: e.target.value })} />
              </Field>
              <Field label="Email">
                <input className={inputCls} value={lead.email || ""} onChange={(e) => setLead({ ...lead, email: e.target.value })} />
              </Field>
              <Field label="Phone">
                <input className={inputCls} value={lead.phone || ""} onChange={(e) => setLead({ ...lead, phone: e.target.value })} />
              </Field>
              <Field label="Source">
                <select className={inputCls} value={lead.source || "Website"} onChange={(e) => setLead({ ...lead, source: e.target.value })}>
                  {LEAD_SOURCES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Service">
                <input className={inputCls} value={lead.service || ""} onChange={(e) => setLead({ ...lead, service: e.target.value })} />
              </Field>
              <Field label="Status">
                <select className={inputCls} value={lead.status} onChange={(e) => setLead({ ...lead, status: e.target.value })}>
                  {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Value (R)">
                <input type="number" className={inputCls} value={lead.value} onChange={(e) => setLead({ ...lead, value: Number(e.target.value) })} />
              </Field>
              <Field label="Follow-up date">
                <input type="date" className={inputCls} value={lead.follow_up_date || ""} onChange={(e) => setLead({ ...lead, follow_up_date: e.target.value || null })} />
              </Field>
              <Field label="Temperature">
                <select className={inputCls} value={lead.temperature} onChange={(e) => setLead({ ...lead, temperature: e.target.value })}>
                  {LEAD_TEMPERATURES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Notes">
                <textarea rows={4} className={inputCls} value={lead.notes || ""} onChange={(e) => setLead({ ...lead, notes: e.target.value })} />
              </Field>
            </div>
            <div className="flex justify-end mt-4">
              <button onClick={save} className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground glow-primary">
                <Save className="w-4 h-4" /> Save changes
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="font-semibold mb-3">Add a note</h2>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Spoke with client, follow up next week..."
              className={inputCls}
            />
            <div className="flex justify-end mt-3">
              <button onClick={addNote} className="inline-flex items-center gap-2 rounded-md bg-secondary border border-border px-4 py-2 text-sm font-semibold">
                <Plus className="w-4 h-4" /> Add note
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="font-semibold mb-4">Quick contact</h2>
            <div className="space-y-2 text-sm">
              {lead.email && (
                <a href={`mailto:${lead.email}`} className="flex items-center gap-2 text-muted-foreground hover:text-primary">
                  <Mail className="w-4 h-4" /> {lead.email}
                </a>
              )}
              {lead.phone && (
                <a href={`tel:${lead.phone}`} className="flex items-center gap-2 text-muted-foreground hover:text-primary">
                  <Phone className="w-4 h-4" /> {lead.phone}
                </a>
              )}
              {!lead.email && !lead.phone && <p className="text-muted-foreground text-xs">No contact info yet.</p>}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="font-semibold mb-4">Activity timeline</h2>
            {activities.length === 0 ? (
              <p className="text-xs text-muted-foreground">No activity yet.</p>
            ) : (
              <ol className="space-y-4">
                {activities.map((a) => (
                  <li key={a.id} className="relative pl-5">
                    <span className="absolute left-0 top-1.5 w-2 h-2 rounded-full bg-primary" />
                    <p className="text-sm">{a.description}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(a.created_at).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-md bg-input border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
