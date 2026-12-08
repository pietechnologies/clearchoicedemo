import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, CalendarDays } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, Empty, Modal, Field, SimNote, statusTone, useConfirm } from "../components";
import { SERVICES, CLEANERS, BOOKING_STATUSES } from "../data";

type View = "day" | "week" | "month";

export default function Bookings() {
  const { state, set, toast } = useStore();
  const [view, setView] = useState<View>("week");
  const [anchor, setAnchor] = useState(new Date().toISOString().slice(0, 10));
  const [editing, setEditing] = useState<any>(null);
  const { confirm, node } = useConfirm();

  const anchorDate = new Date(anchor + "T12:00:00");
  const days = useMemo(() => {
    const arr: Date[] = [];
    if (view === "day") arr.push(new Date(anchorDate));
    else if (view === "week") { const d = new Date(anchorDate); d.setDate(d.getDate() - d.getDay()); for (let i = 0; i < 7; i++) { const x = new Date(d); x.setDate(d.getDate() + i); arr.push(x); } }
    else { const y = anchorDate.getFullYear(), mo = anchorDate.getMonth(); const first = new Date(y, mo, 1); first.setDate(first.getDate() - first.getDay()); for (let i = 0; i < 42; i++) { const x = new Date(first); x.setDate(first.getDate() + i); arr.push(x); } }
    return arr;
  }, [view, anchor]);

  const byDate = useMemo(() => {
    const map: Record<string, any[]> = {};
    state.bookings.forEach((b) => { (map[b.date] = map[b.date] || []).push(b); });
    return map;
  }, [state.bookings]);

  const slots = ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"];

  function save() {
    if (!editing.customer || !editing.date) { toast("Customer and date are required.", "err"); return; }
    if (editing.id) {
      set((s) => ({ ...s, bookings: s.bookings.map((b) => b.id === editing.id ? editing : b) }));
      toast("Appointment updated.");
    } else {
      set((s) => ({ ...s, bookings: [{ ...editing, id: uid("bk") }, ...s.bookings] }));
      toast("Appointment created (demo).");
    }
    setEditing(null);
  }

  async function del(id: string) {
    if (!(await confirm("Cancel this demo appointment?"))) return;
    set((s) => ({ ...s, bookings: s.bookings.filter((b) => b.id !== id) }));
    toast("Appointment cancelled (demo).");
  }

  function shift(n: number) {
    const d = new Date(anchorDate); d.setDate(d.getDate() + (view === "month" ? n * 30 : view === "week" ? n * 7 : n));
    setAnchor(d.toISOString().slice(0, 10));
  }

  return (
    <div className="fade-in">
      <PageTitle title="Booking Management" sub="Interactive appointment calendar for Clear Choice Home Cleaning Services" />
      <SimNote><b>Demo booking only. No appointment has been created in the client's actual Maidily account.</b></SimNote>
      <div className="flex flex-wrap items-center gap-2 mt-3 mb-4">
        <div className="flex gap-1">
          {(["day", "week", "month"] as View[]).map((v) => <button key={v} className={`btn ${view === v ? "btn-primary" : "btn-outline"} !capitalize`} onClick={() => setView(v)}>{v} view</button>)}
        </div>
        <button className="btn btn-outline" onClick={() => shift(-1)}>← Prev</button>
        <input className="input !w-auto" type="date" value={anchor} onChange={(e) => setAnchor(e.target.value)} />
        <button className="btn btn-outline" onClick={() => shift(1)}>Next →</button>
        <button className="btn btn-primary ml-auto" onClick={() => setEditing({ customer: "", service: SERVICES[0].name, date: anchor, time: "9:00 AM", cleaner: "Unassigned", status: "Confirmed", address: "", notes: "" })}><Plus size={15} /> New Appointment</button>
      </div>

      <Card>
        <h3 className="font-bold text-sm mb-2 flex items-center gap-1"><CalendarDays size={14} /> Available slots (demo): {slots.join(" · ")}</h3>
        <div className={`grid gap-2 ${view === "month" ? "grid-cols-7" : view === "week" ? "grid-cols-7" : "grid-cols-1"}`}>
          {days.map((d) => {
            const key = d.toISOString().slice(0, 10);
            const list = byDate[key] || [];
            return (
              <div key={key} className={`border rounded-lg p-2 min-h-[90px] ${key === anchor ? "border-violet-400 bg-violet-50/50" : "border-slate-200"}`}>
                <div className="text-[11px] font-bold text-slate-500 mb-1">{d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</div>
                {list.length === 0 && <div className="text-[11px] text-slate-400">Open</div>}
                {list.map((b) => (
                  <div key={b.id} className="bg-white border border-slate-200 rounded p-1.5 mb-1 text-[11px] cursor-pointer hover:border-violet-400" onClick={() => setEditing({ ...b })}>
                    <div className="font-bold">{b.customer}</div>
                    <div>{b.service}</div>
                    <div className="text-slate-500">{b.time} · {b.cleaner}</div>
                    <Badge tone={statusTone(b.status)}>{b.status}</Badge>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </Card>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "Edit Appointment" : "New Appointment"}>
        {editing && (
          <div className="space-y-3">
            <Field label="Customer name *"><input className="input" value={editing.customer} onChange={(e) => setEditing({ ...editing, customer: e.target.value })} /></Field>
            <Field label="Service"><select className="input" value={editing.service} onChange={(e) => setEditing({ ...editing, service: e.target.value })}>{SERVICES.map((s) => <option key={s.id}>{s.name}</option>)}</select></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Date *"><input className="input" type="date" value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} /></Field>
              <Field label="Time"><select className="input" value={editing.time} onChange={(e) => setEditing({ ...editing, time: e.target.value })}>{slots.map((t) => <option key={t}>{t}</option>)}</select></Field>
            </div>
            <Field label="Assigned cleaner"><select className="input" value={editing.cleaner} onChange={(e) => setEditing({ ...editing, cleaner: e.target.value })}>{CLEANERS.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Status"><select className="input" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>{BOOKING_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field label="Service address"><input className="input" value={editing.address} onChange={(e) => setEditing({ ...editing, address: e.target.value })} /></Field>
            <Field label="Notes"><input className="input" value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} /></Field>
            <div className="flex gap-2 justify-end">
              {editing.id && <button className="btn btn-danger mr-auto" onClick={() => { del(editing.id); setEditing(null); }}><Trash2 size={14} /> Cancel appointment</button>}
              <button className="btn btn-outline" onClick={() => setEditing(null)}>Close</button>
              <button className="btn btn-primary" onClick={save}><Pencil size={14} /> Save</button>
            </div>
          </div>
        )}
      </Modal>
      {node}
    </div>
  );
}
