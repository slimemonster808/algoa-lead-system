import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { MESSAGE_TYPES, type MessageType, generateMessage, buildWhatsappLink } from "@/lib/messageTemplates";
import { Copy, MessageSquare } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/messages")({
  component: MessageGenerator,
});

type Lead = {
  id: string;
  business_name: string;
  contact_person: string | null;
  phone: string | null;
  service: string | null;
  value: number;
};

type Profile = {
  business_name: string | null;
  owner_name: string | null;
  default_cta: string | null;
  message_tone: string | null;
};

function MessageGenerator() {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [profile, setProfile] = useState<Profile>({ business_name: "", owner_name: "", default_cta: "", message_tone: "Professional" });
  const [leadId, setLeadId] = useState<string>("");
  const [type, setType] = useState<MessageType>("first_followup");

  useEffect(() => {
    if (!user) return;
    supabase
      .from("leads")
      .select("id,business_name,contact_person,phone,service,value")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        const ls = (data as Lead[]) || [];
        setLeads(ls);
        if (ls[0]) setLeadId(ls[0].id);
      });
    supabase.from("profiles").select("business_name,owner_name,default_cta,message_tone").eq("id", user.id).maybeSingle()
      .then(({ data }) => { if (data) setProfile(data as Profile); });
  }, [user]);

  const lead = useMemo(() => leads.find((l) => l.id === leadId), [leads, leadId]);
  const message = useMemo(() => {
    if (!lead) return "";
    return generateMessage(type, lead, profile);
  }, [lead, type, profile]);

  const copy = async () => {
    await navigator.clipboard.writeText(message);
    toast.success("Copied to clipboard");
  };

  return (
    <div className="max-w-4xl">
      <p className="text-xs uppercase tracking-widest text-primary mb-2">Messages</p>
      <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-8">Message generator</h1>

      {leads.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
          <p className="text-muted-foreground">Add a lead first to generate messages.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Select lead</label>
              <select value={leadId} onChange={(e) => setLeadId(e.target.value)} className={inputCls}>
                {leads.map((l) => (
                  <option key={l.id} value={l.id}>{l.business_name} — {l.contact_person || "—"}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Message type</label>
              <select value={type} onChange={(e) => setType(e.target.value as MessageType)} className={inputCls}>
                {MESSAGE_TYPES.map((m) => (<option key={m.id} value={m.id}>{m.label}</option>))}
              </select>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Tip: Tone and signature come from your <span className="text-primary">Settings</span>.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 flex flex-col">
            <h2 className="font-semibold mb-3">Preview</h2>
            <div className="flex-1 rounded-lg bg-input border border-border p-4 text-sm whitespace-pre-wrap min-h-[220px]">
              {message}
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={copy} className="flex-1 inline-flex items-center justify-center gap-2 rounded-md border border-border bg-secondary px-4 py-2 text-sm font-semibold">
                <Copy className="w-4 h-4" /> Copy
              </button>
              {lead?.phone ? (
                <a
                  href={buildWhatsappLink(lead.phone, message)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold glow-primary"
                >
                  <MessageSquare className="w-4 h-4" /> Send via WhatsApp
                </a>
              ) : (
                <span className="flex-1 text-center text-xs text-muted-foreground py-2">No phone number on this lead.</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inputCls = "mt-1 w-full rounded-md bg-input border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
