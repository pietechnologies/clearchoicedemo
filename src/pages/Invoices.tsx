import { useMemo, useState } from "react";
import { Plus, Search, FileText, Send, CreditCard, Ban, Trash2, Plus as PlusIcon, Printer, UserPlus } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, Empty, Modal, Field, Stat, SimNote, CsvButton, useConfirm } from "../components";
import { SERVICES, money, moneyOrTBD, invoiceTotal, invoicePaid, PRICING_NOTE } from "../data";
import type { Invoice } from "../data";

const STATUS_TONE: Record<string, string> = { Draft: "gray", Sent: "blue", "Partially Paid": "amber", Paid: "green", Overdue: "red", Void: "gray" };
const METHODS = ["Card (demo)", "Bank transfer (demo)", "Cash (demo)", "Check (demo)"];

function effectiveStatus(inv: Invoice) {
  if (inv.status === "Void" || inv.status === "Paid") return inv.status;
  const total = invoiceTotal(inv);
  const paid = invoicePaid(inv);
  if (total != null && total > 0 && paid >= total) return "Paid";
  if (paid > 0) return "Partially Paid";
  if (inv.status === "Sent" && new Date(inv.dueAt).getTime() < Date.now()) return "Overdue";
  return inv.status;
}

export default function Invoices() {
  const { state, set, toast } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [creating, setCreating] = useState(false);
  const [viewing, setViewing] = useState<Invoice | null>(null);
  const [payAmount, setPayAmount] = useState<number | "">("");
  const [payMethod, setPayMethod] = useState(METHODS[0]);
  const { confirm, node } = useConfirm();
  const blank = { customer: "", email: "", phone: "", city: "Alpharetta, GA", newCustomer: true, service: SERVICES[0].name, due: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10), description: "", amount: "" as number | "", notes: "" };
  const [f, setF] = useState(blank);

  const rows = useMemo(() => state.invoices.map((i) => ({ inv: i, st: effectiveStatus(i) })), [state.invoices]);
  const filtered = rows.filter(({ inv, st }) =>
    (status === "All" || st === status) &&
    (inv.customer.toLowerCase().includes(q.toLowerCase()) || inv.number.toLowerCase().includes(q.toLowerCase()))
  );

  const stats = useMemo(() => {
    const collected = state.invoices.reduce((a, i) => a + invoicePaid(i), 0);
    const outstanding = state.invoices.filter((i) => effectiveStatus(i) !== "Void" && effectiveStatus(i) !== "Paid")
      .reduce((a, i) => a + Math.max(0, (invoiceTotal(i) ?? 0) - invoicePaid(i)), 0);
    const count = (s: string) => rows.filter((r) => r.st === s).length;
    return { collected, outstanding, draft: count("Draft"), sent: count("Sent"), paid: count("Paid"), overdue: count("Overdue"), newCust: state.invoices.filter((i) => i.newCustomer).length };
  }, [state.invoices, rows]);

  function openInvoice(inv: Invoice) { setViewing(inv); setPayAmount(""); setPayMethod(METHODS[0]); }

  function patchInvoice(id: string, fn: (i: Invoice) => Invoice) {
    set((s) => ({ ...s, invoices: s.invoices.map((i) => (i.id === id ? fn(i) : i)) }));
    setViewing((v) => (v && v.id === id ? fn(v) : v));
  }

  function createInvoice() {
    if (!f.customer.trim()) { toast("Customer name is required.", "err"); return; }
    const now = new Date().toISOString();
    const leadId = uid("lead");
    const num = `INV-${1001 + state.invoices.length}`;
    const amount = f.amount === "" ? null : Number(f.amount);
    set((s) => ({
      ...s,
      leads: f.newCustomer ? [{ id: leadId, name: f.customer, phone: f.phone || "(470) 555-0000", email: f.email, city: f.city, service: f.service, source: "Website", status: "Booked", handling: "Human", notes: "New customer created from invoice.", createdAt: now, history: [{ at: now, text: "Customer record created with first invoice." }] }, ...s.leads] : s.leads,
      invoices: [{ id: uid("inv"), number: num, customer: f.customer, email: f.email, phone: f.phone, leadId: f.newCustomer ? leadId : "", estimateId: "", service: f.service, newCustomer: f.newCustomer, issuedAt: now, dueAt: new Date(f.due + "T17:00:00").toISOString(), lineItems: [{ description: f.description || f.service, amount }], status: "Draft", payments: [], notes: f.notes }, ...s.invoices],
    }));
    setCreating(false); setF(blank);
    toast(`Invoice ${num} created as a draft.${f.newCustomer ? " New customer record added." : ""}`);
  }

  function setLineAmount(inv: Invoice, idx: number, value: string) {
    const amount = value === "" ? null : Number(value);
    patchInvoice(inv.id, (i) => ({ ...i, lineItems: i.lineItems.map((l, k) => (k === idx ? { ...l, amount } : l)) }));
  }

  function addLine(inv: Invoice) {
    patchInvoice(inv.id, (i) => ({ ...i, lineItems: [...i.lineItems, { description: "Additional item", amount: null }] }));
  }

  function removeLine(inv: Invoice, idx: number) {
    patchInvoice(inv.id, (i) => ({ ...i, lineItems: i.lineItems.filter((_, k) => k !== idx) }));
  }

  function setLineDesc(inv: Invoice, idx: number, value: string) {
    patchInvoice(inv.id, (i) => ({ ...i, lineItems: i.lineItems.map((l, k) => (k === idx ? { ...l, description: value } : l)) }));
  }

  function markSent(inv: Invoice) {
    if (invoiceTotal(inv) == null) { toast("Enter every line amount before sending (amounts are set once agreed).", "err"); return; }
    patchInvoice(inv.id, (i) => ({ ...i, status: "Sent" }));
    toast("Invoice marked as sent (simulated — no email was sent).", "info");
  }

  function recordPayment(inv: Invoice) {
    if (payAmount === "" || Number(payAmount) <= 0) { toast("Enter a payment amount greater than zero.", "err"); return; }
    const pay = { id: uid("pay"), amount: Number(payAmount), at: new Date().toISOString(), method: payMethod };
    patchInvoice(inv.id, (i) => ({ ...i, payments: [...i.payments, pay] }));
    setPayAmount("");
    toast(`Payment of ${money(Number(pay.amount))} recorded (demo).`);
  }

  function voidInvoice(inv: Invoice) {
    patchInvoice(inv.id, (i) => ({ ...i, status: "Void" }));
    toast("Invoice voided.", "info");
  }

  async function deleteInvoice(inv: Invoice) {
    if (!(await confirm(`Delete invoice ${inv.number}? Demo data only.`))) return;
    set((s) => ({ ...s, invoices: s.invoices.filter((i) => i.id !== inv.id) }));
    setViewing(null);
    toast("Invoice deleted.");
  }

  const csvRows: string[][] = [["Invoice", "Customer", "Customer type", "Service", "Issued", "Due", "Total", "Paid", "Balance", "Status"],
    ...rows.map(({ inv, st }) => {
      const t = invoiceTotal(inv); const p = invoicePaid(inv);
      return [inv.number, inv.customer, inv.newCustomer ? "New" : "Repeat", inv.service, inv.issuedAt.slice(0, 10), inv.dueAt.slice(0, 10), t == null ? "TBC" : String(t), String(p), t == null ? "TBC" : String(Math.max(0, t - p)), st];
    })];

  const viewingStatus = viewing ? effectiveStatus(viewing) : "";
  const viewingTotal = viewing ? invoiceTotal(viewing) : null;
  const viewingPaid = viewing ? invoicePaid(viewing) : 0;

  return (
    <div className="fade-in">
      <PageTitle title="Invoices & Payments" sub="Invoices for new and repeat customers · Amounts are entered once Clear Choice and the customer have agreed pricing" />
      <SimNote><b>Demo records only.</b> Nothing is sent to customers and no payment is taken. Payments are recorded by hand for demonstration. {PRICING_NOTE}</SimNote>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 mb-4">
        <Stat label="Collected (recorded)" value={money(stats.collected)} sub={stats.collected === 0 ? "No payments recorded yet" : "Sum of recorded payments"} />
        <Stat label="Outstanding" value={money(stats.outstanding)} sub="Amounts with a total set" />
        <Stat label="Invoices" value={String(state.invoices.length)} sub={`${stats.newCust} new customers · ${state.invoices.length - stats.newCust} repeat`} />
        <Stat label="Overdue" value={String(stats.overdue)} sub={`${stats.draft} draft · ${stats.sent} sent · ${stats.paid} paid`} />
      </div>

      <Card className="mb-4">
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative flex-1 min-w-[200px]"><Search size={15} className="absolute left-2 top-2.5 text-slate-400" /><input className="input !pl-8" placeholder="Search customer or invoice number…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <select className="input !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>{["All", "Draft", "Sent", "Partially Paid", "Paid", "Overdue", "Void"].map((s) => <option key={s}>{s}</option>)}</select>
          <CsvButton filename="clearchoice-invoices-demo.csv" rows={csvRows} label="Export CSV" />
          <button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={15} /> New Invoice</button>
        </div>
      </Card>

      {filtered.length === 0 ? <Empty text="No invoices match your filters. Create one to start billing." /> : (
        <Card className="!p-0 overflow-x-auto">
          <table className="w-full min-w-[960px]">
            <thead><tr><th className="th">Invoice</th><th className="th">Customer</th><th className="th">Service</th><th className="th">Due</th><th className="th">Total</th><th className="th">Paid</th><th className="th">Balance</th><th className="th">Status</th><th className="th"></th></tr></thead>
            <tbody>
              {filtered.map(({ inv, st }) => {
                const t = invoiceTotal(inv); const p = invoicePaid(inv);
                return (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="td font-mono text-xs font-bold">{inv.number}</td>
                    <td className="td"><div className="font-semibold">{inv.customer}</div><Badge tone={inv.newCustomer ? "violet" : "gray"}>{inv.newCustomer ? "New customer" : "Repeat"}</Badge></td>
                    <td className="td">{inv.service}</td>
                    <td className="td text-xs">{new Date(inv.dueAt).toLocaleDateString()}</td>
                    <td className="td">{moneyOrTBD(t)}</td>
                    <td className="td">{money(p)}</td>
                    <td className="td">{t == null ? "To be confirmed" : money(Math.max(0, t - p))}</td>
                    <td className="td"><Badge tone={STATUS_TONE[st] || "gray"}>{st}</Badge></td>
                    <td className="td"><button className="btn btn-outline !py-1 !px-2 !text-xs" onClick={() => openInvoice(inv)}><FileText size={12} /> Open</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="New Invoice" wide>
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-semibold bg-violet-50 border border-violet-200 rounded-lg p-3">
            <input type="checkbox" checked={f.newCustomer} onChange={(e) => setF({ ...f, newCustomer: e.target.checked })} />
            <UserPlus size={15} className="text-violet-700" /> New customer — also create a customer record in Leads
          </label>
          <div className="grid md:grid-cols-2 gap-2">
            <Field label="Customer name *"><input className="input" value={f.customer} onChange={(e) => setF({ ...f, customer: e.target.value })} /></Field>
            <Field label="Email"><input className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
            <Field label="Phone"><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
            <Field label="Service address / city"><input className="input" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></Field>
            <Field label="Service"><select className="input" value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })}>{SERVICES.map((s) => <option key={s.id}>{s.name}</option>)}</select></Field>
            <Field label="Due date"><input className="input" type="date" value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} /></Field>
          </div>
          <div className="grid md:grid-cols-3 gap-2">
            <div className="md:col-span-2"><Field label="Line item description"><input className="input" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder={f.service} /></Field></div>
            <Field label="Amount ($) — leave blank until agreed"><input className="input" type="number" min={0} step="0.01" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value === "" ? "" : +e.target.value })} /></Field>
          </div>
          <Field label="Notes"><input className="input" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
          <div className="flex gap-2 justify-end"><button className="btn btn-outline" onClick={() => setCreating(false)}>Cancel</button><button className="btn btn-primary" onClick={createInvoice}>Create draft invoice</button></div>
        </div>
      </Modal>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing ? `Invoice ${viewing.number}` : ""} wide>
        {viewing && (
          <div className="space-y-4">
            <div className="flex flex-wrap justify-between gap-3">
              <div className="text-sm">
                <div className="font-extrabold text-navy-900 text-base">{viewing.customer}</div>
                <div className="text-slate-500">{viewing.service} · {viewing.newCustomer ? "New customer" : "Repeat customer"}</div>
                <div className="text-slate-500">Issued {new Date(viewing.issuedAt).toLocaleDateString()} · Due {new Date(viewing.dueAt).toLocaleDateString()}</div>
              </div>
              <div className="text-right"><Badge tone={STATUS_TONE[viewingStatus] || "gray"}>{viewingStatus}</Badge>
                <div className="text-xs text-slate-500 mt-2">Clear Choice Home Cleaning Services · {viewing.number}</div></div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase text-violet-700 mb-1">Line items</div>
              <table className="w-full text-sm">
                <thead><tr><th className="th">Description</th><th className="th w-40">Amount ($)</th><th className="th w-10"></th></tr></thead>
                <tbody>
                  {viewing.lineItems.map((l, idx) => (
                    <tr key={idx}>
                      <td className="td"><input className="input" value={l.description} disabled={viewingStatus === "Void" || viewingStatus === "Paid"} onChange={(e) => setLineDesc(viewing, idx, e.target.value)} /></td>
                      <td className="td"><input className="input" type="number" min={0} step="0.01" placeholder="To be confirmed" value={l.amount ?? ""} disabled={viewingStatus === "Void" || viewingStatus === "Paid"} onChange={(e) => setLineAmount(viewing, idx, e.target.value)} /></td>
                      <td className="td"><button className="btn btn-ghost !p-1" aria-label="Remove line" onClick={() => removeLine(viewing, idx)} disabled={viewing.lineItems.length === 1}><Trash2 size={14} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button className="btn btn-outline !text-xs mt-2" onClick={() => addLine(viewing)}><PlusIcon size={12} /> Add line</button>
              <div className="flex justify-end gap-6 text-sm mt-3">
                <div>Total: <b>{moneyOrTBD(viewingTotal)}</b></div>
                <div>Paid: <b>{money(viewingPaid)}</b></div>
                <div>Balance: <b>{viewingTotal == null ? "To be confirmed" : money(Math.max(0, viewingTotal - viewingPaid))}</b></div>
              </div>
              {viewingTotal == null && <p className="text-xs text-amber-700 mt-1">Enter the agreed amount on every line before sending. Blank amounts stay “To be confirmed”.</p>}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                <div className="text-xs font-bold uppercase text-violet-700">Workflow</div>
                <div className="flex flex-wrap gap-2">
                  {(viewingStatus === "Draft") && <button className="btn btn-primary" onClick={() => markSent(viewing)}><Send size={14} /> Mark as sent</button>}
                  <button className="btn btn-outline" onClick={() => window.print()}><Printer size={14} /> Print</button>
                  {viewingStatus !== "Void" && viewingStatus !== "Paid" && <button className="btn btn-outline" onClick={() => voidInvoice(viewing)}><Ban size={14} /> Void</button>}
                  <button className="btn btn-ghost" onClick={() => deleteInvoice(viewing)}><Trash2 size={14} /> Delete</button>
                </div>
                <p className="text-[11px] text-slate-500">“Mark as sent” is simulated. No email or text is sent.</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                <div className="text-xs font-bold uppercase text-violet-700">Record a payment (demo)</div>
                <div className="grid grid-cols-2 gap-2">
                  <input className="input" type="number" min={0} step="0.01" placeholder="Amount ($)" value={payAmount} onChange={(e) => setPayAmount(e.target.value === "" ? "" : +e.target.value)} disabled={viewingStatus === "Void"} />
                  <select className="input" value={payMethod} onChange={(e) => setPayMethod(e.target.value)} disabled={viewingStatus === "Void"}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select>
                </div>
                <button className="btn btn-primary" disabled={viewingStatus === "Void"} onClick={() => recordPayment(viewing)}><CreditCard size={14} /> Record payment</button>
                {viewing.payments.length > 0 && (
                  <ul className="text-xs divide-y divide-violet-100 mt-2">
                    {viewing.payments.map((p) => <li key={p.id} className="py-1 flex justify-between"><span>{new Date(p.at).toLocaleDateString()} · {p.method}</span><b>{money(p.amount)}</b></li>)}
                  </ul>
                )}
              </div>
            </div>
            {viewing.notes && <p className="text-xs text-slate-500">Notes: {viewing.notes}</p>}
          </div>
        )}
      </Modal>
      {node}
    </div>
  );
}
