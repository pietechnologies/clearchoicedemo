import { useMemo, useState } from "react";
import { Search, Play, FileText, Volume2 } from "lucide-react";
import { useStore } from "../store";
import { Card, PageTitle, Badge, Empty, Modal, SimNote } from "../components";

export default function Calls() {
  const { state } = useStore();
  const [q, setQ] = useState(""); const [method, setMethod] = useState("All"); const [outcome, setOutcome] = useState("All");
  const [selected, setSelected] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  const methods = ["All", ...Array.from(new Set(state.calls.map((c) => c.method)))];
  const outcomes = ["All", ...Array.from(new Set(state.calls.map((c) => c.outcome)))];

  const filtered = useMemo(() => state.calls.filter((c) =>
    (method === "All" || c.method === method) &&
    (outcome === "All" || c.outcome === outcome) &&
    (c.caller.toLowerCase().includes(q.toLowerCase()) || c.phone.includes(q) || c.outcome.toLowerCase().includes(q.toLowerCase()))
  ), [state.calls, q, method, outcome]);

  const sel = state.calls.find((c) => c.id === selected);
  const answered = state.calls.filter((c) => c.method !== "Missed").length;
  const missed = state.calls.filter((c) => c.method === "Missed").length;
  const aiHandled = state.calls.filter((c) => c.method.includes("AI")).length;
  const humanHandled = state.calls.filter((c) => c.method.includes("Human")).length;

  return (
    <div className="fade-in">
      <PageTitle title="Calls & Conversations" sub="Sample call records for Clear Choice Home Cleaning Services · Recordings are labelled demo audio — no real recordings are fabricated" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <Card><div className="text-xs font-bold text-slate-500 uppercase">Answered</div><div className="text-2xl font-extrabold">{answered}</div></Card>
        <Card><div className="text-xs font-bold text-slate-500 uppercase">Missed</div><div className="text-2xl font-extrabold text-red-600">{missed}</div></Card>
        <Card><div className="text-xs font-bold text-slate-500 uppercase">AI-handled</div><div className="text-2xl font-extrabold">{aiHandled}</div></Card>
        <Card><div className="text-xs font-bold text-slate-500 uppercase">Human-handled</div><div className="text-2xl font-extrabold">{humanHandled}</div></Card>
      </div>
      <Card className="mb-4">
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[200px]"><Search size={15} className="absolute left-2 top-2.5 text-slate-400" /><input className="input !pl-8" placeholder="Search caller, phone, outcome…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <select className="input !w-auto" value={method} onChange={(e) => setMethod(e.target.value)}>{methods.map((m) => <option key={m}>{m}</option>)}</select>
          <select className="input !w-auto" value={outcome} onChange={(e) => setOutcome(e.target.value)}>{outcomes.map((o) => <option key={o}>{o}</option>)}</select>
        </div>
      </Card>
      {filtered.length === 0 ? <Empty text="No calls match your filters." /> : (
        <Card className="!p-0 overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead><tr><th className="th">Caller</th><th className="th">Phone</th><th className="th">Date / Time</th><th className="th">Duration</th><th className="th">Handling</th><th className="th">Outcome</th><th className="th">Recording</th><th className="th">Lead</th><th className="th">Actions</th></tr></thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="td font-semibold">{c.caller}</td><td className="td">{c.phone}</td>
                  <td className="td">{new Date(c.at).toLocaleString()}</td><td className="td">{c.duration}</td>
                  <td className="td"><Badge tone={c.method === "Missed" ? "red" : c.method.includes("AI") ? "violet" : "blue"}>{c.method}</Badge></td>
                  <td className="td">{c.outcome}</td><td className="td text-xs">{c.recording}</td>
                  <td className="td">{c.leadId || "—"}</td>
                  <td className="td"><button className="btn btn-outline !py-1 !px-2 !text-xs" onClick={() => setSelected(c.id)}><FileText size={12} /> Details</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <Modal open={!!sel} onClose={() => setSelected(null)} title={`Call details — ${sel?.caller || ""}`} wide>
        {sel && (
          <div className="space-y-3">
            <div className="grid md:grid-cols-2 gap-2 text-sm">
              <p><b>Phone:</b> {sel.phone}</p><p><b>Date:</b> {new Date(sel.at).toLocaleString()}</p>
              <p><b>Duration:</b> {sel.duration}</p><p><b>Handling:</b> {sel.method}</p>
              <p><b>Outcome:</b> {sel.outcome}</p><p><b>Associated lead:</b> {sel.leadId || "—"}</p>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-1">Transcript</h4>
              <pre className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs whitespace-pre-wrap max-h-48 overflow-y-auto">{sel.transcript}</pre>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-1">Recording</h4>
              <p className="text-xs text-slate-500 mb-2">{sel.recording}. If recording is enabled through a voice provider, consent notices apply and recordings stay private.</p>
              <button className="btn btn-outline" onClick={() => setPlaying(playing === sel.id ? null : sel.id)}>
                <Volume2 size={14} /> {playing === sel.id ? "Stop sample audio" : "Play sample audio (demo)"}
              </button>
              {playing === sel.id && <div className="mt-2 text-xs bg-violet-50 border border-violet-200 rounded-lg p-2 flex items-center gap-2"><Play size={12} /> Playing labelled sample audio… (demo only — not a real call recording)</div>}
            </div>
            <SimNote>Live AI call history appears here automatically when live call events are available. Sample records above are demonstration data.</SimNote>
          </div>
        )}
      </Modal>
    </div>
  );
}
