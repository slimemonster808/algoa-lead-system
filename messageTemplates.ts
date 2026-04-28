type Lead = {
  business_name: string;
  contact_person: string | null;
  service: string | null;
  value: number | null;
};

type Profile = {
  business_name: string | null;
  owner_name: string | null;
  default_cta: string | null;
  message_tone: string | null;
};

export const MESSAGE_TYPES = [
  { id: "first_followup", label: "First follow-up" },
  { id: "quote_followup", label: "Quote follow-up" },
  { id: "booking_reminder", label: "Booking reminder" },
  { id: "missed_call", label: "Missed call reply" },
  { id: "final_followup", label: "Final follow-up" },
  { id: "thank_you", label: "Thank-you message" },
] as const;

export type MessageType = (typeof MESSAGE_TYPES)[number]["id"];

export function generateMessage(type: MessageType, lead: Lead, profile: Profile) {
  const name = lead.contact_person?.split(" ")[0] || "there";
  const biz = profile.business_name || "our team";
  const owner = profile.owner_name || biz;
  const cta = profile.default_cta || "Let me know if you'd like to chat.";
  const service = lead.service || "your enquiry";
  const tone = (profile.message_tone || "Professional").toLowerCase();

  const greet =
    tone === "friendly" ? `Hey ${name}!` : tone === "direct" ? `${name},` : `Hi ${name},`;
  const sign =
    tone === "friendly" ? `Cheers,\n${owner}` : tone === "direct" ? `— ${owner}` : `Kind regards,\n${owner} (${biz})`;

  switch (type) {
    case "first_followup":
      return `${greet}\n\nThanks for getting in touch about ${service}. Just checking you got my last message — happy to answer any questions or send more info.\n\n${cta}\n\n${sign}`;
    case "quote_followup":
      return `${greet}\n\nFollowing up on the quote I sent through for ${service}. Did everything make sense, or is there anything you'd like me to adjust?\n\n${cta}\n\n${sign}`;
    case "booking_reminder":
      return `${greet}\n\nQuick reminder about your upcoming booking with ${biz} for ${service}. Let me know if anything changes on your side.\n\n${sign}`;
    case "missed_call":
      return `${greet}\n\nSorry I missed your call — I was on another job. Best to reply here on WhatsApp and I'll get back to you fast.\n\n${sign}`;
    case "final_followup":
      return `${greet}\n\nLast check-in from my side on ${service}. If the timing isn't right just let me know and I'll close the file — no hard feelings. If you'd still like to go ahead, ${cta.toLowerCase()}\n\n${sign}`;
    case "thank_you":
      return `${greet}\n\nJust a quick note to say thank you for choosing ${biz}. It's been a pleasure working with you${lead.value ? "" : ""}. If you know anyone who'd benefit from what we do, a referral means the world.\n\n${sign}`;
  }
}

export function buildWhatsappLink(phone: string, message: string) {
  const cleaned = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}
