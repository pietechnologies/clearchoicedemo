import { useMemo, useState } from "react";
import { FileBarChart, Printer } from "lucide-react";
import { useStore } from "../store";
import { Card, PageTitle, Stat, SimNote, CsvButton, Badge } from "../components";
import { BUSINESS, money } from "../data";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const RANGES = [{ id: 7, label: "Last 7 days" }, { id: 30, label: "Last 30 days" }, { id: 90, label: "Last 90 days" }, { id: 0, label: "All sample data" }];

export default function Reports() {
  const { state } = useStore();
  const [range, setRange] = useState(0);
  const [kind, setKind] = useState<"weekly" | "monthly">("weekly");
  const [reportTab, setReportTab] = useState<"perf" | "mkt" | "sales" | "acq">("perf");

  const cutoff = range ? Date.now() - range * 86400000 : 0;
  const inR = (iso: string) => !range || new Date(iso).getTime() >= cutoff;

  const m = useMemo(() => {
    const calls = state.calls.filter((c) => inR(c.at));
    const missed = calls.filter((c) => c.method === "Missed").length;
    const answered = calls.length - missed;
    const leads = state.leads.filter((l) => inR(l.createdAt));
    const ests = state.estimates.filter((e) => inR(e.createdAt));
    const approved = ests.filter((e) => e.status === "Approved" || e.status === "Converted to Booking");
    const pending = ests.filter((e) => e.status === "Pending Review" || e.status === "Awaiting Customer").length;
    const bookings = state.bookings.filter((b) => !range || new Date(b.date).getTime() >= cutoff - 86400000 * 0);
    const booked = bookings.length;
    const completed = bookings.filter((b) => b.status === "Completed").length;
    const newCust = leads.filter((l) => l.status === "Completed").length;
    const repeat = Math.max(0, Math.round(newCust * 0.25));
    const revenue = state.invoices.reduce((a, i) => a + i.payments.filter((p) => inR(p.at)).reduce((x, p) => x + p.amount, 0), 0);
    const lsa = state.lsaLeads.filter((l) => inR(l.at));
    const lsaLeads = lsa.length;
    const lsaSpend = state.lsaSpend * (range ? Math.min(1, range / 30) : 1);
    const lost = leads.filter((l) => l.status === "Lost").length;
    const organic = leads.filter((l) => l.source === "Organic Search").length;
    const gbp = leads.filter((l) => l.source === "Google Business Profile").length;
    const web = leads.filter((l) => l.source === "Website").length;
    const fee = BUSINESS.managementFee;
    const cpl = lsaLeads ? lsaSpend / lsaLeads : 0;
    const cplFull = lsaLeads ? (lsaSpend + fee) / lsaLeads : 0;
    const cpbAd = booked ? lsaSpend / booked : 0;
    const cpbFull = booked ? (lsaSpend + fee) / booked : 0;
    const cpcAd = newCust ? lsaSpend / newCust : 0;
    const cpcFull = newCust ? (lsaSpend + fee) / newCust : 0;
    return { calls: calls.length, answered, missed, leads: leads.length, ests: ests.length, approved: approved.length, pending, booked, completed, newCust, repeat, revenue, lsaSpend, lsaLeads, lost, organic, gbp, web, cpl, cplFull, cpbAd, cpbFull, cpcAd, cpcFull, fee, inquiries: leads.length + missed };
  }, [state, range]);

  const rows: string[][] = [
    ["Clear Choice Home Cleaning Services — " + (kind === "weekly" ? "Weekly" : "Monthly") + " Performance Report (SAMPLE DATA)"],
    ["Prepared by The Pie Technologies (TPT)", "Range: " + (RANGES.find((r) => r.id === range)?.label || "")],
    ["Metric", "Value"],
    ["Total calls", String(m.calls)], ["Calls answered", String(m.answered)], ["Missed calls", String(m.missed)],
    ["New leads", String(m.leads)], ["Estimates generated", String(m.ests)], ["Estimates approved", String(m.approved)],
    ["Jobs booked", String(m.booked)], ["Jobs completed", String(m.completed)], ["New paying customers", String(m.newCust)],
    ["Revenue collected (recorded payments)", money(m.revenue)], ["LSA expenditure (sample)", money(Math.round(m.lsaSpend))], ["LSA leads (sample)", String(m.lsaLeads)],
    ["Organic leads", String(m.organic)], ["Google Business Profile leads", String(m.gbp)],
    ["Cost per lead (advertising only)", money(Math.round(m.cpl))], ["Cost per lead (fully loaded, incl. $799 TPT fee)", money(Math.round(m.cplFull))],
    ["Cost per booked job (advertising only)", money(Math.round(m.cpbAd))], ["Cost per booked job (fully loaded)", money(Math.round(m.cpbFull))],
    ["Cost per new paying customer (advertising only)", money(Math.round(m.cpcAd))], ["Cost per new paying customer (fully loaded)", money(Math.round(m.cpcFull))],
    ["NOTE", "All figures are fictional demonstration data. Not actual client results."],
  ];

  const funnel = [
    { name: "Leads", v: m.leads }, { name: "Estimates", v: m.ests }, { name: "Approved", v: m.approved },
    { name: "Booked", v: m.booked }, { name: "Completed", v: m.completed },
  ];
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0) + "%";

  return (
    <div className="fade-in">
      <PageTitle title="Reports & Analytics" sub="Branded sample reports · Clear Choice Home Cleaning Services · Prepared by The Pie Technologies (TPT)" />
      <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-3 mb-4"><span className="text-sm font-semibold text-amber-900">SAMPLE DATA REPORT — all figures are fictional demonstration data, not actual client results.</span></div>

      <div className="flex flex-wrap gap-2 mb-4 items-center">
        <select className="input !w-auto" value={range} onChange={(e) => setRange(+e.target.value)}>{RANGES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select>
        <select className="input !w-auto" value={kind} onChange={(e) => setKind(e.target.value as any)}><option value="weekly">Weekly report</option><option value="monthly">Monthly report</option></select>
        <div className="flex gap-1 ml-auto flex-wrap">
          {([["perf", "Performance"], ["mkt", "Marketing"], ["sales", "Sales"], ["acq", "Acquisition Cost"]] as const).map(([k, l]) => <button key={k} className={`btn ${reportTab === k ? "btn-primary" : "btn-outline"}`} onClick={() => setReportTab(k)}>{l}</button>)}
        </div>
        <CsvButton filename={`clearchoice-${kind}-report-sample.csv`} rows={rows} label="Download CSV" />
        <button className="btn btn-outline" onClick={() => window.print()}><Printer size={14} /> Print / Save as PDF</button>
      </div>

      <div id="report" className="space-y-4">
        <Card>
          <div className="flex flex-wrap justify-between gap-2 border-b border-slate-200 pb-3 mb-3">
            <div><div className="text-lg font-extrabold">Clear Choice Home Cleaning Services</div><div className="text-xs text-slate-500">{BUSINESS.address} · {BUSINESS.phone}</div></div>
            <div className="text-right"><div className="font-bold capitalize">{kind} Performance Report</div><div className="text-xs text-slate-500">Prepared by The Pie Technologies (TPT) · {RANGES.find((r) => r.id === range)?.label}</div><Badge tone="amber">SAMPLE DATA</Badge></div>
          </div>

          {reportTab === "perf" && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <Stat label="Total calls" value={String(m.calls)} />
              <Stat label="Calls answered" value={String(m.answered)} />
              <Stat label="Missed calls" value={String(m.missed)} />
              <Stat label="New leads" value={String(m.leads)} />
              <Stat label="Estimates generated" value={String(m.ests)} />
              <Stat label="Estimates approved" value={String(m.approved)} />
              <Stat label="Jobs booked" value={String(m.booked)} />
              <Stat label="Jobs completed" value={String(m.completed)} />
              <Stat label="New paying customers" value={String(m.newCust)} />
              <Stat label="Revenue collected (recorded)" value={money(m.revenue)} />
            </div>
          )}
          {reportTab === "mkt" && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Stat label="LSA expenditure (sample)" value={money(Math.round(m.lsaSpend))} />
              <Stat label="LSA leads (sample)" value={String(m.lsaLeads)} />
              <Stat label="Organic leads" value={String(m.organic)} />
              <Stat label="GBP leads" value={String(m.gbp)} />
              <Stat label="Website leads" value={String(m.web)} />
              <Stat label="Cost per lead (ad only)" value={money(Math.round(m.cpl))} />
              <Stat label="Total inquiries" value={String(m.inquiries)} />
            </div>
          )}
          {reportTab === "sales" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Stat label="Lead → estimate" value={pct(m.ests, m.leads)} />
                <Stat label="Estimate → booking" value={pct(m.booked, m.ests)} />
                <Stat label="Booking → completion" value={pct(m.completed, m.booked)} />
                <Stat label="Lost leads" value={String(m.lost)} />
              </div>
              <p className="text-sm text-slate-600">Pending estimates: <b>{m.pending}</b></p>
            </div>
          )}
          {reportTab === "acq" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">Cost Per Lead = Advertising Spend ÷ Attributable Leads · Cost Per Booked Job = Acquisition Cost ÷ Attributable Booked Jobs · Cost Per New Paying Customer = Acquisition Cost ÷ Attributable New Paying Customers. Fully loaded = advertising + {money(m.fee)}/month TPT management fee (separate from ad spend, Maidily subscription and third-party costs).</p>
              <table className="w-full text-sm">
                <thead><tr><th className="th">Metric</th><th className="th">Advertising-only</th><th className="th">Fully loaded</th></tr></thead>
                <tbody>
                  <tr><td className="td">Cost per lead</td><td className="td">{money(Math.round(m.cpl))}</td><td className="td">{money(Math.round(m.cplFull))}</td></tr>
                  <tr><td className="td">Cost per booked job</td><td className="td">{money(Math.round(m.cpbAd))}</td><td className="td">{money(Math.round(m.cpbFull))}</td></tr>
                  <tr><td className="td">Cost per new paying customer</td><td className="td">{money(Math.round(m.cpcAd))}</td><td className="td">{money(Math.round(m.cpcFull))}</td></tr>
                </tbody>
              </table>
              <p className="text-sm">New customers: <b>{m.newCust}</b> · Repeat customers (sample): <b>{m.repeat}</b></p>
            </div>
          )}
        </Card>

        <Card>
          <h3 className="font-bold mb-2">Funnel: Lead → Completed</h3>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%">
            <BarChart data={funnel}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Bar dataKey="v" fill="#4f46e5" radius={[6, 6, 0, 0]} /></BarChart>
          </ResponsiveContainer></div>
        </Card>
        <SimNote>Sample reports use fictional demonstration data. Fully loaded costs include the proposed $799/month TPT management fee; Google advertising budget, Maidily subscription and third-party costs are shown separately.</SimNote>
      </div>
    </div>
  );
}
