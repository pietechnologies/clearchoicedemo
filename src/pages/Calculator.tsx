import { useState } from "react";
import { FileText, RotateCcw } from "lucide-react";
import { useStore } from "../store";
import { Card, PageTitle, Field, SimNote } from "../components";
import EstimateBuilder, { EMPTY_ESTIMATE, addEstimateWithLead } from "../estimator";
import { SERVICES, PRICING_NOTE, money } from "../data";
import { exampleRateCard, defaultRateCard, MODEL_LABEL, type RateCard, type EstimateInput, type Model } from "../pricing";

export default function Calculator({ go }: { go: (p: string) => void }) {
  const { state, set, toast } = useStore();
  const rc: RateCard = state.rateCard;
  const [value, setValue] = useState<EstimateInput>(EMPTY_ESTIMATE);
  const [customer, setCustomer] = useState("");
  const [showRateCard, setShowRateCard] = useState(false);

  function createEstimate() {
    if (!customer.trim()) { toast("Enter the customer name to create the estimate.", "err"); return; }
    const out = addEstimateWithLead(set, value, rc, { name: customer, source: "Website", handling: "Human" });
    if (!out.custom && out.priced == null) { toast("Set this service's rate on the Rate card first.", "err"); return; }
    toast(out.custom ? "Custom project sent to the approval queue. No price was generated." : `Estimate created at ${money(out.priced ?? 0)}. Review it before the offer is sent.`);
    go("estimates");
  }

  function setRate(id: string, patch: Partial<RateCard["services"][string]>) {
    set((s) => ({ ...s, rateCard: { ...s.rateCard, services: { ...s.rateCard.services, [id]: { ...s.rateCard.services[id], ...patch } } } }));
  }
  function setAddonPrice(id: string, price: number | null) {
    set((s) => ({ ...s, rateCard: { ...s.rateCard, addons: s.rateCard.addons.map((a) => (a.id === id ? { ...a, price } : a)) } }));
  }
  function setFreq(f: string, v: number) {
    set((s) => ({ ...s, rateCard: { ...s.rateCard, frequencyAdj: { ...s.rateCard.frequencyAdj, [f]: v } } }));
  }
  const numOrNull = (v: string) => (v === "" ? null : Number(v));

  return (
    <div className="fade-in">
      <PageTitle title="Pricing Calculator" sub="Build an estimate from room sizes or the customer's estimated square footage. The same engine drives the AI receptionist and the human workflow." />
      <SimNote>{PRICING_NOTE} Example rates are illustrative and are not Clear Choice's agreed prices. Replace them in the Rate card below.</SimNote>

      <div className="mt-4">
        <EstimateBuilder
          value={value}
          onChange={setValue}
          rc={rc}
          footer={
            <div className="space-y-2 pt-1">
              <Field label="Customer name (to create the estimate)">
                <input className="input" value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="e.g. Sarah Johnson" />
              </Field>
              <button className="btn btn-primary w-full justify-center" onClick={createEstimate}><FileText size={14} /> Create estimate</button>
            </div>
          }
        />
      </div>

      <Card className="mt-4 p-4">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h3 className="section-h !mb-0">Rate card</h3>
          <div className="ml-auto flex flex-wrap gap-2">
            <button className="btn btn-outline !text-xs" onClick={() => { set((s) => ({ ...s, rateCard: exampleRateCard() })); toast("Illustrative rates loaded."); }}>Load illustrative rates</button>
            <button className="btn btn-outline !text-xs" onClick={() => { set((s) => ({ ...s, rateCard: defaultRateCard() })); toast("Rate card cleared."); }}><RotateCcw size={12} /> Clear all rates</button>
            <button className="btn btn-outline !text-xs" onClick={() => setShowRateCard(!showRateCard)}>{showRateCard ? "Hide" : "Edit"} rate card</button>
          </div>
        </div>
        <p className="text-xs text-slate-500 mb-3">Rates are set by Clear Choice. A service without a rate shows "No estimate yet" instead of a price.</p>
        {showRateCard && (
          <div className="space-y-5">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[720px]">
                <thead><tr><th className="th">Service</th><th className="th">Model</th><th className="th">Rate ($)</th><th className="th">Second rate ($)</th><th className="th">Minimum ($)</th></tr></thead>
                <tbody>
                  {SERVICES.map((s) => {
                    const r = rc.services[s.id];
                    if (!r) return null;
                    return (
                      <tr key={s.id}>
                        <td className="td font-semibold">{s.name}</td>
                        <td className="td">
                          {s.custom ? <span className="text-xs text-slate-500">Custom estimate only</span> : (
                            <select className="input !py-1" value={r.model} onChange={(e) => setRate(s.id, { model: e.target.value as Model })}>
                              {(["sqft", "room", "hour", "flat", "bedbath"] as Model[]).map((m) => <option key={m} value={m}>{MODEL_LABEL[m]}</option>)}
                            </select>
                          )}
                        </td>
                        <td className="td">{s.custom ? "—" : <input className="input !py-1" type="number" min={0} step="0.01" placeholder="Not set" value={r.rate ?? ""} onChange={(e) => setRate(s.id, { rate: numOrNull(e.target.value) })} />}</td>
                        <td className="td">{s.custom || r.model !== "bedbath" ? "—" : <input className="input !py-1" type="number" min={0} step="0.01" placeholder="Not set" value={r.rate2 ?? ""} onChange={(e) => setRate(s.id, { rate2: numOrNull(e.target.value) })} />}</td>
                        <td className="td">{s.custom ? "—" : <input className="input !py-1" type="number" min={0} step="0.01" placeholder="None" value={r.minimum ?? ""} onChange={(e) => setRate(s.id, { minimum: numOrNull(e.target.value) })} />}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <div className="section-h">Add-on prices</div>
                {rc.addons.map((a) => (
                  <div key={a.id} className="flex items-center gap-2 py-1 text-sm">
                    <span className="flex-1">{a.name}</span>
                    <input className="input !w-28 !py-1" type="number" min={0} step="0.01" placeholder="Not set" value={a.price ?? ""} onChange={(e) => setAddonPrice(a.id, numOrNull(e.target.value))} />
                  </div>
                ))}
              </div>
              <div>
                <div className="section-h">Frequency adjustment (%)</div>
                {Object.entries(rc.frequencyAdj).map(([f, v]) => (
                  <div key={f} className="flex items-center gap-2 py-1 text-sm">
                    <span className="flex-1">{f}</span>
                    <input className="input !w-28 !py-1" type="number" step="1" value={v} onChange={(e) => setFreq(f, +e.target.value)} />
                  </div>
                ))}
                <p className="text-[11px] text-slate-500 mt-2">Use 0 unless Clear Choice has agreed an adjustment. Negative values reduce the price.</p>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
