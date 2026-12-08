import { useMemo, useState } from "react";
import { Search, Plus, Pencil, Trash2, Clock, UserPlus } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, Empty, Modal, Field, statusTone, useConfirm } from "../components";
import { LEAD_SOURCES, LEAD_STATUSES, SERVICES } from "../data";

export default function Leads() {
  const { state, set, toast } = useStore();
  const [q, setQ] = useState(""); const [status, setStatus] = useState("All"); const [source, setSource] = useState("All");
  const [editing, setEditing] = useState<any>(null);
  const [viewing, setViewing] = useState<any>(null);
  const [note, setNote] = useState("");
  const { confirm, node } = useConfirm();

  const filtered = useMemo(() => state.leads.filter((l) =>
    (status === "All" || l.status === status) &&
    (source === "All" || l.source === source) &&
    (l.name.toLowerCase().includes(q.toLowerCase()) || l.phone.includes(q) || l.service.toLowerCase().includes(q.toLowerCase()))
  ), [state.leads, q, status, source]);

  function saveLead() {
    if (!editing.name || !editing.phone) { toast("Name and phone are required.", "err"); return; }
    if (editing.id) {
      set((s) => ({ ...s, leads: s.leads.map((l) => l.id === editing.id ? { ...editing, history: [...l.history, { at: new Date().toISOString(), text: "Lead updated." }] } : l) }));
      toast("Lead updated.");
    } else {
      const id = uid("lead");
      set((s) => ({ ...s, leads: [{ ...editing, id, createdAt: new Date().toISOString(), history: [{ at: new Date().toISOString(), text: "Lead created manually." }] }, ...s.leads] }));
      toast("Lead created.");
    }
    setEditing(null);
  }

  async function del(id: string) {
    if (!(await confirm("Delete this lead? This only affects demo data."))) return;
    set((s) => ({ ...s, leads: s.leads.filter((l) => l.id !== id) }));
    toast("Lead deleted.");
  }

  function changeStatus(id: string, st: string) {
    set((s) => ({ ...s, leads: s.leads.map((l) => l.id === id ? { ...l, status: st, history: [...l.history, { at: new Date().toISOString(), text: `Status → ${st}` }] } : l) }));
    toast(`Lead status → ${st}.`);
  }

  function addNote() {
    if (!note.trim() || !viewing) return;
    set((s) => ({ ...s, leads: s.leads.map((l) => l.id === viewing.id ? { ...l, notes: note, history: [...l.history, { at: new Date().toISOString(), text: `Note: ${note}` }] } : l) }));
    setViewing((v: any) => ({ ...v, notes: note, history: [...v.history, { at: new Date().toISOString(), text: `Note: ${note}` }] }));
    setNote(""); toast("Note added.");
  }

  function scheduleFollowup() {
    if (!viewing) return;
    set((s) => ({ ...s, followups: [{ id: uid("fu"), title: `Follow-up — ${viewing.name}`, kind: "Estimate follow-up", leadId: viewing.id, due: new Date().toISOString(), status: "Scheduled", message: `Hi ${viewing.name.split(" ")[0]}, this is Clear Choice Home Cleaning Services following up on your ${viewing.service} inquiry. (Sample message — demo only.)` }, ...s.followups] }));
    toast("Follow-up scheduled.");
  }

  return (
    <div className="fade-in">
      <PageTitle title="Lead Management" sub="Create, qualify, and track every Clear Choice inquiry · Persisted in LocalStorage (demo data)" />
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="relative flex-1 min-w-[200px]"><Search size={15} className="absolute left-2 top-2.5 text-slate-400" /><input className="input !pl-8" placeholder="Search leads…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}><option>All</option>{LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input !w-auto" value={source} onChange={(e) => setSource(e.target.value)}><option>All</option>{LEAD_SOURCES.map((s) => <option key={s}>{s}</option>)}</select>
        <button className="btn btn-primary" onClick={() => setEditing({ name: "", phone: "", email: "", city: "", service: SERVICES[0].name, source: LEAD_SOURCES[0], status: "New", handling: "AI", notes: "" })}><Plus size={15} /> New Lead</button>
      </div>

      {filtered.length === 0 ? <Empty text="No leads match your filters. Create one to get started." /> : (
        <Card className="!p-0 overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead><tr><th className="th">Customer</th><th className="th">Contact</th><th className="th">Service</th><th className="th">Source</th><th className="th">Status</th><th className="th">Handling</th><th className="th">Created</th><th className="th">Actions</th></tr></thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="td font-semibold">{l.name}</td>
                  <td className="td">{l.phone}<br /><span className="text-xs text-slate-500">{l.email}</span></td>
                  <td className="td">{l.service}<br /><span className="text-xs text-slate-500">{l.city}</span></td>
                  <td className="td">{l.source}</td>
                  <td className="td">
                    <select className="input !w-auto !py-1 !text-xs" value={l.status} onChange={(e) => changeStatus(l.id, e.target.value)}>
                      {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="td"><Badge tone={l.handling === "AI" ? "violet" : l.handling === "Human" ? "blue" : "green"}>{l.handling}</Badge></td>
                  <td className="td text-xs">{new Date(l.createdAt).toLocaleDateString()}</td>
                  <td className="td"><div className="flex gap-1">
                    <button className="btn btn-outline !py-1 !px-2 !text-xs" onClick={() => setViewing(l)}>View</button>
                    <button className="btn btn-outline !py-1 !px-2 !text-xs" onClick={() => setEditing({ ...l })}><Pencil size={12} /></button>
                    <button className="btn btn-outline !py-1 !px-2 !text-xs" onClick={() => del(l.id)}><Trash2 size={12} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "Edit Lead" : "Create Lead"}>
        {editing && (
          <div className="space-y-3">
            <Field label="Full name *"><input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <Field label="Phone *"><input className="input" value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></Field>
            <Field label="Email"><input className="input" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></Field>
            <Field label="Address / City"><input className="input" value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Service"><select className="input" value={editing.service} onChange={(e) => setEditing({ ...editing, service: e.target.value })}>{SERVICES.map((s) => <option key={s.id}>{s.name}</option>)}</select></Field>
              <Field label="Source"><select className="input" value={editing.source} onChange={(e) => setEditing({ ...editing, source: e.target.value })}>{LEAD_SOURCES.map((s) => <option key={s}>{s}</option>)}</select></Field>
              <Field label="Status"><select className="input" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>{LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
              <Field label="Handling method"><select className="input" value={editing.handling} onChange={(e) => setEditing({ ...editing, handling: e.target.value })}>{["AI", "Human", "Hybrid"].map((s) => <option key={s}>{s}</option>)}</select></Field>
            </div>
            <Field label="Internal notes"><textarea className="input" rows={2} value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} /></Field>
            <div className="flex gap-2 justify-end"><button className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary" onClick={saveLead}>Save lead</button></div>
          </div>
        )}
      </Modal>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={`Lead — ${viewing?.name || ""}`} wide>
        {viewing && (
          <div className="space-y-3">
            <div className="grid md:grid-cols-2 gap-2 text-sm">
              <p><b>Phone:</b> {viewing.phone}</p><p><b>Email:</b> {viewing.email}</p>
              <p><b>Service:</b> {viewing.service}</p><p><b>Source:</b> {viewing.source}</p>
              <p><b>Status:</b> <Badge tone={statusTone(viewing.status)}>{viewing.status}</Badge></p><p><b>Handling:</b> {viewing.handling}</p>
            </div>
            <div><h4 className="font-bold text-sm mb-1">Internal notes</h4><p className="text-sm text-slate-600">{viewing.notes || "No notes yet."}</p></div>
            <div className="flex gap-2">
              <input className="input" placeholder="Add an internal note…" value={note} onChange={(e) => setNote(e.target.value)} />
              <button className="btn btn-outline" onClick={addNote}><UserPlus size={14} /> Add note</button>
              <button className="btn btn-outline" onClick={scheduleFollowup}><Clock size={14} /> Schedule follow-up</button>
            </div>
            <div><h4 className="font-bold text-sm mb-1">Lead history</h4>
              <ul className="text-xs space-y-1 max-h-40 overflow-y-auto">{viewing.history.map((h: any, i: number) => <li key={i} className="border-l-2 border-violet-300 pl-2"><b>{new Date(h.at).toLocaleString()}</b> — {h.text}</li>)}</ul>
            </div>
          </div>
        )}
      </Modal>
      {node}
    </div>
  );
}
