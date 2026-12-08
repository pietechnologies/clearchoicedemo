import { useMemo, useState } from "react";
import { Plus, CheckCircle2, XCircle, Send, Trash2, ClipboardCheck, FilePlus2, Eye } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, Empty, Modal, Field, statusTone, SimNote, useConfirm } from "../components";
import { SERVICES, FREQUENCIES, ESTIMATE_STATUSES, PRICING_NOTE, moneyOrTBD, money } from "../data";

const OFFER_TONE: Record<string, string> = { "Not offered": "gray", Offered: "blue", Accepted: "green", Declined: "red" };

export default function Estimates({ go }: { go: (p: string) => void }) {
  const { state, set, toast } = useStore();
  const [status, setStatus] = useState("All");
  const [kind, setKind] = useState("All");
  const [creating, setCreating] = useState(false);
  const blank = { customer: "", email: "", phone: "", service: SERVICES[0].id, sqft: 1500, beds: 3, baths: 2, freq: "One-time", req: "" };
  const [f, setF] = useState(blank);
  const [reviewing, setReviewing] = useState<any>(null);
  const [offer, setOffer] = useState<number | "">("");
  const [editNotes, setEditNotes] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const { confirm, node } = useConfirm();

  const filtered = useMemo(() => state.estimates.filter((e) =>
    (status === "All" || e.status === status) && (kind === "All" || e.kind === kind)
  ), [state.estimates, status, kind]);

  const svc = SERVICES.find((s) => s.id === f.service)!;

  function create() {
    if (!f.customer.trim()) { toast("Customer name is required.", "err"); return; }
    const isCustom = svc.custom;
    const leadId = uid("lead");
    const now = new Date().toISOString();
    set((s) => ({
      ...s,
      leads: [{ id: leadId, name: f.customer, phone: f.phone || "(470) 555-0000", email: f.email, city: "Alpharetta, GA", service: svc.name, source: "Website", status: "Estimate Sent", handling: "Human", notes: "Created with estimate.", createdAt: now, history: [{ at: now, text: "Lead created with estimate." }] }, ...s.leads],
      estimates: [{ id: uid("est"), leadId, customer: f.customer, service: svc.name, sqft: f.sqft, beds: f.beds, baths: f.baths, frequency: f.freq, requirements: f.req, offeredPrice: null, offerStatus: "Not offered", kind: isCustom ? "Custom" : "Routine", createdAt: now, notes: isCustom ? "Custom project — sent to approval queue." : "Routine estimate — enter the agreed price after review.", status: "Pending Review" }, ...s.estimates],
    }));
    setCreating(false); setF(blank);
    toast(isCustom ? "Custom estimate sent to the approval queue." : "Estimate created. Enter the agreed price after review.");
  }

  function openReview(e: any) { setReviewing(e); setOffer(e.offeredPrice ?? ""); setEditNotes(e.notes); setShowPreview(false); }

  function saveReview(next: Partial<any>, msg: string) {
    if (!reviewing) return;
    const priced = offer === "" ? null : Number(offer);
    set((s) => ({
      ...s,
      estimates: s.estimates.map((e) => e.id === reviewing.id ? { ...e, offeredPrice: priced, notes: editNotes, ...next } : e),
    }));
    toast(msg);
    setReviewing(null);
  }

  function decide(approve: boolean) {
    saveReview({ status: approve ? "Approved" : "Rejected" }, approve ? "Estimate approved." : "Estimate rejected.");
  }

  function sendOffer() {
    if (offer === "" || Number(offer) <= 0) { toast("Enter the agreed price before sending the offer.", "err"); return; }
    saveReview({ status: "Awaiting Customer", offerStatus: "Offered" }, "Offer sent to customer (simulated — no message was actually sent).");
  }

  function recordCustomerResponse(accepted: boolean) {
    saveReview({ status: accepted ? "Approved" : "Rejected", offerStatus: accepted ? "Accepted" : "Declined" }, accepted ? "Customer accepted the offer (demo)." : "Customer declined the offer (demo).");
  }

  async function createInvoice(e: any) {
    const existing = state.invoices.find((i) => i.estimateId === e.id);
    if (existing) { toast(`Invoice ${existing.number} already exists for this estimate.`, "info"); go("invoices"); return; }
    const num = `INV-${1000 + state.invoices.length + 1}`;
    const now = new Date().toISOString();
    const due = new Date(Date.now() + 14 * 86400000).toISOString();
    set((s) => ({
      ...s,
      invoices: [{ id: uid("inv"), number: num, customer: e.customer, email: "", phone: "", leadId: e.leadId, estimateId: e.id, service: e.service, newCustomer: true, issuedAt: now, dueAt: due, lineItems: [{ description: e.service, amount: e.offeredPrice ?? null }], status: "Draft", payments: [], notes: "Created from estimate." }, ...s.invoices],
    }));
    toast(`Invoice ${num} created as a draft.`);
    go("invoices");
  }

  async function del(id: string) {
    if (!(await confirm("Delete this estimate? This only affects demo data."))) return;
    set((s) => ({ ...s, estimates: s.estimates.filter((e) => e.id !== id) }));
    toast("Estimate deleted.");
  }

  return (
    <div className="fade-in">
      <PageTitle title="Estimates & Quotations" sub="Estimates are created first. The agreed price is entered by Clear Choice after review, then sent to the customer." />
      <SimNote>{PRICING_NOTE}</SimNote>
      <div className="flex flex-wrap gap-2 mt-3 mb-4">
        <select className="input !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}><option>All</option>{ESTIMATE_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input !w-auto" value={kind} onChange={(e) => setKind(e.target.value)}><option>All</option><option>Routine</option><option>Custom</option></select>
        <button className="btn btn-primary ml-auto" onClick={() => setCreating(true)}><Plus size={15} /> New Estimate</button>
      </div>

      {filtered.length === 0 ? <Empty text="No estimates match your filters." /> : (
        <Card className="!p-0 overflow-x-auto">
          <table className="w-full min-w-[960px]">
            <thead><tr><th className="th">Customer</th><th className="th">Service</th><th className="th">Property</th><th className="th">Kind</th><th className="th">Price offered</th><th className="th">Offer</th><th className="th">Status</th><th className="th">Actions</th></tr></thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="td font-semibold">{e.customer}</td>
                  <td className="td">{e.service}</td>
                  <td className="td text-xs">{e.sqft.toLocaleString()} sq ft · {e.beds} bed · {e.baths} bath · {e.frequency}</td>
                  <td className="td"><Badge tone={e.kind === "Custom" ? "amber" : "blue"}>{e.kind}</Badge></td>
                  <td className="td font-bold">{e.offeredPrice != null ? money(e.offeredPrice) : <span className="text-slate-400 font-normal">Not yet set</span>}</td>
                  <td className="td"><Badge tone={OFFER_TONE[e.offerStatus] || "gray"}>{e.offerStatus}</Badge></td>
                  <td className="td"><Badge tone={statusTone(e.status)}>{e.status}</Badge></td>
                  <td className="td"><div className="flex gap-1 flex-wrap">
                    <button className="btn btn-outline !py-1 !px-2 !text-xs" onClick={() => openReview(e)}><ClipboardCheck size={12} /> Review</button>
                    {e.status === "Approved" && <button className="btn btn-outline !py-1 !px-2 !text-xs" onClick={() => createInvoice(e)}><FilePlus2 size={12} /> Invoice</button>}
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
          <div className="grid md:grid-cols-2 gap-2">
            <Field label="Customer name *"><input className="input" value={f.customer} onChange={(e) => setF({ ...f, customer: e.target.value })} placeholder="e.g. Sarah Johnson" /></Field>
            <Field label="Phone"><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="(470) 555-0000" /></Field>
            <Field label="Email"><input className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="name@example.com" /></Field>
            <Field label="Cleaning type"><select className="input" value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })}>{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name}{s.custom ? " (custom)" : ""}</option>)}</select></Field>
          </div>
          <div className="grid grid-cols-4 gap-2">
            <Field label="Sq ft"><input className="input" type="number" value={f.sqft} onChange={(e) => setF({ ...f, sqft: +e.target.value })} /></Field>
            <Field label="Bedrooms"><input className="input" type="number" value={f.beds} onChange={(e) => setF({ ...f, beds: +e.target.value })} /></Field>
            <Field label="Bathrooms"><input className="input" type="number" value={f.baths} onChange={(e) => setF({ ...f, baths: +e.target.value })} /></Field>
            <Field label="Frequency"><select className="input" value={f.freq} onChange={(e) => setF({ ...f, freq: e.target.value })}>{FREQUENCIES.map((x) => <option key={x}>{x}</option>)}</select></Field>
          </div>
          <Field label="Additional requirements"><input className="input" value={f.req} onChange={(e) => setF({ ...f, req: e.target.value })} placeholder="e.g. Inside oven, pet hair…" /></Field>
          <div className="bg-violet-50 border border-violet-200 rounded-lg p-3 text-sm text-violet-900">
            {svc.custom ? "Custom project: this goes to the owner approval queue. No price is generated."
              : "Routine estimate: created without a price. Clear Choice enters the agreed price after review."}
          </div>
          <div className="flex gap-2 justify-end"><button className="btn btn-outline" onClick={() => setCreating(false)}>Cancel</button><button className="btn btn-primary" onClick={create}>Create estimate</button></div>
        </div>
      </Modal>

      <Modal open={!!reviewing} onClose={() => setReviewing(null)} title={`Estimate review — ${reviewing?.customer || ""}`} wide>
        {reviewing && (
          <div className="grid lg:grid-cols-5 gap-5">
            <div className="lg:col-span-3 space-y-3">
              <div className="text-sm space-y-1 bg-slate-50 rounded-lg p-3">
                <p><b>Service:</b> {reviewing.service} ({reviewing.kind})</p>
                <p><b>Property:</b> {reviewing.sqft.toLocaleString()} sq ft · {reviewing.beds} bed · {reviewing.baths} bath · {reviewing.frequency}</p>
                <p><b>Requirements:</b> {reviewing.requirements || "—"}</p>
                <p><b>Status:</b> <Badge tone={statusTone(reviewing.status)}>{reviewing.status}</Badge> <Badge tone={OFFER_TONE[reviewing.offerStatus] || "gray"}>{reviewing.offerStatus}</Badge></p>
              </div>
              <Field label="Agreed price offered to customer ($)">
                <input className="input" type="number" min={0} step="0.01" value={offer} onChange={(e) => setOffer(e.target.value === "" ? "" : +e.target.value)} placeholder="Enter once agreed — leave blank until then" />
              </Field>
              <p className="text-xs text-slate-500">Leave blank until the price is agreed. Pricing is set by Clear Choice and the customer, not by TPT.</p>
              <Field label="Internal notes"><textarea className="input" rows={2} value={editNotes} onChange={(e) => setEditNotes(e.target.value)} /></Field>
              <div className="flex flex-wrap gap-2 pt-1">
                <button className="btn btn-outline" onClick={() => setShowPreview(!showPreview)}><Eye size={14} /> {showPreview ? "Hide" : "Preview"} customer quote</button>
                <button className="btn btn-outline" onClick={sendOffer}><Send size={14} /> Send offer (simulated)</button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-violet-100">
                <button className="btn btn-outline" onClick={() => recordCustomerResponse(true)}><CheckCircle2 size={14} /> Customer accepted</button>
                <button className="btn btn-outline" onClick={() => recordCustomerResponse(false)}>Customer declined</button>
                <button className="btn btn-danger ml-auto" onClick={() => decide(false)}><XCircle size={14} /> Reject</button>
                <button className="btn btn-primary" onClick={() => decide(true)}><CheckCircle2 size={14} /> Approve</button>
              </div>
            </div>
            <div className="lg:col-span-2">
              {showPreview ? (
                <div className="border-2 border-dashed border-violet-300 rounded-xl p-4 text-sm bg-white">
                  <div className="text-[10px] font-bold tracking-widest text-fuchsia-600 uppercase">Customer view (sample)</div>
                  <div className="font-extrabold text-navy-900 mt-1">Clear Choice Home Cleaning Services</div>
                  <p className="mt-3">Hi {reviewing.customer.split(" ")[0]}, here is your estimate for <b>{reviewing.service}</b>.</p>
                  <p className="mt-2">Property: {reviewing.sqft.toLocaleString()} sq ft · {reviewing.beds} bed · {reviewing.baths} bath</p>
                  <p className="mt-3 text-lg font-extrabold">{moneyOrTBD(offer === "" ? null : Number(offer))}</p>
                  <p className="text-xs text-slate-500 mt-2">Final pricing is confirmed by Clear Choice after review. Reply here or call (470) 622-8884.</p>
                </div>
              ) : (
                <div className="text-xs text-slate-500 bg-slate-50 rounded-lg p-4">Preview how the offer will look to the customer before you send it.</div>
              )}
            </div>
          </div>
        )}
      </Modal>
      {node}
    </div>
  );
}
