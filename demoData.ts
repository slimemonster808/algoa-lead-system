import { supabase } from "@/integrations/supabase/client";

export async function loadDemoData(userId: string) {
  const today = new Date();
  const d = (offset: number) => {
    const x = new Date(today);
    x.setDate(x.getDate() + offset);
    return x.toISOString().slice(0, 10);
  };

  const demos = [
    { business_name: "Bayside Plumbing", contact_person: "Sipho Dlamini", email: "sipho@bayside.co.za", phone: "+27 82 555 1101", source: "Website", service: "Geyser install", status: "New", value: 4500, follow_up_date: d(0), temperature: "Hot", notes: "Quoted via website form. Wants weekend booking." },
    { business_name: "Coastal Coffee Co.", contact_person: "Lisa Botha", email: "lisa@coastal.coffee", phone: "+27 71 222 9988", source: "Referral", service: "POS setup", status: "Contacted", value: 12000, follow_up_date: d(-1), temperature: "Warm", notes: "Wants pricing breakdown by Friday." },
    { business_name: "PE Detailing", contact_person: "Mark vd Berg", email: "mark@pedetail.co.za", phone: "+27 73 444 5566", source: "Instagram", service: "Monthly service", status: "Quoted", value: 1800, follow_up_date: d(2), temperature: "Warm", notes: "Sent quote on WhatsApp." },
    { business_name: "Garden Route Lodge", contact_person: "Anna Kruger", email: "anna@grlodge.com", phone: "+27 82 999 4321", source: "Google", service: "Website", status: "Won", value: 28000, follow_up_date: null, temperature: "Hot", notes: "Deposit paid. Kicking off Monday." },
    { business_name: "Algoa Builders", contact_person: "Themba N.", email: "themba@algoabuild.co.za", phone: "+27 84 121 7777", source: "WhatsApp", service: "CRM setup", status: "Follow-up", value: 9500, follow_up_date: d(0), temperature: "Hot", notes: "Needs a demo today." },
    { business_name: "Sunrise Bakery", contact_person: "Fatima Patel", email: "fatima@sunrise.co.za", phone: "+27 76 800 1234", source: "Walk-in", service: "Online ordering", status: "Lost", value: 0, follow_up_date: null, temperature: "Cold", notes: "Went with a competitor." },
    { business_name: "Eastern Cape Tours", contact_person: "Brian P.", email: "brian@ectours.co.za", phone: "+27 79 313 2244", source: "Facebook", service: "Booking system", status: "New", value: 15000, follow_up_date: d(1), temperature: "Warm", notes: "Initial enquiry from FB ad." },
  ];

  const rows = demos.map((d) => ({ ...d, user_id: userId }));
  const { data, error } = await supabase.from("leads").insert(rows).select("id");
  if (error) throw error;

  if (data?.length) {
    const acts = data.map((r) => ({
      user_id: userId,
      lead_id: r.id,
      type: "created",
      description: "Lead created (demo data)",
    }));
    await supabase.from("lead_activities").insert(acts);
  }
}

export async function clearDemoData(userId: string) {
  // Clears ALL the user's leads — used for reset
  const { error } = await supabase.from("leads").delete().eq("user_id", userId);
  if (error) throw error;
}
