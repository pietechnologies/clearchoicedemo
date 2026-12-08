import { useState } from "react";
import { FileSignature, CheckCircle2, Lock } from "lucide-react";
import { useStore } from "../store";
import { Card, PageTitle, Badge, SimNote, Field } from "../components";
import { BUSINESS, money } from "../data";

export default function Agreement() {
  const { state, set, toast } = useStore();
  const s = state.settings;
  const [approvals, setApprovals] = useState<Record<string, "Pending" | "Approved (written)" | "Declined">>({
    lsa: "Pending", addl: "Pending", custom: "Pending", extra: "Pending",
  });
  const [limits, setLimits] = useState({ callMinutes: s.callMinutes, inquiries: s.inquiries, humanHours: s.humanHours, afterHours: s.afterHours, followupVolume: s.followupVolume, reporting: s.reporting });

  const approvalRows = [
    { id: "lsa", label: "Google LSA monthly budget", note: `Current approved budget: ${money(state.lsaBudget)} (sample). Client-controlled. Increases require written client approval.` },
    { id: "addl", label: "Additional advertising budget", note: "Any increase beyond the approved budget requires written approval." },
    { id: "custom", label: "Custom estimates", note: "Commercial, post-construction and custom projects are quoted only after owner approval." },
    { id: "extra", label: "Additional service charges", note: "Any extra telephony, usage or add-on service requires written approval." },
  ] as const;

  function saveLimits() {
    set((st) => ({ ...st, settings: { ...st.settings, ...limits } }));
    toast("Service limits saved (demo configuration).");
  }

  return (
    <div className="fade-in">
      <PageTitle title="Proposed Service Agreement" sub={`Proposed commercial package for ${BUSINESS.short} · Prepared by ${BUSINESS.developedBy}`} />
      <SimNote>This is a PROPOSAL for demonstration. It is not a signed contract. Figures are configurable examples.</SimNote>

      <Card className="mt-4 mb-4 border-2 !border-violet-400">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <div className="text-xs font-bold uppercase text-violet-700">TPT Management Fee</div>
            <div className="text-4xl font-extrabold">${BUSINESS.managementFee}<span className="text-lg text-slate-500">/month</span></div>
            <div className="text-xs text-slate-500">Proposed. Separate from ad spend, Maidily subscription and third-party costs.</div>
          </div>
          <div className="flex-1 min-w-[260px] text-sm text-slate-600">Covers TPT operation of the AI receptionist, lead management, follow-up automation, SEO and Google profile management, and reporting, within the service limits below.</div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <Card>
          <h3 className="font-bold mb-2">Cost Breakdown (clearly separated)</h3>
          <table className="w-full text-sm">
            <thead><tr><th className="th">Item</th><th className="th">Amount</th><th className="th">Included?</th></tr></thead>
            <tbody>
              <tr><td className="td">TPT management fee</td><td className="td font-bold">${BUSINESS.managementFee}/mo</td><td className="td"><Badge tone="green">Proposed</Badge></td></tr>
              <tr><td className="td">Google advertising budget (LSA)</td><td className="td">{money(state.lsaBudget)}/mo sample — client-controlled</td><td className="td"><Badge tone="amber">NOT included</Badge></td></tr>
              <tr><td className="td">Maidily subscription</td><td className="td">Billed by Maidily (client account)</td><td className="td"><Badge tone="amber">NOT included</Badge></td></tr>
              <tr><td className="td">Third-party software costs</td><td className="td">Varies (e.g. voice/telephony provider)</td><td className="td"><Badge tone="amber">NOT included</Badge></td></tr>
              <tr><td className="td">Additional telephony or usage charges</td><td className="td">Only if configured and approved</td><td className="td"><Badge tone="amber">NOT included</Badge></td></tr>
            </tbody>
          </table>
          <p className="text-xs text-slate-500 mt-2">Do not assume advertising spend or third-party subscriptions are included unless explicitly configured in a signed agreement.</p>
        </Card>

        <Card>
          <h3 className="font-bold mb-2">Service Limits (configurable)</h3>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Monthly call minutes"><input className="input" type="number" value={limits.callMinutes} onChange={(e) => setLimits({ ...limits, callMinutes: +e.target.value })} /></Field>
            <Field label="Monthly inquiries"><input className="input" type="number" value={limits.inquiries} onChange={(e) => setLimits({ ...limits, inquiries: +e.target.value })} /></Field>
            <Field label="Human coverage hours"><input className="input" value={limits.humanHours} onChange={(e) => setLimits({ ...limits, humanHours: e.target.value })} /></Field>
            <Field label="After-hours handling"><input className="input" value={limits.afterHours} onChange={(e) => setLimits({ ...limits, afterHours: e.target.value })} /></Field>
            <Field label="Follow-up volume"><input className="input" value={limits.followupVolume} onChange={(e) => setLimits({ ...limits, followupVolume: e.target.value })} /></Field>
            <Field label="Reporting frequency"><input className="input" value={limits.reporting} onChange={(e) => setLimits({ ...limits, reporting: e.target.value })} /></Field>
          </div>
          <p className="text-xs text-slate-500 mt-2">Limits are finite and listed here. No unlimited coverage or unlimited call handling is implied.</p>
          <button className="btn btn-primary mt-3" onClick={saveLimits}>Save limits</button>
        </Card>
      </div>

      <Card className="mb-4">
        <h3 className="font-bold mb-2 flex items-center gap-2"><FileSignature size={16} /> Approval Section</h3>
        <div className="divide-y divide-slate-100">
          {approvalRows.map((r) => (
            <div key={r.id} className="py-3 flex flex-wrap gap-3 items-center">
              <div className="flex-1 min-w-[240px]"><div className="font-semibold text-sm">{r.label}</div><div className="text-xs text-slate-500">{r.note}</div></div>
              <Badge tone={approvals[r.id] === "Approved (written)" ? "green" : approvals[r.id] === "Declined" ? "red" : "amber"}>{approvals[r.id]}</Badge>
              <button className="btn btn-outline !py-1 !text-xs" onClick={() => { setApprovals({ ...approvals, [r.id]: "Approved (written)" }); toast("Written approval recorded (demo only)."); }}><CheckCircle2 size={12} /> Record written approval</button>
              <button className="btn btn-outline !py-1 !text-xs" onClick={() => { setApprovals({ ...approvals, [r.id]: "Declined" }); toast("Declined (demo)."); }}>Decline</button>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-600 mt-3 flex items-center gap-1"><Lock size={12} /> All advertising budget increases require written client approval.</p>
      </Card>

      <Card>
        <h3 className="font-bold mb-2">Proposed Monthly Service — Summary</h3>
        <p className="text-sm text-slate-600">TPT management: <b>${BUSINESS.managementFee}/month</b>. Advertising budget, Maidily subscription, third-party software and usage charges are separate and are billed only as configured. Client: {BUSINESS.name}, {BUSINESS.address}. Contact: {BUSINESS.contact}.</p>
      </Card>
    </div>
  );
}
