import { useState } from "react";
import { BellRing, CheckCircle2, MessageSquare, Star, PhoneMissed, FileCheck, CalendarCheck } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, SimNote, Empty } from "../components";

const WORKFLOWS = [
  { id: "missed", title: "Missed Call", icon: PhoneMissed, steps: ["Call is missed", "Lead record is created", "Follow-up task is scheduled", "Sample follow-up message is sent (simulated)", "Staff marks lead contacted"] },
  { id: "estimate", title: "Estimate Follow-up", icon: FileCheck, steps: ["Estimate is sent", "Customer has not responded", "Follow-up reminder is created", "Staff sends reminder (simulated)", "Estimate status updates"] },
  { id: "booking", title: "Booking Follow-up", icon: CalendarCheck, steps: ["Booking confirmed", "Sample confirmation generated", "Reminder scheduled", "Job completion status updated", "Customer review request generated"] },
];

export default function FollowUps() {
  const { state, set, toast } = useStore();
  const [active, setActive] = useState("missed");
  const [filter, setFilter] = useState("All");
  const [msgPreview, setMsgPreview] = useState<any>(null);

  const list = state.followups.filter((f) => filter === "All" || f.status === filter);
  const overdue = state.followups.filter((f) => f.status === "Scheduled" || f.status === "Pending").length;

  function setStatus(id: string, status: string) {
    set((s) => ({ ...s, followups: s.followups.map((f) => f.id === id ? { ...f, status } : f) }));
    toast(`Follow-up → ${status}.`);
  }

  function runWorkflow(id: string) {
    const now = new Date().toISOString();
    if (id === "missed") {
      const leadId = uid("lead");
      set((s) => ({
        ...s,
        leads: [{ id: leadId, name: "Missed caller (sample)", phone: "(470) 555-0123", email: "", city: "Roswell, GA", service: "Deep Cleaning", source: "Phone Calls", status: "New", handling: "AI", notes: "Missed call — lead auto-created (simulated).", createdAt: now, history: [{ at: now, text: "Missed call recorded." }] }, ...s.leads],
        calls: [{ id: uid("call"), caller: "Missed caller (sample)", phone: "(470) 555-0123", at: now, duration: "0:00", method: "Missed", outcome: "Missed — follow-up scheduled", transcript: "(No conversation — call was not answered.)", recording: "None", leadId }, ...s.calls],
        followups: [{ id: uid("fu"), title: "Missed call callback — Roswell", kind: "Missed call", leadId, due: now, status: "Scheduled", message: "Hi, this is Clear Choice Home Cleaning Services returning your call. How can we help with your cleaning? (Sample message — not sent.)" }, ...s.followups],
      }));
      toast("Missed call recorded: lead created and follow-up scheduled (demo).");
    } else if (id === "estimate") {
      const est = state.estimates.find((e) => e.status === "Awaiting Customer");
      set((s) => ({ ...s, followups: [{ id: uid("fu"), title: `Estimate reminder — ${est?.customer || "Sample customer"}`, kind: "Estimate follow-up", leadId: est?.leadId || "", due: now, status: "Scheduled", message: "Hi, just checking in on the estimate from Clear Choice Home Cleaning Services. Reply or call (470) 622-8884. (Sample — not sent.)" }, ...s.followups] }));
      toast("Estimate reminder created (demo). No message was sent.");
    } else {
      set((s) => ({ ...s, followups: [{ id: uid("fu"), title: "Review request — completed job (sample)", kind: "Review request", leadId: "", due: now, status: "Pending", message: "Thank you for choosing Clear Choice Home Cleaning Services! If you were happy with your clean, would you share a quick review? (Sample — not sent.)" }, ...s.followups] }));
      toast("Review request generated (demo). Nothing was sent or posted.");
    }
  }

  const wf = WORKFLOWS.find((w) => w.id === active)!;

  return (
    <div className="fade-in">
      <PageTitle title="Follow-up Automation" sub="Missed-call, estimate and booking follow-ups · all messages are sample drafts" />
      <SimNote>Customer messages shown here are <b>sample drafts only</b>. Nothing is sent to real customers in this demo.</SimNote>

      <div className="grid lg:grid-cols-3 gap-4 mt-4">
        <Card className="lg:col-span-1">
          <h3 className="font-bold mb-2">Workflows</h3>
          <div className="space-y-2">
            {WORKFLOWS.map((w) => (
              <button key={w.id} onClick={() => setActive(w.id)} className={`w-full text-left border rounded-lg p-3 transition ${active === w.id ? "border-violet-500 bg-violet-50" : "border-slate-200 hover:border-violet-300"}`}>
                <div className="font-semibold text-sm flex items-center gap-2"><w.icon size={15} /> {w.title}</div>
              </button>
            ))}
          </div>
          <div className="mt-4"><h4 className="font-bold text-sm mb-2">{wf.title} steps</h4>
            <ol className="space-y-1 text-sm">{wf.steps.map((s, i) => <li key={i} className="flex gap-2"><span className="w-5 h-5 rounded-full bg-violet-600 text-white text-[11px] flex items-center justify-center shrink-0">{i + 1}</span>{s}</li>)}</ol>
            <button className="btn btn-primary w-full mt-3" onClick={() => runWorkflow(active)}><BellRing size={14} /> Run this workflow</button>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <h3 className="font-bold">Follow-up Queue</h3><Badge tone="amber">{overdue} open</Badge>
            <select className="input !w-auto ml-auto !py-1" value={filter} onChange={(e) => setFilter(e.target.value)}>{["All", "Scheduled", "Pending", "Sent (sample)", "Done"].map((s) => <option key={s}>{s}</option>)}</select>
          </div>
          {list.length === 0 ? <Empty text="No follow-ups match this filter." /> : (
            <div className="divide-y divide-slate-100 max-h-[480px] overflow-y-auto">
              {list.map((f) => (
                <div key={f.id} className="py-2 flex flex-wrap gap-2 items-center text-sm">
                  <div className="flex-1 min-w-[200px]"><div className="font-semibold">{f.title}</div><div className="text-xs text-slate-500">{f.kind} · {new Date(f.due).toLocaleString()}</div></div>
                  <Badge tone={f.status === "Done" ? "green" : f.status === "Scheduled" ? "blue" : "amber"}>{f.status}</Badge>
                  <button className="btn btn-outline !py-1 !text-xs" onClick={() => setMsgPreview(f)}><MessageSquare size={12} /> Message</button>
                  <button className="btn btn-outline !py-1 !text-xs" onClick={() => setStatus(f.id, "Sent (sample)")}>Send reminder (sim.)</button>
                  <button className="btn btn-outline !py-1 !text-xs" onClick={() => setStatus(f.id, "Done")}><CheckCircle2 size={12} /> Done</button>
                </div>
              ))}
            </div>
          )}
          {msgPreview && (
            <div className="mt-3 border border-violet-200 bg-violet-50 rounded-lg p-3 text-sm">
              <div className="flex justify-between"><b>Sample message draft</b><button className="text-xs underline" onClick={() => setMsgPreview(null)}>Close</button></div>
              <p className="mt-1">{msgPreview.message}</p>
            </div>
          )}
          <div className="mt-4 text-xs text-slate-500 flex items-center gap-1"><Star size={12} /> Review requests are generated after completed bookings and are sample drafts only.</div>
        </Card>
      </div>
    </div>
  );
}
