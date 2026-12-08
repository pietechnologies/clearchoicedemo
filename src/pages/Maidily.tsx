import { useState } from "react";
import { Plug, RefreshCw, Users, Briefcase, CalendarCheck, Search, UserPlus, ScrollText, FileText, Receipt, CreditCard } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, SimNote, Stat } from "../components";
import { MaidilyService } from "../services";
import { BUSINESS, SERVICES, moneyOrTBD, invoiceTotal, invoicePaid } from "../data";

export default function Maidily() {
  const { state, set, toast } = useStore();
  const [busy, setBusy] = useState<string | null>(null);
  const [avail, setAvail] = useState<string[] | null>(null);
  const [availDate, setAvailDate] = useState(new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10));
  const [status, setStatus] = useState<"SIMULATED" | "NOT CONNECTED">("SIMULATED");

  const log = (action: string, detail: string, st = "OK") =>
    set((s) => ({ ...s, syncLogs: [{ id: uid("log"), at: new Date().toISOString(), action, detail, status: st }, ...s.syncLogs].slice(0, 100) }));

  async function run(key: string, fn: () => Promise<{ ok: boolean; message: string; data?: any }>, action: string) {
    setBusy(key);
    const r = await fn();
    setBusy(null);
    log(action, r.message, r.ok ? "OK" : "ERROR");
    toast(r.message, r.ok ? "ok" : "err");
    return r;
  }

  const testConn = () => run("test", () => MaidilyService.testConnection(), "Test Connection");
  const syncCust = () => run("cust", () => MaidilyService.syncCustomers(state.leads.length), "Sync Customers").then(() => set((s) => ({ ...s, lastSync: new Date().toISOString() })));
  const syncJobs = () => run("jobs", () => MaidilyService.syncJobs(state.bookings.length), "Sync Jobs").then(() => set((s) => ({ ...s, lastSync: new Date().toISOString() })));
  async function checkAvail() {
    const r = await run("avail", () => MaidilyService.checkAvailability(availDate), "Check Availability");
    setAvail(r.data || []);
  }
  async function createCust() {
    const name = `Demo Customer ${state.leads.length + 1}`;
    const r = await run("cust1", () => MaidilyService.createCustomer(name), "Create Demo Customer");
    if (r.ok) set((s) => ({ ...s, leads: [{ id: uid("lead"), name, phone: "(470) 555-0199", email: "", city: "Alpharetta, GA", service: "Standard Cleaning", source: "Website", status: "New", handling: "Human", notes: `Demo customer created in mock Maidily (${(r.data as any)?.maidilyId}). SIMULATED.`, createdAt: new Date().toISOString(), history: [{ at: new Date().toISOString(), text: "Mock Maidily customer created (SIMULATED)." }] }, ...s.leads] }));
  }
  async function createBooking() {
    if (!avail || avail.length === 0) { toast("Check availability first (demo).", "err"); return; }
    const r = await run("book", () => MaidilyService.createBooking("Demo Customer", "Standard Cleaning"), "Create Demo Booking");
    if (r.ok) set((s) => ({ ...s, bookings: [{ id: uid("bk"), leadId: "", customer: "Demo Customer (Maidily mock)", service: "Standard Cleaning", date: availDate, time: avail[0], cleaner: "Unassigned", status: "Pending", address: "Alpharetta, GA", notes: `Mock Maidily job ${(r.data as any)?.jobId}. SIMULATED — not in the client's Maidily account.` }, ...s.bookings] }));
  }

  const jobs = state.bookings.slice(0, 8);
  const invoiceRows = state.invoices.slice(0, 6);

  return (
    <div className="fade-in">
      <PageTitle title="Maidily Integration" sub="Cleaning business management platform — integration architecture (simulated)" />
      <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-4 mb-4 flex flex-wrap items-center gap-3">
        <Badge tone="amber">SIMULATED</Badge>
        <p className="text-sm font-semibold text-amber-900 flex-1">Maidily connection is SIMULATED. No live Maidily API is connected. Demo actions never create records in the client's actual Maidily account.</p>
        <Badge tone={status === "SIMULATED" ? "amber" : "gray"}>{status}</Badge>
      </div>

      <div className="grid md:grid-cols-4 gap-3 mb-4">
        <Stat label="Connection" value="Simulated" sub="Mock endpoint only" accent="amber" />
        <Stat label="Last sync" value={new Date(state.lastSync).toLocaleTimeString()} sub={new Date(state.lastSync).toLocaleDateString()} />
        <Stat label="Synced customers" value={String(state.leads.length)} sub="Demo records" />
        <Stat label="Synced jobs" value={String(state.bookings.length)} sub="Demo records" />
      </div>

      <Card className="mb-4">
        <h3 className="font-bold mb-3">Integration Actions</h3>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={testConn} disabled={!!busy}><Plug size={14} /> {busy === "test" ? "Testing…" : "Test Connection"}</button>
          <button className="btn btn-outline" onClick={syncCust} disabled={!!busy}><RefreshCw size={14} /> {busy === "cust" ? "Syncing…" : "Sync Customers"}</button>
          <button className="btn btn-outline" onClick={syncJobs} disabled={!!busy}><Briefcase size={14} /> {busy === "jobs" ? "Syncing…" : "Sync Jobs"}</button>
          <button className="btn btn-outline" onClick={createCust} disabled={!!busy}><UserPlus size={14} /> Create Demo Customer</button>
          <button className="btn btn-outline" onClick={createBooking} disabled={!!busy}><CalendarCheck size={14} /> Create Demo Booking</button>
          <button className="btn btn-outline" onClick={() => document.getElementById("sync-log")?.scrollIntoView({ behavior: "smooth" })}><ScrollText size={14} /> View Sync Logs</button>
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <input className="input !w-auto" type="date" value={availDate} onChange={(e) => setAvailDate(e.target.value)} />
          <button className="btn btn-outline" onClick={checkAvail} disabled={!!busy}><Search size={14} /> {busy === "avail" ? "Checking…" : "Check Availability"}</button>
          {avail && (avail.length ? <div className="flex gap-1 flex-wrap">{avail.map((t) => <Badge key={t} tone="green">{t} (demo)</Badge>)}</div> : <Badge tone="red">No slots</Badge>)}
        </div>
        <div className="mt-3"><SimNote>Create Demo Booking requires an availability check first. A booking is shown as successful only when the simulated action returns success. Demo bookings are never sent to Maidily.</SimNote></div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <Card>
          <h3 className="font-bold mb-3">Workflow Map (simulated)</h3>
          <ol className="space-y-2 text-sm">
            {[
              [Users, "Customer synchronization", "New customer created from call, LSA lead, or website form"],
              [FileText, "Estimate workflow", "Routine demo estimate → customer approval → approved quote"],
              [CalendarCheck, "Schedule synchronization", "Availability checked → appointment placed on calendar"],
              [Briefcase, "Job synchronization", "Job status: Scheduled → In Progress → Completed"],
              [Receipt, "Invoice workflow", "Invoice drafted from completed job (amount set when agreed)"],
              [CreditCard, "Payment status", "Payment recorded: Unpaid / Partial / Paid (demo)"],
            ].map(([Icon, t, d]: any, i) => (
              <li key={i} className="flex gap-3 items-start"><div className="w-7 h-7 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center shrink-0"><Icon size={14} /></div><div><b>{t}</b><div className="text-xs text-slate-500">{d}</div></div></li>
            ))}
          </ol>
        </Card>
        <Card>
          <h3 className="font-bold mb-3">Booking History (demo)</h3>
          <table className="w-full text-xs">
            <thead><tr><th className="th">Customer</th><th className="th">Service</th><th className="th">Date</th><th className="th">Status</th></tr></thead>
            <tbody>{jobs.map((b) => <tr key={b.id}><td className="td">{b.customer}</td><td className="td">{b.service}</td><td className="td">{b.date}</td><td className="td"><Badge tone={b.status === "Completed" ? "green" : "blue"}>{b.status}</Badge></td></tr>)}</tbody>
          </table>
          <h3 className="font-bold mt-4 mb-2">Invoice & Payment Status (demo)</h3>
          {invoiceRows.length === 0 ? <p className="text-sm text-slate-400">No approved estimates yet.</p> : (
            <table className="w-full text-xs">
              <thead><tr><th className="th">Customer</th><th className="th">Amount</th><th className="th">Invoice</th><th className="th">Payment</th></tr></thead>
              <tbody>{invoiceRows.map((inv) => <tr key={inv.id}><td className="td">{inv.customer}</td><td className="td">{moneyOrTBD(invoiceTotal(inv))}</td><td className="td">{inv.number}</td><td className="td"><Badge tone={invoicePaid(inv) > 0 ? "green" : "amber"}>{invoicePaid(inv) > 0 ? "Payment recorded (demo)" : "Unpaid (demo)"}</Badge></td></tr>)}</tbody>
            </table>
          )}
        </Card>
      </div>

      <div id="sync-log"><Card>
        <h3 className="font-bold mb-3">Integration Activity Log</h3>
        {state.syncLogs.length === 0 ? <p className="text-sm text-slate-400">No activity yet. Run an action above.</p> : (
          <ul className="text-xs divide-y divide-slate-100 max-h-72 overflow-y-auto">
            {state.syncLogs.map((l) => <li key={l.id} className="py-2 flex gap-3"><span className="text-slate-400 w-40 shrink-0">{new Date(l.at).toLocaleString()}</span><Badge tone={l.status === "OK" ? "green" : "red"}>{l.status}</Badge><span className="font-semibold w-40 shrink-0">{l.action}</span><span className="text-slate-600">{l.detail}</span></li>)}
          </ul>
        )}
      </Card></div>

      <Card className="mt-4">
        <h3 className="font-bold mb-2">Future Real Integration Path</h3>
        <p className="text-sm text-slate-600">When {BUSINESS.short} provides authorized Maidily API or MCP credentials and confirms permissions, the <code>MaidilyService</code> in <code>src/services.ts</code> can be replaced with a server-side adapter. Credentials stay on a secure backend; this browser demo never stores them. Services offered for mapping: {SERVICES.filter((s) => !s.custom).length} residential services plus commercial custom estimates.</p>
      </Card>
    </div>
  );
}
