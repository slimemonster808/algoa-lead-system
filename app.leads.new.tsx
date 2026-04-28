import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { LEAD_SOURCES, LEAD_STATUSES, LEAD_TEMPERATURES } from "@/lib/leadConstants";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/app/leads/new")({
  component: NewLeadPage,
});

function NewLeadPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    business_name: "",
    contact_person: "",
    email: "",
    phone: "",
    source: "Website",
    service: "",
    status: "New",
    value: "0",
    follow_up_date: "",
    temperature: "Warm",
    notes: "",
  });

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || busy) return;
    if (!form.business_name.trim()) return toast.error("Business name is required");
    setBusy(true);
    const { data, error } = await supabase
      .from("leads")
      .insert({
        user_id: user.id,
        business_name: form.business_name.trim(),
        contact_person: form.contact_person.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        source: form.source,
        service: form.service.trim(),
        status: form.status,
        value: Number(form.value) || 0,
        follow_up_date: form.follow_up_date || null,
        temperature: form.temperature,
        notes: form.notes.trim(),
      })
      .select("id")
      .single();
    if (error) {
      setBusy(false);
      return toast.error(error.message);
    }
    await supabase.from("lead_activities").insert({
      user_id: user.id,
      lead_id: data.id,
      type: "created",
      description: "Lead created",
    });
    toast.success("Lead added");
    navigate({ to: "/app/leads/$leadId", params: { leadId: data.id } });
  };

  return (
    <div className="max-w-3xl">
      <Link to="/app/leads" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to leads
      </Link>
      <p className="text-xs uppercase tracking-widest text-primary mb-2">New Lead</p>
      <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-8">Add a lead</h1>

      <form onSubmit={submit} className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Business name *">
            <input className={inputCls} value={form.business_name} onChange={(e) => set("business_name", e.target.value)} required />
          </Field>
          <Field label="Contact person">
            <input className={inputCls} value={form.contact_person} onChange={(e) => set("contact_person", e.target.value)} />
          </Field>
          <Field label="Email">
            <input type="email" className={inputCls} value={form.email} onChange={(e) => set("email", e.target.value)} />
          </Field>
          <Field label="Phone">
            <input className={inputCls} value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+27 ..." />
          </Field>
          <Field label="Lead source">
            <select className={inputCls} value={form.source} onChange={(e) => set("source", e.target.value)}>
              {LEAD_SOURCES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Service interested in">
            <input className={inputCls} value={form.service} onChange={(e) => set("service", e.target.value)} />
          </Field>
          <Field label="Status">
            <select className={inputCls} value={form.status} onChange={(e) => set("status", e.target.value)}>
              {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Lead value (R)">
            <input type="number" min="0" className={inputCls} value={form.value} onChange={(e) => set("value", e.target.value)} />
          </Field>
          <Field label="Follow-up date">
            <input type="date" className={inputCls} value={form.follow_up_date} onChange={(e) => set("follow_up_date", e.target.value)} />
          </Field>
          <Field label="Temperature">
            <select className={inputCls} value={form.temperature} onChange={(e) => set("temperature", e.target.value)}>
              {LEAD_TEMPERATURES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Notes">
          <textarea rows={4} className={inputCls} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <Link to="/app/leads" className="px-4 py-2 rounded-md border border-border text-sm">Cancel</Link>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground glow-primary disabled:opacity-60"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />} Save lead
          </button>
        </div>
      </form>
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
