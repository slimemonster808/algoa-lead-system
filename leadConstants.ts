export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Quoted",
  "Follow-up",
  "Won",
  "Lost",
] as const;

export const LEAD_SOURCES = [
  "Website",
  "Referral",
  "WhatsApp",
  "Facebook",
  "Instagram",
  "Google",
  "Walk-in",
  "Other",
] as const;

export const LEAD_TEMPERATURES = ["Hot", "Warm", "Cold"] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type LeadTemperature = (typeof LEAD_TEMPERATURES)[number];

export const statusColor = (s: string) => {
  switch (s) {
    case "New":
      return "bg-primary/15 text-primary border border-primary/30";
    case "Contacted":
      return "bg-blue-500/10 text-blue-300 border border-blue-500/30";
    case "Quoted":
      return "bg-yellow-500/10 text-yellow-300 border border-yellow-500/30";
    case "Follow-up":
      return "bg-purple-500/10 text-purple-300 border border-purple-500/30";
    case "Won":
      return "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30";
    case "Lost":
      return "bg-red-500/10 text-red-300 border border-red-500/30";
    default:
      return "bg-muted text-muted-foreground border border-border";
  }
};

export const tempColor = (t: string) => {
  if (t === "Hot") return "text-red-400";
  if (t === "Warm") return "text-yellow-400";
  return "text-blue-400";
};
