import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { Save, Database, Trash2, Loader2 } from "lucide-react";
import { loadDemoData, clearDemoData } from "@/lib/demoData";

export const Route = createFileRoute("/app/settings")({
  component: SettingsPage,
});

type Profile = {
  business_name: string;
  owner_name: string;
  email: string;
  phone: string;
  default_cta: string;
  message_tone: string;
};

const empty: Profile = {
  business_name: "",
  owner_name: "",
  email: "",
  phone: "",
  default_cta: "",
  message_tone: "Professional",
};

function SettingsPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("business_name,owner_name,email,phone,default_cta,message_tone")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setProfile({
            business_name: data.business_name ?? "",
            owner_name: data.owner_name ?? "",
            email: data.email ?? "",
            phone: data.phone ?? "",
            default_cta: data.default_cta ?? "",
            message_tone: data.message_tone ?? "Professional",
          });
        }
        setLoading(false);
      });
  }, [user]);

  const save = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").upsert({ id: user.id, ...profile });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Settings saved");
  };

  const handleLoadDemo = async () => {
    if (!user) return;
    setDemoBusy(true);
    try {
      await loadDemoData(user.id);
      toast.success("Demo data loaded");
    } catch (e) {
      toast.error((e as Error).message);
    }
    setDemoBusy(false);
  };

  const handleClearDemo = async () => {
    if (!user) return;
    if (!confirm("This will delete ALL of your leads. Continue?")) return;
    setDemoBusy(true);
    try {
      await clearDemoData(user.id);
      toast.success("All leads cleared");
    } catch (e) {
      toast.error((e as Error).message);
    }
    setDemoBusy(false);
  };

  if (loading) return <div className="h-64 rounded-xl border border-border bg-card animate-pulse" />;

  return (
    <div className="max-w-3xl">
      <p className="text-xs uppercase tracking-widest text-primary mb-2">Settings</p>
      <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-8">Your business</h1>

      <div className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Business name">
            <input className={inputCls} value={profile.business_name} onChange={(e) => setProfile({ ...profile, business_name: e.target.value })} />
          </Field>
          <Field label="Owner name">
            <input className={inputCls} value={profile.owner_name} onChange={(e) => setProfile({ ...profile, owner_name: e.target.value })} />
          </Field>
          <Field label="Email">
            <input className={inputCls} value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
          </Field>
          <Field label="Phone">
            <input className={inputCls} value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
          </Field>
          <Field label="Default call-to-action">
            <input className={inputCls} value={profile.default_cta} onChange={(e) => setProfile({ ...profile, default_cta: e.target.value })} placeholder="Book a free consultation" />
          </Field>
          <Field label="Message tone">
            <select className={inputCls} value={profile.message_tone} onChange={(e) => setProfile({ ...profile, message_tone: e.target.value })}>
              <option>Professional</option>
              <option>Friendly</option>
              <option>Direct</option>
            </select>
          </Field>
        </div>
        <div className="flex justify-end">
          <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground glow-primary disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save settings
          </button>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card p-6">
        <h2 className="font-semibold mb-1">Demo data</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Load a sample pipeline to explore the system, or clear ALL of your leads to start fresh.
        </p>
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={handleLoadDemo}
            disabled={demoBusy}
            className="inline-flex items-center gap-2 rounded-md bg-primary/10 border border-primary/30 text-primary px-4 py-2 text-sm font-semibold disabled:opacity-60"
          >
            <Database className="w-4 h-4" /> Load Demo Data
          </button>
          <button
            onClick={handleClearDemo}
            disabled={demoBusy}
            className="inline-flex items-center gap-2 rounded-md border border-destructive/40 text-destructive px-4 py-2 text-sm font-semibold disabled:opacity-60"
          >
            <Trash2 className="w-4 h-4" /> Clear All Leads
          </button>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-primary/30 bg-gradient-to-br from-primary/10 to-card p-6">
        <h2 className="font-semibold mb-1">Need Help?</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Upgrade to <span className="text-primary font-semibold">$5/month support</span> for help and updates.
        </p>
        <a
          href="https://algoatech.com"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground glow-primary"
        >
          Contact Support
        </a>
      </div>
    </div>
  );
}

const inputCls = "w-full rounded-md bg-input border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
