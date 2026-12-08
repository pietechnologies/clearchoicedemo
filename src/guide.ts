// Per-page guide captions shown to the client. Plain demo copy only — no claims of live integrations.
export interface GuideEntry { title: string; explain: string; tryThis: string[]; }

export const GUIDE: Record<string, GuideEntry> = {
  welcome: {
    title: "Welcome to the Clear Choice demo",
    explain: "This is a clickable demo of how Clear Choice Home Cleaning Services could run calls, leads, estimates, bookings and marketing from one platform.",
    tryThis: ["Click “Experience the Live AI Receptionist” to hear the first interaction.", "Or click “Start guided presentation” for a step-by-step walkthrough."],
  },
  overview: {
    title: "Business Overview",
    explain: "Every number here comes from the sample dataset. Creating or changing a lead, estimate or booking updates these figures.",
    tryThis: ["Look at the KPI cards: inquiries, calls, leads, estimates, bookings and revenue.", "Check cost per lead and cost per booked job.", "Open the Pending Estimates list to see what needs approval."],
  },
  receptionist: {
    title: "AI Receptionist",
    explain: "Mode A is the AI receptionist. It identifies itself as an AI assistant, captures customer details and books only after the booking step succeeds. Mode B shows a human receptionist workflow.",
    tryThis: ["Click a Customer Scenario to watch a full call run automatically.", "Or click Start Simulated Call and type as the customer, e.g. “I need a deep cleaning in Roswell.”", "Switch to Mode B to step through the human workflow."],
  },
  calls: {
    title: "Calls & Conversations",
    explain: "Every call is recorded with its handling method, outcome and transcript. Missed calls are included. Sample audio is clearly labelled as demo.",
    tryThis: ["Use the filters to show only Missed calls or only AI-handled calls.", "Click Details on any call to read the transcript."],
  },
  leads: {
    title: "Lead Management",
    explain: "All inquiries move through one pipeline: New → Contacted → Qualified → Estimate Sent → Booked → Completed. Each lead keeps notes and history.",
    tryThis: ["Change a lead's status from the dropdown.", "Click View to add a note or schedule a follow-up.", "Click New Lead to create one yourself."],
  },
  estimates: {
    title: "Estimates & Approvals",
    explain: "Estimates are created first. Clear Choice enters the agreed price after review, then sends the offer. The customer's acceptance or decline is recorded here. No price is generated automatically.",
    tryThis: ["Click New Estimate and create a routine estimate. It has no price until one is agreed.", "Open Review, enter an agreed price and click Preview customer quote.", "Choose Office & Workspace Cleaning to see the custom approval path."],
  },
  bookings: {
    title: "Booking Calendar",
    explain: "Appointments can be viewed by day, week or month. These are demo bookings only and are never sent to a real Maidily account.",
    tryThis: ["Switch between Day, Week and Month views.", "Click an appointment to edit or cancel it.", "Click New Appointment to schedule a demo visit."],
  },
  maidily: {
    title: "Maidily Integration (simulated)",
    explain: "Shows how the platform would sync customers, jobs, schedules and invoices with Maidily. The connection is SIMULATED — no real Maidily account is touched.",
    tryThis: ["Click Test Connection and watch the activity log update.", "Click Check Availability, then Create Demo Booking."],
  },
  lsa: {
    title: "Google Local Services Ads (sample)",
    explain: "Sample campaign data for the three service categories. Live campaigns are not connected. Any budget increase needs written client approval.",
    tryThis: ["Open an LSA lead and mark it Contacted or Booked.", "Try the budget approval workflow and see that the budget does not change until written approval is recorded."],
  },
  gbp: {
    title: "Google Business Profile (demo)",
    explain: "Shows the business profile, service areas, hours, posts and review responses. Nothing is published to Google.",
    tryThis: ["Click Draft response on a review and edit it.", "Create a sample post and see it appear in the calendar."],
  },
  seo: {
    title: "SEO & Website",
    explain: "Keyword groups, proposed location pages and an audit with recommended fixes. All metrics are sample values, not live Google data.",
    tryThis: ["Switch between the four tabs.", "Click Preview on a proposed location page."],
  },
  followups: {
    title: "Follow-up Automation",
    explain: "Automated follow-ups for missed calls, estimates and completed bookings. Messages are drafts only and are not sent.",
    tryThis: ["Click Run this workflow on Missed Call and watch a lead and follow-up appear.", "Click Message on any follow-up to read the draft."],
  },
  reports: {
    title: "Reports & Analytics",
    explain: "Branded sample reports prepared by TPT. Costs are shown two ways: advertising-only, and fully loaded with the $799 monthly management fee.",
    tryThis: ["Change the date range.", "Switch to Acquisition Cost to compare the two cost views.", "Download the CSV or use Print / Save as PDF."],
  },
  calculator: {
    title: "Pricing Calculator",
    explain: "Calculates estimates from the rate card you set. Enter room sizes (for example 12 × 12 ft), add-ons, frequency and city. Rates start blank until Clear Choice agrees them.",
    tryThis: ["Click Load example rates, then add a Deep Cleaning room of 12 × 12 ft to see the price per square foot.", "Pick a city outside the active list to see the service-area check.", "Pick a date to see simulated availability, then create an estimate."],
  },
  invoices: {
    title: "Invoices & Payments",
    explain: "Invoices for new and repeat customers. Line amounts stay “To be confirmed” until the price is agreed. Payments are recorded by hand. Nothing is sent or charged in this demo.",
    tryThis: ["Click New Invoice and tick “New customer” to create a customer record too.", "Open an invoice, enter the agreed amount and mark it as sent.", "Record a payment to see the Revenue Collected figure update on the Overview."],
  },
  compare: {
    title: "Human vs AI Comparison",
    explain: "The same customer scenario handled by AI, a human, and a hybrid. AI handles routine work; humans handle judgment, custom quotes and relationships.",
    tryThis: ["Click Run side-by-side and press Next dimension to reveal each row."],
  },
  settings: {
    title: "Settings & Integrations",
    explain: "Shows which integrations are LIVE, SIMULATED or NOT CONNECTED, and lets you manage service areas and demo data. Only public keys are ever entered here.",
    tryThis: ["Toggle a service area on or off.", "Use Reset Demo Data to restore the sample dataset."],
  },
  agreement: {
    title: "Proposed Service Agreement",
    explain: "The proposed $799/month TPT management fee, kept separate from ad spend, Maidily subscription and third-party costs. This is a proposal, not a signed contract.",
    tryThis: ["Review the cost breakdown table.", "Adjust service limits and save them."],
  },
  presentation: {
    title: "Guided Presentation",
    explain: "Walks through the full customer journey in 15 steps, from first inquiry to reporting. You can exit at any time and explore freely.",
    tryThis: ["Click Start presentation, or pick any step from the list."],
  },
};
