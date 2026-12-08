import { useMemo, useState } from "react";
import { Plus, CheckCircle2, XCircle, Send, Trash2, ClipboardCheck } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, Empty, Modal, Field, statusTone, SimNote, useConfirm } from "../components";
import { SERVICES, FREQUENCIES, ESTIMATE_STATUSES, calcEstimate, DEMO_PRICING_NOTE, money } from "../data";

export default function Estimates() {
  const { state, set, toast } = useStore();
  const [status, setStatus] = useState("All"); const [kind, setKind] = useState("All");
  const [creating, setCreating] = useState(false);
  const [f, setF] = useState({ customer: "", service: "standard", sqft: 1500, beds: 3, baths: 2, freq: "One-time", req: "" });
  const [reviewing, setReviewing] = useState<any>(null);
  const [editPrice, setEditPrice] = useState(0); const [editNotes, setEditNotes] = useState("");
  const { confirm, node } = useConfirm();

  const filtered = useMemo(() => state.estimates.filter((e) =>
    (status === "All" || e.status === status) && (kind === "All" || e.kind === kind)
  ), [state.estimates, status, kind]);

  const svc = SERVICES.find((s) => s.id === f.service)!;
  const preview = calcEstimate(f.service, f.beds, f.baths);

  function create() {
    if (!f.customer.trim()) { toast("Customer name is required.", "err"); return; }
    const isCustom = svc.custom;
    set((s) => ({
      ...s,
      estimates: [{ id: uid("est"), leadId: "", customer: f.customer, service: svc.name, sqft: f.sqft, beds: f.beds, baths: f.baths, frequency: f.freq, requirements: f.req, total: isCustom ? 0 : preview, status: isCustom ? "Pending Review" : "Awaiting Customer", kind: isCustom ? "Custom" : "Routine", createdAt: new Date().toISOString(), notes: isCustom ? "Custom estimate — sent to approval queue." : "Routine estimate from demo pricing." }, ...s.estimates],
    }));
    setCreating(false);
    toast(isCustom ? "Custom estimate sent to approval queue." : "Routine estimate generated and marked Awaiting Customer.");
  }

  function openReview(e: any) { setReviewing(e); setEditPrice(e.total); setEditNotes(e.notes); }

  function decide(approve: boolean) {
    if (!reviewing) return;
    set((s) => ({
      ...s,
      estimates: s.estimates.map((e) => e.id === reviewing.id ? { ...e, total: editPrice, notes: editNotes, status: approve ? "Approved" : "Rejected" } : e),
    }));
    toast(approve ? "Estimate approved. Approved quote “sent” to customer (simulated)." : "Estimate rejected.");
    setReviewing(null);
  }

  function setStatusOf(id: string, st: string) {
    set((s) => ({ ...s, estimates: s.estimates.map((e) => e.id === id ? { ...e, status: st } : e) }));
    toast(`Estimate → ${st}.`);
  }

  async function del(id: string) {
    if (!(await confirm("Delete this estimate? Demo data only."))) return;
    set((s) => ({ ...s, estimates: s.estimates.filter((e) => e.id !== id) }));
    toast("Estimate deleted.");
  }

  return (
    <div className="fade-in">
      <PageTitle title="Estimates & Quotations" sub="Routine estimates use demo pricing · Custom projects go to the owner approval queue" />
      <SimNote>{DEMO_PRICING_NOTE}</SimNote>
      <div className="flex flex-wrap gap-2 mt-3 mb-4">
        <select className="input !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}><option>All</option>{ESTIMATE_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input !w-auto" value={kind} onChange={(e) => setKind(e.target.value)}><option>All</option><option>Routine</option><option>Custom</option></select>
        <button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={15} /> New Estimate</button>
      </div>

      {filtered.length === 0 ? <Empty text="No estimates match your filters." /> : (
        <Card className="!p-0 overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead><tr><th className="th">Customer</th><th className="th">Service</th><th className="th">Property</th><th className="th">Kind</th><th className="th">Total</th><th className="th">Status</th><th className="th">Created</th><th className="th">Actions</th></tr></thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="td font-semibold">{e.customer}</td>
                  <td className="td">{e.service}</td>
                  <td className="td text-xs">{e.sqft.toLocaleString()} sq ft · {e.beds} bed · {e.baths} bath · {e.frequency}</td>
                  <td className="td"><Badge tone={e.kind === "Custom" ? "amber" : "blue"}>{e.kind}</Badge></td>
                  <td className="td font-bold">{e.total ? money(e.total) : "TBD (custom)"}</td>
                  <td className="td"><Badge tone={statusTone(e.status)}>{e.status}</Badge></td>
                  <td className="td text-xs">{new Date(e.createdAt).toLocaleDateString()}</td>
                  <td className="td"><div className="flex gap-1 flex-wrap">
                    {(e.status === "Pending Review" || e.kind === "Custom") && <button className="btn btn-outline !py-1 !px-2 !text-xs" onClick={() => openReview(e)}><ClipboardCheck size={12} /> Review</button>}
                    <button className="btn btn-outline !py-1 !px-2 !text-xs" onClick={() => setStatusOf(e.id, "Awaiting Customer")}><Send size={12} /> Send</button>
                    <button className="btn btn-outline !py-1 !px-2 !text-xs" onClick={() => del(e.id)}><Trash2 size={12} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="New Estimate">
        <div className="space-y-3">
          <Field label="Customer name *"><input className="input" value={f.customer} onChange={(e) => setF({ ...f, customer: e.target.value })} placeholder="e.g. Sarah Johnson" /></Field>
          <Field label="Cleaning type"><select className="input" value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })}>{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name}{s.custom ? " (custom)" : ""}</option>)}</select></Field>
          <div className="grid grid-cols-4 gap-2">
            <Field label="Sq ft"><input className="input" type="number" value={f.sqft} onChange={(e) => setF({ ...f, sqft: +e.target.value })} /></Field>
            <Field label="Bedrooms"><input className="input" type="number" value={f.beds} onChange={(e) => setF({ ...f, beds: +e.target.value })} /></Field>
            <Field label="Bathrooms"><input className="input" type="number" value={f.baths} onChange={(e) => setF({ ...f, baths: +e.target.value })} /></Field>
            <Field label="Frequency"><select className="input" value={f.freq} onChange={(e) => setF({ ...f, freq: e.target.value })}>{FREQUENCIES.map((x) => <option key={x}>{x}</option>)}</select></Field>
          </div>
          <Field label="Additional requirements"><input className="input" value={f.req} onChange={(e) => setF({ ...f, req: e.target.value })} placeholder="e.g. Inside oven, pet hair…" /></Field>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm">
            {svc.custom ? <span><b>Custom estimate</b> — no automatic final price. This will go to the owner approval queue.</span>
              : <span>Demo sample price: <b className="text-lg">{money(preview)}</b> <span className="text-xs text-amber-700 font-semibold">DEMO PRICING</span></span>}
          </div>
          <div className="flex gap-2 justify-end"><button className="btn btn-outline" onClick={() => setCreating(false)}>Cancel</button><button className="btn btn-primary" onClick={create}>Generate estimate</button></div>
        </div>
      </Modal>

      <Modal open={!!reviewing} onClose={() => setReviewing(null)} title={`Approval — ${reviewing?.customer || ""}`}>
        {reviewing && (
          <div className="space-y-3">
            <div className="text-sm space-y-1">
              <p><b>Service:</b> {reviewing.service} ({reviewing.kind})</p>
              <p><b>Property:</b> {reviewing.sqft.toLocaleString()} sq ft · {reviewing.beds} bed · {reviewing.baths} bath · {reviewing.frequency}</p>
              <p><b>Requirements:</b> {reviewing.requirements || "—"}</p>
            </div>
            <Field label="Proposed price ($)"><input className="input" type="number" value={editPrice} onChange={(e) => setEditPrice(+e.target.value)} /></Field>
            <Field label="Owner notes"><textarea className="input" rows={2} value={editNotes} onChange={(e) => setEditNotes(e.target.value)} /></Field>
            <div className="flex gap-2 justify-end">
              <button className="btn btn-outline" onClick={() => setReviewing(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => decide(false)}><XCircle size={14} /> Reject</button>
              <button className="btn btn-primary" onClick={() => decide(true)}><CheckCircle2 size={14} /> Approve & send quote</button>
            </div>
          </div>
        )}
      </Modal>
      {node}
    </div>
  );
}
