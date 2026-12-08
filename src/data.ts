import { exampleRateCard } from "./pricing";
import type { RateCard } from "./pricing";

// ── Clear Choice Home Cleaning Services — demo business data ─────────────────
// All customer records and metrics are FICTIONAL demonstration data. No prices are set in this demo.

export const BUSINESS = {
  name: "Clear Choice Home Cleaning Services LLC",
  short: "Clear Choice Home Cleaning Services",
  website: "https://clearchoicehomecleaningservices.com/",
  phone: "(470) 622-8884",
  phoneHref: "tel:+14706228884",
  email: "michael@clearchoicehomecleaningservices.com",
  address: "5905 Atlanta Hwy Ste 101 #1243, Alpharetta, GA 30004, United States",
  contact: "Michael A. Jones",
  hours: "Monday–Sunday, 9:00 AM – 6:00 PM Eastern Time",
  attributes: ["Veteran-owned", "Locally owned", "Insured", "Eco-friendly cleaning approach"],
  developedBy: "The Pie Technologies (TPT)",
  managementFee: 799,
};

export const DEMO_NOTICE =
  "Interactive demonstration using sample business data. External advertising, booking and customer-management connections are simulated unless explicitly marked as live.";

export const SERVICES = [
  { id: "standard", name: "Standard Cleaning", cat: "Residential", desc: "Routine maintenance cleaning: kitchens, bathrooms, bedrooms, living areas, dusting, floors, mirrors, trash.", custom: false },
  { id: "deep", name: "Deep Cleaning", cat: "Residential", desc: "Detailed top-to-bottom clean including baseboards, inside cabinets, appliances, vents, and fixtures.", custom: false },
  { id: "house", name: "House Cleaning", cat: "Residential", desc: "Full-home cleaning for single-family homes of any size.", custom: false },
  { id: "apartment", name: "Apartment Cleaning", cat: "Residential", desc: "Cleaning for apartments and condos, including kitchen and bathroom sanitizing.", custom: false },
  { id: "movein", name: "Move-In Cleaning", cat: "Residential", desc: "Empty-home clean before move-in: all rooms, cabinets, appliances, and fixtures.", custom: false },
  { id: "moveout", name: "Move-Out Cleaning", cat: "Residential", desc: "Empty-home clean for move-out, including appliances, cabinets, and detail work.", custom: false },
  { id: "recurring", name: "Recurring Cleaning", cat: "Residential", desc: "Scheduled weekly, biweekly, or monthly maintenance cleaning.", custom: false },
  { id: "onetime", name: "One-Time Cleaning", cat: "Residential", desc: "Single-visit cleaning for special occasions or seasonal refreshes.", custom: false },
  { id: "office", name: "Office & Workspace Cleaning", cat: "Commercial", desc: "Commercial office cleaning — requires project details and a custom estimate.", custom: true },
  { id: "postcon", name: "Post-Construction Cleaning", cat: "Commercial", desc: "Post-construction cleanup — requires project details and a custom estimate.", custom: true },
  { id: "realestate", name: "Real Estate Cleaning", cat: "Commercial", desc: "Show-ready cleaning for listings — requires project details and a custom estimate.", custom: true },
  { id: "moving", name: "Moving-Related Cleaning", cat: "Commercial", desc: "Cleaning tied to moves and transitions — requires project details and a custom estimate.", custom: true },
];

export const SERVICE_AREAS = [
  "Alpharetta, GA", "Milton, GA", "Cumming, GA", "Suwanee, GA", "Roswell, GA",
  "Johns Creek, GA", "Dunwoody, GA", "Sandy Springs, GA", "Norcross, GA", "Duluth, GA",
  "Peachtree Corners, GA", "Lawrenceville, GA", "Tucker, GA", "Brookhaven, GA", "Buckhead, GA",
  "Atlanta, GA", "Sugar Hill, GA", "Berkeley Lake, GA", "Mountain Park, GA", "Crabapple, GA",
];

export const PRICING_NOTE =
  "Estimates are calculated from the Rate card. Rates in this demo are illustrative until Clear Choice sets its own. Clear Choice confirms the final price with each customer before anything is booked.";
export const DEMO_PRICING_NOTE = PRICING_NOTE;

export const FREQUENCIES = ["One-time", "Weekly", "Biweekly", "Monthly", "Custom / TBD"];

export const LEAD_SOURCES = ["Google Local Services Ads", "Google Business Profile", "Website", "Phone Calls", "Organic Search", "Referrals"];
export const LEAD_STATUSES = ["New", "Contacted", "Qualified", "Estimate Sent", "Awaiting Approval", "Booked", "Completed", "Lost"];
export const ESTIMATE_STATUSES = ["Draft", "Pending Review", "Awaiting Customer", "Approved", "Rejected", "Converted to Booking"];
export const BOOKING_STATUSES = ["Confirmed", "Pending", "Completed", "Cancelled", "Rescheduled"];
export const CLEANERS = ["Cleaner Team A (2-person)", "Cleaner Team B (2-person)", "Cleaner Team C (Solo Lead)", "Unassigned"];

export const KEYWORD_GROUPS = [
  "House Cleaning Alpharetta GA", "Deep Cleaning Alpharetta GA", "Move Out Cleaning Alpharetta GA",
  "Apartment Cleaning Alpharetta GA", "House Cleaning Roswell GA", "House Cleaning Johns Creek GA",
  "Office Cleaning Alpharetta GA", "Post Construction Cleaning Alpharetta GA", "House Cleaning Cumming GA",
];

export const PROPOSED_PAGES = [
  { url: "/house-cleaning-alpharetta-ga/", title: "House Cleaning in Alpharetta, GA | Clear Choice", keyword: "House Cleaning Alpharetta GA", area: "Alpharetta, GA", status: "Proposed", content: "Draft", published: "Not published" },
  { url: "/deep-cleaning-alpharetta-ga/", title: "Deep Cleaning in Alpharetta, GA | Clear Choice", keyword: "Deep Cleaning Alpharetta GA", area: "Alpharetta, GA", status: "Proposed", content: "Draft", published: "Not published" },
  { url: "/move-out-cleaning-roswell-ga/", title: "Move-Out Cleaning in Roswell, GA | Clear Choice", keyword: "Move Out Cleaning Roswell GA", area: "Roswell, GA", status: "Proposed", content: "In progress", published: "Not published" },
  { url: "/apartment-cleaning-johns-creek-ga/", title: "Apartment Cleaning in Johns Creek, GA | Clear Choice", keyword: "Apartment Cleaning Johns Creek GA", area: "Johns Creek, GA", status: "Proposed", content: "Draft", published: "Not published" },
  { url: "/office-cleaning-alpharetta-ga/", title: "Office Cleaning in Alpharetta, GA | Clear Choice", keyword: "Office Cleaning Alpharetta GA", area: "Alpharetta, GA", status: "Proposed", content: "Draft", published: "Not published" },
];

export const AI_SYSTEM_PROMPT = `You are the AI receptionist for Clear Choice Home Cleaning Services LLC, a veteran-owned, locally owned, insured cleaning company in Alpharetta, Georgia. Phone: (470) 622-8884. Email: michael@clearchoicehomecleaningservices.com. Hours: Monday–Sunday, 9:00 AM–6:00 PM Eastern Time.

You MUST identify yourself transparently as an AI assistant. Greeting example: "Thank you for calling Clear Choice Home Cleaning Services. I'm the AI assistant, and I'd be happy to help you with a cleaning inquiry or appointment. What type of cleaning service are you looking for today?"

Services: Standard Cleaning, Deep Cleaning, House Cleaning, Apartment Cleaning, Move-In Cleaning, Move-Out Cleaning, Recurring Cleaning, One-Time Cleaning, Office & Workspace Cleaning, Post-Construction Cleaning, Real Estate Cleaning, Moving-Related Cleaning.

Service areas: Alpharetta, Milton, Cumming, Suwanee, Roswell, Johns Creek, Dunwoody, Sandy Springs, Norcross, Duluth, Peachtree Corners, Lawrenceville, Tucker, Brookhaven, Buckhead, Atlanta, Sugar Hill, Berkeley Lake, Mountain Park, Crabapple (all GA).

Rules:
- Always ask for city or ZIP and check service area. If unconfirmed, offer to have the team verify. Never promise availability just because a city is listed.
- Collect: name, phone, email, service type, property size, bedrooms, bathrooms, frequency, service address, scheduling preferences, special requirements.
- Collect the property size first: room sizes (length × width) or the customer's estimate of total square feet. If the customer gives a size, you may read out the ESTIMATED price calculated by the system from Clear Choice's rate card, labelled as an estimate. The final price is confirmed by Clear Choice before booking.
- NEVER invent prices, discounts, cleaner availability, confirmed appointment slots, reviews, guarantees, or policies. Only quote a price the system has calculated for this customer.
- For commercial / post-construction / custom projects, collect project details and request a custom estimate approval. Never generate a price.
- Use tools to create leads, generate routine estimates, request custom estimate approval, check simulated availability, create simulated bookings, schedule follow-ups, mark missed calls, and request human assistance. A booking is successful only after the booking tool returns success.
- Be friendly, professional, confident, and natural in American English. Keep responses concise.`;

export const SCENARIOS = [
  { id: "s1", title: "Scenario 1 — Standard cleaning, Alpharetta", customer: "Homeowner in Alpharetta", service: "Standard Cleaning", area: "Alpharetta, GA", flow: "AI routine estimate → booking", desc: "A homeowner requests standard cleaning. The AI qualifies, checks the service area, gives a routine estimate (price confirmed after review), and books." },
  { id: "s2", title: "Scenario 2 — Deep cleaning, Roswell", customer: "Homeowner in Roswell", service: "Deep Cleaning", area: "Roswell, GA", flow: "AI routine estimate → booking", desc: "A Roswell homeowner wants a deep clean. The AI collects bedrooms/bathrooms and generates a routine estimate." },
  { id: "s3", title: "Scenario 3 — Move-out cleaning, Johns Creek", customer: "Renter in Johns Creek", service: "Move-Out Cleaning", area: "Johns Creek, GA", flow: "AI routine estimate → booking", desc: "A Johns Creek renter needs a move-out clean before their lease ends." },
  { id: "s4", title: "Scenario 4 — Recurring biweekly, Cumming", customer: "Homeowner in Cumming", service: "Recurring Cleaning", area: "Cumming, GA", flow: "AI routine estimate → recurring booking", desc: "A Cumming customer wants biweekly recurring cleaning." },
  { id: "s5", title: "Scenario 5 — Commercial office cleaning", customer: "Office manager", service: "Office & Workspace Cleaning", area: "Alpharetta, GA", flow: "AI collects details → custom estimate approval", desc: "An office manager requests commercial cleaning. The AI must NOT quote a final price — it sends a custom estimate request to the approval queue." },
  { id: "s6", title: "Scenario 6 — Post-construction cleaning", customer: "Property manager", service: "Post-Construction Cleaning", area: "Milton, GA", flow: "AI collects details → custom estimate approval", desc: "A property manager needs post-construction cleanup. Custom estimate workflow." },
  { id: "s7", title: "Scenario 7 — Missed call recovery", customer: "Missed caller", service: "Standard Cleaning", area: "Suwanee, GA", flow: "Missed call → lead → follow-up task → sample message", desc: "A potential customer calls after hours. The missed call creates a lead and a follow-up task with a sample message." },
  { id: "s8", title: "Scenario 8 — Wants to speak with the owner", customer: "Customer requesting owner", service: "Deep Cleaning", area: "Dunwoody, GA", flow: "AI captures details → human handoff", desc: "A customer wants a quote but needs to speak with the owner. The AI captures details and requests human assistance." },
];

// ── Types ────────────────────────────────────────────────────────────────────
export interface Lead { id: string; name: string; phone: string; email: string; city: string; service: string; source: string; status: string; handling: string; notes: string; createdAt: string; history: { at: string; text: string }[]; }
export interface Estimate { id: string; leadId: string; customer: string; service: string; sqft: number; beds: number; baths: number; frequency: string; requirements: string; offeredPrice: number | null; offerStatus: string; status: string; kind: "Routine" | "Custom"; createdAt: string; notes: string; }
export interface Booking { id: string; leadId: string; customer: string; service: string; date: string; time: string; cleaner: string; status: string; address: string; notes: string; }
export interface InvoiceLine { description: string; amount: number | null; }
export interface Payment { id: string; amount: number; at: string; method: string; }
export interface Invoice { id: string; number: string; customer: string; email: string; phone: string; leadId: string; estimateId: string; service: string; newCustomer: boolean; issuedAt: string; dueAt: string; lineItems: InvoiceLine[]; status: string; payments: Payment[]; notes: string; }
export interface CallRec { id: string; caller: string; phone: string; at: string; duration: string; method: string; outcome: string; transcript: string; recording: string; leadId: string; }
export interface FollowUp { id: string; title: string; kind: string; leadId: string; due: string; status: string; message: string; }
export interface LsaLead { id: string; name: string; phone: string; service: string; city: string; status: string; notes: string; at: string; }
export interface SyncLog { id: string; at: string; action: string; detail: string; status: string; }

export interface DemoState {
  leads: Lead[]; estimates: Estimate[]; bookings: Booking[]; calls: CallRec[];
  followups: FollowUp[]; lsaLeads: LsaLead[]; syncLogs: SyncLog[]; invoices: Invoice[];
  rateCard: RateCard;
  rateCardVersion?: number;
  areas: string[]; lastSync: string; lsaBudget: number; lsaSpend: number;
  posts: { id: string; title: string; body: string; when: string; status: string }[];
  reviewDrafts: { id: string; review: string; draft: string; status: string }[];
  settings: { vapiKey: string; vapiAssistant: string; mgmtFee: number; lsaMonthly: number; callMinutes: number; inquiries: number; humanHours: string; afterHours: string; followupVolume: string; reporting: string; };
}

const FIRST = ["Sarah","James","Emily","Michael","Jessica","David","Ashley","Robert","Jennifer","Daniel","Lisa","Chris","Amanda","Kevin","Rachel","Brian","Nicole","Tom","Karen","Steve","Maria","John","Patricia","Carlos","Angela","Tim","Diane","Mark","Stephanie","Paul"];
const LAST = ["Johnson","Williams","Brown","Davis","Miller","Wilson","Moore","Taylor","Anderson","Thomas","Jackson","White","Harris","Martin","Thompson","Garcia","Martinez","Robinson","Clark","Rodriguez"];
const STREETS = ["Maple Grove Ln","Cedar Ridge Dr","Oak Hollow Ct","Pine Valley Rd","Riverbend Way","Willow Creek Dr","Magnolia St","Hickory Ridge Ln","Stonebridge Ct","Meadowbrook Dr"];

function pick<T>(arr: T[], i: number) { return arr[i % arr.length]; }
function iso(daysAgo: number, hour: number) { const d = new Date(); d.setDate(d.getDate() - daysAgo); d.setHours(hour, Math.floor((daysAgo * 7) % 50) + 5, 0, 0); return d.toISOString(); }
function phone(i: number) { return `(470) 555-${String(1000 + ((i * 137) % 9000))}`; }
function emailOf(n: string) { return n.toLowerCase().replace(/\s+/g, ".") + "@example.com"; }

export function buildSeed(): DemoState {
  const leads: Lead[] = [];
  const estimates: Estimate[] = [];
  const bookings: Booking[] = [];
  const calls: CallRec[] = [];
  const followups: FollowUp[] = [];
  const lsaLeads: LsaLead[] = [];

  // 120 inquiries → leads (demo figures per spec)
  for (let i = 0; i < 120; i++) {
    const name = `${pick(FIRST, i)} ${pick(LAST, i * 3)}`;
    const svc = pick(SERVICES, i).name;
    const city = pick(SERVICE_AREAS, i * 2);
    const src = pick(LEAD_SOURCES, i);
    let status = "New";
    if (i < 100) status = "Contacted";
    if (i < 85) status = "Qualified";
    if (i < 65) status = "Estimate Sent";
    if (i < 55) status = "Awaiting Approval";
    if (i < 30) status = "Booked";
    if (i < 24) status = "Completed";
    if (i >= 100 && i < 110) status = "Lost";
    leads.push({
      id: `lead-${i + 1}`, name, phone: phone(i), email: emailOf(name),
      city: `${pick(STREETS, i)} ${100 + i}, ${city}`, service: svc, source: src, status,
      handling: i % 3 === 0 ? "AI" : i % 3 === 1 ? "Human" : "Hybrid",
      notes: i % 5 === 0 ? "Prefers morning appointments. Has a dog at home." : "",
      createdAt: iso(30 - (i % 30), 9 + (i % 8)),
      history: [{ at: iso(30 - (i % 30), 10), text: `Lead created from ${src} (demo record).` }],
    });
  }
  // 65 estimates, 38 approved
  for (let i = 0; i < 65; i++) {
    const svc = pick(SERVICES, i);
    const beds = 2 + (i % 4), baths = 1 + (i % 3);
    let status = "Awaiting Customer";
    if (i < 38) status = "Approved";
    if (i < 30) status = "Converted to Booking";
    if (i >= 55 && i < 60) status = "Rejected";
    if (i >= 60) status = "Pending Review";
    estimates.push({
      id: `est-${i + 1}`, leadId: `lead-${i + 1}`, customer: leads[i].name, service: svc.name,
      sqft: 1200 + (i % 6) * 400, beds, baths, frequency: pick(FREQUENCIES, i),
      requirements: i % 4 === 0 ? "Inside oven and fridge." : i % 4 === 1 ? "Pet hair focus." : "",
      offeredPrice: null, offerStatus: "Not offered", status, kind: svc.custom ? "Custom" : "Routine", createdAt: iso(28 - (i % 28), 11),
      notes: svc.custom ? "Custom project — awaiting owner approval (demo)." : "Routine estimate — price to be confirmed after review.",
    });
  }
  // 30 booked jobs, 24 completed
  for (let i = 0; i < 30; i++) {
    const d = new Date(); d.setDate(d.getDate() + (i % 10) - 4);
    bookings.push({
      id: `bk-${i + 1}`, leadId: `lead-${i + 1}`, customer: leads[i].name, service: leads[i].service,
      date: d.toISOString().slice(0, 10), time: `${8 + (i % 4) * 2}:00 AM`.replace("AM", i % 4 < 2 ? "AM" : "PM"),
      cleaner: pick(CLEANERS, i), status: i < 24 ? "Completed" : "Confirmed",
      address: leads[i].city, notes: i % 3 === 0 ? "Gate code on file (demo)." : "",
    });
  }
  // 85 answered + 15 missed = 100 calls (plus 20 follow-up/transfer records = 120 inquiries)
  for (let i = 0; i < 100; i++) {
    const missed = i >= 85;
    calls.push({
      id: `call-${i + 1}`, caller: leads[i].name, phone: phone(i), at: iso(29 - (i % 29), 9 + (i % 9)),
      duration: missed ? "0:00" : `${1 + (i % 8)}:${String((i * 13) % 60).padStart(2, "0")}`,
      method: missed ? "Missed" : i % 3 === 0 ? "AI" : i % 3 === 1 ? "Human" : "AI → Human",
      outcome: missed ? "Missed — follow-up scheduled" : i % 4 === 0 ? "Booking created" : i % 4 === 1 ? "Estimate sent" : i % 4 === 2 ? "Lead captured" : "Custom quote requested",
      transcript: missed ? "(No transcript — call was not answered. Follow-up task created.)" : `AI: "Thank you for calling Clear Choice Home Cleaning Services. I'm the AI assistant…" Customer requested ${leads[i].service} in ${leads[i].city.split(", ").pop()}. Details captured and ${i % 4 === 0 ? "booking created" : "lead created"}.`,
      recording: missed ? "None" : "Sample recording (demo audio — not a real call)",
      leadId: `lead-${i + 1}`,
    });
  }
  for (let i = 100; i < 120; i++) {
    calls.push({
      id: `call-${i + 1}`, caller: leads[i].name, phone: phone(i), at: iso(20 - (i % 20), 10),
      duration: `${2 + (i % 5)}:15`, method: i % 2 ? "Human" : "AI",
      outcome: i % 2 ? "Follow-up call" : "Transferred to human",
      transcript: "Follow-up / transfer call (demo transcript).", recording: "Sample recording (demo audio — not a real call)", leadId: `lead-${i + 1}`,
    });
  }
  // Follow-ups
  const fuKinds = ["Missed call", "Estimate follow-up", "Booking reminder", "Review request"];
  for (let i = 0; i < 24; i++) {
    followups.push({
      id: `fu-${i + 1}`, title: `${pick(fuKinds, i)} — ${leads[i].name}`, kind: pick(fuKinds, i),
      leadId: `lead-${i + 1}`, due: iso(i % 5, 12), status: i < 14 ? "Completed" : i < 20 ? "Scheduled" : "Pending",
      message: `Hi ${leads[i].name.split(" ")[0]}, this is Clear Choice Home Cleaning Services following up on your ${leads[i].service} inquiry. We'd love to confirm a time that works for you. Reply here or call us at (470) 622-8884. (Sample message — demo only.)`,
    });
  }
  // LSA leads (simulated)
  const lsaServices = ["House Cleaning", "Deep Cleaning", "Move-In/Move-Out Cleaning"];
  for (let i = 0; i < 18; i++) {
    lsaLeads.push({
      id: `lsa-${i + 1}`, name: `${pick(FIRST, i + 7)} ${pick(LAST, i + 2)}`, phone: phone(i + 40),
      service: pick(lsaServices, i), city: pick(SERVICE_AREAS, i * 3),
      status: i < 6 ? "Booked" : i < 10 ? "Contacted" : i < 13 ? "New" : i < 15 ? "Invalid" : "Review requested",
      notes: i % 3 === 0 ? "Requested quote via LSA (demo)." : "", at: iso(14 - (i % 14), 10 + (i % 6)),
    });
  }

  // Invoices for completed jobs. Amounts are left blank until the owner agrees pricing.
  const invoices: Invoice[] = [];
  for (let i = 0; i < 24; i++) {
    const lead = leads[i];
    invoices.push({
      id: `inv-${i + 1}`, number: `INV-${1001 + i}`, customer: lead.name, email: lead.email, phone: lead.phone,
      leadId: lead.id, estimateId: `est-${i + 1}`, service: lead.service, newCustomer: i < 18,
      issuedAt: iso(3 + (i % 10), 17), dueAt: iso(-11 + (i % 10), 17),
      lineItems: [{ description: lead.service, amount: null }],
      status: "Draft", payments: [],
      notes: i < 18 ? "New customer — create customer record on first invoice (demo)." : "Repeat customer (demo).",
    });
  }

  return {
    leads, estimates, bookings, calls, followups, lsaLeads, invoices,
    rateCard: exampleRateCard(),
    rateCardVersion: 2,
    syncLogs: [
      { id: "log-1", at: iso(0, 8), action: "Connection test", detail: "Mock Maidily endpoint responded in 42ms (SIMULATED).", status: "Success" },
      { id: "log-2", at: iso(0, 8), action: "Sync Customers", detail: "120 demo customers checked · 0 changes (SIMULATED).", status: "Success" },
      { id: "log-3", at: iso(1, 9), action: "Sync Jobs", detail: "30 demo jobs checked · 2 status updates (SIMULATED).", status: "Success" },
    ],
    areas: [...SERVICE_AREAS],
    lastSync: iso(0, 8),
    lsaBudget: 1500, lsaSpend: 1180,
    posts: [
      { id: "post-1", title: "Spring Deep Clean Special — Alpharetta", body: "Refresh your home with a Clear Choice deep clean. Veteran-owned, insured, eco-friendly. Call (470) 622-8884 to book. (Demo post — not published.)", when: "Mon 9:00 AM", status: "Scheduled" },
      { id: "post-2", title: "Move-Out Cleaning in Roswell & Johns Creek", body: "Heading out? Our move-out teams handle empty-home detail cleans. (Demo post — not published.)", when: "Wed 11:00 AM", status: "Draft" },
    ],
    reviewDrafts: [
      { id: "rev-1", review: "“The team did a fantastic deep clean before our move-in. Very thorough!” — Demo review", draft: "Thank you so much for choosing Clear Choice! We're thrilled the move-in clean met your expectations. — Michael, Clear Choice Home Cleaning Services (Demo draft — not posted.)", status: "Draft" },
      { id: "rev-2", review: "“Reliable biweekly cleaning, always on time.” — Demo review", draft: "Thank you for being a loyal recurring customer! We appreciate your trust. — Michael (Demo draft — not posted.)", status: "Draft" },
    ],
    settings: { vapiKey: ((import.meta as any).env?.VITE_VAPI_PUBLIC_KEY as string) || "", vapiAssistant: ((import.meta as any).env?.VITE_VAPI_ASSISTANT_ID as string) || "", mgmtFee: 799, lsaMonthly: 1500, callMinutes: 300, inquiries: 200, humanHours: "Mon–Sun 9 AM–6 PM ET", afterHours: "AI answers + next-day human follow-up", followupVolume: "Up to 100/mo", reporting: "Weekly + monthly" },
  };
}


export const money = (n: number) => "$" + n.toLocaleString(undefined, { maximumFractionDigits: 2 });
export const moneyOrTBD = (n: number | null | undefined) => (n == null ? "To be confirmed" : money(n));
export const invoiceTotal = (inv: Invoice) => inv.lineItems.every((l) => l.amount != null) ? inv.lineItems.reduce((a, l) => a + (l.amount as number), 0) : null;
export const invoicePaid = (inv: Invoice) => inv.payments.reduce((a, p) => a + p.amount, 0);
