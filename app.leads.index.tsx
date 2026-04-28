import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { LEAD_SOURCES, LEAD_STATUSES, statusColor, tempColor } from "@/lib/leadConstants";
import { toast } from "sonner";
import { Download, Plus, Search, Trash2, Flame } from "lucide-react";

export const Route = createFileRoute("/app/leads/")({
  component: LeadsPage,
});

type Lead = {
  id: string;
  business_name: string;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  source: string | null;
  status: string;
  value: number;
  temperature: string;
  follow_up_date: string | null;
};

function LeadsPage() {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [source, setSource] = useState("All");

  const fetchLeads = async () => {
    const { data } = await supabase
      .from("leads")
      .select("id,business_name,contact_person,email,phone,source,status,value,temperature,follow_up_date")
      .order("created_at", { ascending: false });
    setLeads((data as Lead[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    if (user) fetchLeads();
  }, [user]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return leads.filter((l) => {
      if (status !== "All" && l.status !== status) return false;
      if (source !== "All" && l.source !== source) return false;
      if (!s) return true;
      return (
        l.business_name.toLowerCase().includes(s) ||
        (l.contact_person || "").toLowerCase().includes(s) ||
        (l.email || "").toLowerCase().includes(s) ||
        (l.phone || "").toLowerCase().includes(s)
      );
    });
  }, [leads, q, status, source]);

  const updateStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase.from("leads").update({ status: newStatus }).eq("id", id);
    if (error) return toast.error(error.message);
    if (user) {
      await supabase.from("lead_activities").insert({
        user_id: user.id,
        lead_id: id,
        type: "status_change",
        description: `Status changed to ${newStatus}`,
      });
    }
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l)));
  };

  const deleteLead = async (id: string) => {
    if (!confirm("Delete this lead permanently?")) return;
    const { error } = await supabase.from("leads").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setLeads((prev) => prev.filter((l) => l.id !== id));
    toast.success("Lead deleted");
  };

  const exportCsv = () => {
    const header = ["Business", "Contact", "Email", "Phone", "Source", "Status", "Value", "Temperature", "Follow-up"];
    const rows = filtered.map((l) => [
      l.business_name,
      l.contact_person || "",
      l.email || "",
      l.phone || "",
      l.source || "",
      l.status,
      String(l.value),
      l.temperature,
      l.follow_up_date || "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-widest text-primary mb-2">Leads</p>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">All leads</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-secondary px-3 py-2 text-sm font-semibold hover:bg-secondary/70"
          >
            <Download className="w-4 h-4" /> CSV
          </button>
          <Link
            to="/app/leads/new"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground glow-primary"
          >
            <Plus className="w-4 h-4" /> Add Lead
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-4 mb-4 grid md:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, phone…"
            className="w-full pl-9 pr-3 py-2 rounded-md bg-input border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full px-3 py-2 rounded-md bg-input border border-border text-sm"
        >
          <option>All</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className="w-full px-3 py-2 rounded-md bg-input border border-border text-sm"
        >
          <option>All</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="h-64 rounded-xl border border-border bg-card animate-pulse" />
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
          <p className="text-muted-foreground">
            {leads.length === 0 ? "No leads yet. Add your first one." : "No leads match your filters."}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="text-left px-4 py-3">Business</th>
                  <th className="text-left px-4 py-3 hidden md:table-cell">Contact</th>
                  <th className="text-left px-4 py-3 hidden lg:table-cell">Source</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-right px-4 py-3">Value</th>
                  <th className="text-center px-4 py-3 hidden md:table-cell">Temp</th>
                  <th className="text-right px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-secondary/30">
                    <td className="px-4 py-3">
                      <Link to="/app/leads/$leadId" params={{ leadId: l.id }} className="font-medium hover:text-primary">
                        {l.business_name}
                      </Link>
                      <p className="text-xs text-muted-foreground md:hidden">{l.contact_person}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">
                      {l.contact_person || "—"}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">
                      {l.source || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={l.status}
                        onChange={(e) => updateStatus(l.id, e.target.value)}
                        className={`text-[10px] font-semibold px-2 py-1 rounded-full bg-transparent ${statusColor(l.status)} cursor-pointer`}
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} className="bg-background text-foreground">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      R {Number(l.value).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-center">
                      <Flame className={`w-4 h-4 mx-auto ${tempColor(l.temperature)}`} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteLead(l.id)}
                        className="text-muted-foreground hover:text-destructive p-1"
                        aria-label="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
