import { useRef, useState } from "react";
import { Download, Upload, RotateCcw, Trash2, DatabaseBackup, KeyRound, ShieldCheck, Power } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, Field, SimNote, useConfirm } from "../components";
import { SERVICE_AREAS, AI_SYSTEM_PROMPT, BUSINESS, buildSeed } from "../data";
import { VapiService } from "../services";

export default function Settings() {
  const { state, set, reset, toast } = useStore();
  const [vapiKey, setVapiKey] = useState(state.settings.vapiKey);
  const [vapiAssistant, setVapiAssistant] = useState(state.settings.vapiAssistant);
  const [newArea, setNewArea] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const { confirm, node } = useConfirm();
  const configured = VapiService.isConfigured(state.settings.vapiKey, state.settings.vapiAssistant);

  function saveVapi() {
    if (vapiKey.trim().length > 0 && /secret|private|sk_/i.test(vapiKey) && vapiKey.startsWith("sk_")) {
      toast("That looks like a PRIVATE key. Only public, browser-safe keys belong here.", "err");
      return;
    }
    set((s) => ({ ...s, settings: { ...s.settings, vapiKey: vapiKey.trim(), vapiAssistant: vapiAssistant.trim() } }));
    toast("Public AI voice settings saved in this browser (public values only).");
  }

  function clearVapi() {
    setVapiKey(""); setVapiAssistant("");
    set((s) => ({ ...s, settings: { ...s.settings, vapiKey: "", vapiAssistant: "" } }));
    toast("AI voice settings cleared. Simulated mode is active.", "info");
  }

  function toggleArea(a: string) {
    set((s) => ({ ...s, areas: s.areas.includes(a) ? s.areas.filter((x) => x !== a) : [...s.areas, a] }));
  }

  function addArea() {
    const v = newArea.trim();
    if (!v) return;
    set((s) => ({ ...s, areas: s.areas.includes(v) ? s.areas : [...s.areas, v] }));
    setNewArea("");
    toast("Service area added (demo). Confirm coverage with the team before promising service.");
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "clearchoice-demo-data.json"; a.click();
    URL.revokeObjectURL(url);
    toast("Demo data exported (JSON). Contains no API keys if you have not added any.");
  }

  function importData(file: File) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const p = JSON.parse(String(r.result));
        if (!p.leads || !p.estimates) throw new Error("Invalid demo file");
        set(() => ({ ...p, settings: { ...p.settings, vapiKey: state.settings.vapiKey, vapiAssistant: state.settings.vapiAssistant } }));
        toast("Demo data imported.");
      } catch (e: any) { toast(`Import failed: ${e.message}`, "err"); }
    };
    r.readAsText(file);
  }

  async function loadSample() {
    const seed = buildSeed();
    set(() => ({ ...seed, settings: state.settings }));
    toast("Sample data loaded.");
  }

  async function doReset() {
    if (!(await confirm("Reset ALL demo data to the sample dataset? Your local edits will be lost. Saved AI voice public settings are kept."))) return;
    const seed = buildSeed();
    set(() => ({ ...seed, settings: state.settings }));
    toast("Demo data reset to sample dataset.");
  }

  async function doClear() {
    if (!(await confirm("Clear ALL demo records (leads, calls, estimates, bookings, follow-ups)? This cannot be undone except by reloading sample data."))) return;
    const seed = buildSeed();
    set(() => ({ ...seed, leads: [], estimates: [], bookings: [], calls: [], followups: [], lsaLeads: [], syncLogs: [], posts: [], reviewDrafts: [], settings: state.settings }));
    toast("All demo records cleared.", "info");
  }

  return (
    <div className="fade-in">
      <PageTitle title="Settings & Integrations" sub="Browser-safe configuration only · Demo data management" />

      <Card className="mb-4">
        <h3 className="font-bold mb-2">Integration Status</h3>
        <table className="w-full text-sm">
          <thead><tr><th className="th">Integration</th><th className="th">Status</th><th className="th">What it means</th></tr></thead>
          <tbody>
            <tr><td className="td font-semibold">AI voice (live web calls)</td><td className="td">{configured ? <Badge tone="green">LIVE (when started)</Badge> : <Badge tone="gray">NOT CONNECTED</Badge>}</td><td className="td text-xs">{configured ? "Public key + Assistant ID saved. Real calls start only when the visitor presses Start Live Vapi Call." : "Add public key + assistant ID to enable live calls. Simulated conversation mode remains available."}</td></tr>
            <tr><td className="td font-semibold">Maidily booking & customer system</td><td className="td"><Badge tone="amber">SIMULATED</Badge></td><td className="td text-xs">Mock service only. Requires secure backend configuration and authorized credentials.</td></tr>
            <tr><td className="td font-semibold">Google Local Services Ads</td><td className="td"><Badge tone="amber">SIMULATED</Badge></td><td className="td text-xs">Sample campaign data. Live campaigns NOT connected. Requires secure backend configuration.</td></tr>
            <tr><td className="td font-semibold">Google Business Profile</td><td className="td"><Badge tone="amber">SIMULATED</Badge></td><td className="td text-xs">Demo profile and posts. Nothing is published to Google. Requires secure backend configuration.</td></tr>
            <tr><td className="td font-semibold">Google Search Console / rankings</td><td className="td"><Badge tone="gray">NOT CONNECTED</Badge></td><td className="td text-xs">SEO metrics are sample values. Requires secure backend configuration.</td></tr>
            <tr><td className="td font-semibold">Email / SMS messaging</td><td className="td"><Badge tone="gray">NOT CONNECTED</Badge></td><td className="td text-xs">No messages are sent to customers. Requires secure backend configuration.</td></tr>
          </tbody>
        </table>
        <p className="text-xs text-slate-500 mt-2">Legend: <b>LIVE</b> = connected to a real provider with authorized credentials · <b>SIMULATED</b> = interactive demo behavior only · <b>NOT CONNECTED</b> = no connection exists.</p>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <Card>
          <h3 className="font-bold mb-2 flex items-center gap-2"><KeyRound size={16} /> AI voice configuration (public values only)</h3>
          <div className="space-y-3">
            <Field label="Public API key"><input className="input" type="password" value={vapiKey} onChange={(e) => setVapiKey(e.target.value)} placeholder="Public key (browser-safe)" /></Field>
            <Field label="Assistant ID"><input className="input" value={vapiAssistant} onChange={(e) => setVapiAssistant(e.target.value)} placeholder="Web assistant ID" /></Field>
            <div className="flex gap-2"><button className="btn btn-primary" onClick={saveVapi}>Save public settings</button><button className="btn btn-outline" onClick={clearVapi}><Power size={14} /> Clear</button></div>
            <SimNote>Only the public key and assistant ID are stored, in the browser. Private provider secrets must never be entered here — they require secure backend configuration. Voice agent configuration is managed by the administrator in the voice platform dashboard.</SimNote>
          </div>
        </Card>
        <Card>
          <h3 className="font-bold mb-2 flex items-center gap-2"><ShieldCheck size={16} /> Security Notes</h3>
          <ul className="text-sm space-y-1 list-disc pl-5 text-slate-600">
            <li>No private API keys, tokens or secrets are stored in LocalStorage or committed to Git.</li>
            <li>The voice library is loaded only when a live call is attempted.</li>
            <li>Microphone permission is requested only for live calls.</li>
            <li>Call recordings, if enabled through a voice provider, require consent notices and private storage.</li>
          </ul>
        </Card>
      </div>

      <Card className="mb-4">
        <h3 className="font-bold mb-2">Service Areas ({state.areas.length} active of {SERVICE_AREAS.length} configured)</h3>
        <p className="text-xs text-slate-500 mb-3">Activate or deactivate locations. The receptionist checks these before offering service. A listed city does not guarantee availability.</p>
        <div className="flex flex-wrap gap-2 mb-3">
          {SERVICE_AREAS.map((a) => (
            <button key={a} onClick={() => toggleArea(a)} className={`text-xs px-2.5 py-1.5 rounded-full border font-semibold transition ${state.areas.includes(a) ? "bg-emerald-50 border-emerald-300 text-emerald-800" : "bg-slate-100 border-slate-200 text-slate-400 line-through"}`}>{a}</button>
          ))}
        </div>
        <div className="flex gap-2 max-w-md"><input className="input" placeholder="Add another city (e.g. Woodstock, GA)" value={newArea} onChange={(e) => setNewArea(e.target.value)} /><button className="btn btn-outline" onClick={addArea}>Add</button></div>
      </Card>

      <Card className="mb-4">
        <h3 className="font-bold mb-2">AI Receptionist System Prompt (reference)</h3>
        <pre className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-3 whitespace-pre-wrap max-h-56 overflow-y-auto">{AI_SYSTEM_PROMPT}</pre>
        <p className="text-xs text-slate-500 mt-2">Use this as the instruction set for the AI voice assistant. Contact: {BUSINESS.phone} · {BUSINESS.email}.</p>
      </Card>

      <Card>
        <h3 className="font-bold mb-2 flex items-center gap-2"><DatabaseBackup size={16} /> Demo Data Management</h3>
        <p className="text-xs text-slate-500 mb-3">Data is stored in this browser's LocalStorage (key <code>clearchoice-demo-v1</code>). No production database is used.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-outline" onClick={loadSample}><Upload size={14} /> Load Sample Data</button>
          <button className="btn btn-outline" onClick={doReset}><RotateCcw size={14} /> Reset Demo Data</button>
          <button className="btn btn-outline" onClick={exportData}><Download size={14} /> Export Demo Data</button>
          <button className="btn btn-outline" onClick={() => fileRef.current?.click()}><Upload size={14} /> Import Demo Data</button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} />
          <button className="btn btn-danger" onClick={doClear}><Trash2 size={14} /> Clear Demo Data</button>
        </div>
        <p className="text-[11px] text-slate-400 mt-3">Sample data reference: {state.leads.length} leads · {state.calls.length} calls · {state.estimates.length} estimates · {state.bookings.length} bookings · {state.followups.length} follow-ups.</p>
      </Card>
      {node}
    </div>
  );
}
