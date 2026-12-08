import { useState } from "react";
import { Megaphone, Inbox, CheckCircle2, XCircle, ShieldCheck, Lock } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, SimNote, Stat, Modal, Field, Empty } from "../components";
import { SERVICE_AREAS, money } from "../data";
import { LsaService } from "../services";

const CATS = [
  { name: "House Cleaning", share: 0.42, cpl: 58 },
  { name: "Deep Cleaning", share: 0.23, cpl: 66 },
  { name: "Move-In / Move-Out Cleaning", share: 0.35, cpl: 71 },
];

export default function LSA() {
  const { state, set, toast } = useStore();
  const [filter, setFilter] = useState("All");
  const [sel, setSel] = useState<any>(null);
  const [note, setNote] = useState("");
  const [req, setReq] = useState<any>(null);
  const [reqBudget, setReqBudget] = useState(state.settings.lsaMonthly ?? 1500);
  const [approvalSent, setApprovalSent] = useState(false);
  const [approved, setApproved] = useState(false);
  const [dispute, setDispute] = useState("");
  const budget = state.lsaBudget;
  const spend = state.lsaSpend;
  const leads = state.lsaLeads;
  const valid = leads.filter((l) => l.status !== "Invalid").length;
  const disputed = leads.filter((l) => l.status === "Disputed").length;
  const booked = leads.filter((l) => l.status === "Booked").length;
  const cpl = valid ? spend / valid : 0;
  const cpb = booked ? spend / booked : 0;
  const shown = leads.filter((l) => filter === "All" || l.status === filter);

  function setLeadStatus(id: string, status: string, extra = "") {
    set((s) => ({ ...s, lsaLeads: s.lsaLeads.map((l) => l.id === id ? { ...l, status, notes: extra ? (l.notes ? l.notes + " | " + extra : extra) : l.notes } : l) }));
    setSel((x: any) => x && x.id === id ? { ...x, status, notes: extra ? (x.notes ? x.notes + " | " + extra : extra) : x.notes } : x);
    toast(`LSA lead → ${status} (simulated).`);
  }

  function addNote() {
    if (!sel || !note.trim()) return;
    setLeadStatus(sel.id, sel.status, note.trim());
    setNote("");
  }

  function requestReview(id: string) {
    setLeadStatus(id, "Dispute Requested" as any);
    setDispute("");
    setReq(null);
    toast("Lead review requested (simulated — no request sent to Google).");
  }

  function sendBudgetApproval() {
    if (reqBudget > budget) { setApprovalSent(true); toast("Budget increase requested. It will NOT apply until written client approval is recorded.", "info"); }
    else { set((s) => ({ ...s, lsaBudget: reqBudget })); toast("Budget set (simulated)."); }
  }

  function recordWrittenApproval() {
    set((s) => ({ ...s, lsaBudget: reqBudget }));
    setApproved(true); setApprovalSent(false);
    toast("Written client approval recorded (demo). Monthly budget updated — simulated.");
  }

  return (
    <div className="fade-in">
      <PageTitle title="Google Local Services Ads" sub="Sample LSA campaign data for Clear Choice Home Cleaning Services" />
      <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-3 mb-3 flex flex-wrap gap-2 items-center">
        <Badge tone="amber">SAMPLE DATA</Badge><Badge tone="amber">SIMULATED</Badge>
        <span className="text-sm font-semibold text-amber-900">Live Google LSA campaigns are NOT connected. No campaign has been launched or changed.</span>
      </div>
      <div className="bg-violet-50 border border-violet-200 rounded-lg p-3 mb-4 text-sm text-violet-900 flex gap-2 items-start">
        <ShieldCheck size={18} className="shrink-0 mt-0.5" /><div><b>All advertising budget increases require written client approval.</b> The budget is client-controlled. TPT never increases it automatically.</div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <Stat label="Campaign status" value="Active (sample)" sub="Simulated" accent="emerald" />
        <Stat label="Monthly approved budget" value={money(budget)} sub="Client-controlled" />
        <Stat label="Advertising expenditure" value={money(spend)} sub="Sample month-to-date" />
        <Stat label="Leads received" value={String(leads.length)} sub="Sample" />
        <Stat label="Valid / Disputed" value={`${valid} / ${disputed}`} sub="Sample" />
        <Stat label="Booked jobs" value={String(booked)} sub="Sample" />
        <Stat label="Cost per lead" value={money(Math.round(cpl))} sub="Spend ÷ valid leads" />
        <Stat label="Cost per booked job" value={money(Math.round(cpb))} sub="Spend ÷ booked" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <Card>
          <h3 className="font-bold mb-2">Service Categories (sample)</h3>
          {CATS.map((c) => <div key={c.name} className="mb-3"><div className="flex justify-between text-sm"><span>{c.name}</span><span className="text-slate-500">{Math.round(c.share * 100)}% · CPL ~${c.cpl}</span></div><div className="h-2 bg-slate-100 rounded"><div className="h-2 rounded bg-violet-600" style={{ width: `${c.share * 100}%` }} /></div></div>)}
          <h3 className="font-bold mt-4 mb-2">Target Cities (sample)</h3>
          <div className="flex flex-wrap gap-1">{SERVICE_AREAS.slice(0, 12).map((a) => <Badge key={a} tone="blue">{a.replace(", GA", "")}</Badge>)}</div>
          <h3 className="font-bold mt-4 mb-2">Lead Quality (sample)</h3>
          <p className="text-sm text-slate-600">{valid} valid · {disputed} disputed · {leads.length - valid - disputed} invalid. Quality score: {valid ? Math.round((valid / leads.length) * 100) : 0}%.</p>
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-3"><Inbox size={16} /><h3 className="font-bold">Simulated LSA Lead Inbox</h3>
            <select className="input !w-auto ml-auto !py-1" value={filter} onChange={(e) => setFilter(e.target.value)}>
              {["All", "New", "Contacted", "Booked", "Invalid", "Disputed"].map((s) => <option key={s}>{s}</option>)}
            </select></div>
          {shown.length === 0 ? <Empty text="No LSA leads in this status." /> : (
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {shown.map((l) => (
                <div key={l.id} className="py-2 flex flex-wrap items-center gap-2 text-sm">
                  <div className="flex-1 min-w-[180px]"><div className="font-semibold">{l.name} <span className="text-xs text-slate-500">· {l.service} · {l.city}</span></div><div className="text-xs text-slate-500">{new Date(l.at).toLocaleString()} · {l.phone}</div></div>
                  <Badge tone={l.status === "New" ? "blue" : l.status === "Booked" ? "green" : l.status === "Invalid" ? "red" : l.status === "Disputed" ? "amber" : "gray"}>{l.status}</Badge>
                  <button className="btn btn-outline !py-1 !text-xs" onClick={() => setSel(l)}>View</button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <Card>
          <h3 className="font-bold mb-2">LSA Lead Journey (sample)</h3>
          <div className="flex flex-wrap gap-1 text-xs items-center">
            {["Google LSA Inquiry", "Lead Captured", "Customer Contacted", "Estimate", "Booking", "Completed Job", "Payment"].map((s, i, a) => <span key={s} className="flex items-center gap-1"><span className="px-2 py-1 rounded bg-violet-100 text-violet-800 font-semibold">{s}</span>{i < a.length - 1 && <span className="text-slate-400">→</span>}</span>)}
          </div>
          <div className="mt-3 text-sm text-slate-600">Sample funnel: {leads.length} leads → {valid} valid → {booked} booked. Cost per booked job: {money(Math.round(cpb))}.</div>
        </Card>
        <Card>
          <h3 className="font-bold mb-2">Budget Approval Workflow</h3>
          <p className="text-sm text-slate-600 mb-2">Current approved monthly budget: <b>{money(budget)}</b> (sample). Spend this month: {money(spend)}.</p>
          <div className="flex gap-2 items-end">
            <Field label="Requested monthly budget ($)"><input className="input" type="number" value={reqBudget} onChange={(e) => setReqBudget(+e.target.value)} /></Field>
            <button className="btn btn-primary" onClick={sendBudgetApproval}><Lock size={14} /> Submit request</button>
          </div>
          {approvalSent && (
            <div className="mt-3 bg-amber-50 border border-amber-300 rounded-lg p-3 text-sm">
              <b>Pending written approval.</b> Increase from {money(budget)} to {money(reqBudget)} is awaiting the client's written approval. The budget is unchanged until approval is recorded.
              <div className="mt-2"><button className="btn btn-outline !text-xs" onClick={recordWrittenApproval}><CheckCircle2 size={12} /> Record written approval (demo)</button></div>
            </div>
          )}
          {approved && <p className="text-xs text-emerald-700 mt-2">Written approval recorded for demo. Budget now {money(budget)}.</p>}
        </Card>
      </div>

      <Modal open={!!sel} onClose={() => setSel(null)} title={`LSA Lead — ${sel?.name || ""}`}>
        {sel && (
          <div className="space-y-3 text-sm">
            <p><b>Service:</b> {sel.service} · <b>City:</b> {sel.city} · <b>Phone:</b> {sel.phone}</p>
            <p><b>Status:</b> <Badge tone="blue">{sel.status}</Badge></p>
            <p className="text-slate-600"><b>Notes:</b> {sel.notes || "—"}</p>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-outline" onClick={() => setLeadStatus(sel.id, "Contacted")}>Mark contacted</button>
              <button className="btn btn-primary" onClick={() => setLeadStatus(sel.id, "Booked")}><CheckCircle2 size={14} /> Mark booked</button>
              <button className="btn btn-danger" onClick={() => setLeadStatus(sel.id, "Invalid")}><XCircle size={14} /> Mark invalid</button>
              <button className="btn btn-outline" onClick={() => requestReview(sel.id)}><Megaphone size={14} /> Request lead review</button>
            </div>
            <div className="flex gap-2"><input className="input" placeholder="Add a note…" value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn btn-outline" onClick={addNote}>Add note</button></div>
            <SimNote>Lead review requests are simulated and are not sent to Google.</SimNote>
          </div>
        )}
      </Modal>
    </div>
  );
}
