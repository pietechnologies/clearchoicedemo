import { useMemo, useState } from "react";
import { Calculator as CalcIcon, Plus, Trash2, CheckCircle2, AlertTriangle, MapPin, CalendarClock, FileText, RotateCcw, Ruler } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, Field, SimNote } from "../components";
import { SERVICES, SERVICE_AREAS, money, PRICING_NOTE } from "../data";
import { calcService, totalsForAllRoutine, exampleRateCard, defaultRateCard, MODEL_LABEL, FREQUENCY_OPTIONS, round2, type RateCard, type PropertyInput, type Model } from "../pricing";
import { CLEANERS } from "../data";

interface Room { id: string; name: string; length: number; width: number; qty: number; }
const PRESETS: { name: string; length: number; width: number }[] = [
  { name: "Bedroom", length: 12, width: 12 },
  { name: "Bathroom", length: 8, width: 10 },
  { name: "Kitchen", length: 12, width: 14 },
  { name: "Living room", length: 16, width: 18 },
  { name: "Office", length: 10, width: 12 },
];
const SLOTS = ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"];
const TEAM_CAPACITY = CLEANERS.length - 1; // teams that can take one job at a time (excludes "Unassigned")

export default function Calculator({ go }: { go: (p: string) => void }) {
  const { state, set, toast } = useStore();
  const rc: RateCard = state.rateCard;

  const [serviceId, setServiceId] = useState("deep");
  const [frequency, setFrequency] = useState("One-time");
  const [mode, setMode] = useState<"rooms" | "sqft">("rooms");
  const [rooms, setRooms] = useState<Room[]>([
    { id: "r1", name: "Bedroom", length: 12, width: 12, qty: 2 },
    { id: "r2", name: "Bathroom", length: 8, width: 10, qty: 1 },
    { id: "r3", name: "Kitchen", length: 12, width: 14, qty: 1 },
  ]);
  const [manualSqft, setManualSqft] = useState(1500);
  const [beds, setBeds] = useState(3);
  const [baths, setBaths] = useState(2);
  const [hours, setHours] = useState(4);
  const [addons, setAddons] = useState<Record<string, number>>({});
  const [city, setCity] = useState("Alpharetta, GA");
  const [date, setDate] = useState(new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10));
  const [customer, setCustomer] = useState("");
  const [showRateCard, setShowRateCard] = useState(false);

  const roomSqft = rooms.reduce((a, r) => a + r.length * r.width * r.qty, 0);
  const roomCount = rooms.reduce((a, r) => a + r.qty, 0);
  const sqft = mode === "rooms" ? roomSqft : manualSqft;

  const inp: PropertyInput = { sqft, rooms: roomCount, beds, baths, hours, addons, frequency };
  const svc = SERVICES.find((s) => s.id === serviceId)!;
  const result = useMemo(() => calcService(serviceId, inp, rc), [serviceId, sqft, roomCount, beds, baths, hours, addons, frequency, rc]);
  const comparison = useMemo(() => totalsForAllRoutine(inp, rc), [sqft, roomCount, beds, baths, hours, addons, frequency, rc]);

  // Service area check
  const areaState: "active" | "inactive" | "unknown" =
    state.areas.includes(city) ? "active" : SERVICE_AREAS.includes(city) ? "inactive" : "unknown";

  // Simulated availability from the demo booking calendar
  const availability = SLOTS.map((t) => {
    const taken = state.bookings.filter((b) => b.date === date && b.time === t && b.status !== "Cancelled").length;
    return { t, free: Math.max(0, TEAM_CAPACITY - taken) };
  });

  function setRoom(id: string, patch: Partial<Room>) { setRooms((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r))); }
  function addRoom(p?: { name: string; length: number; width: number }) {
    setRooms((rs) => [...rs, { id: uid("room"), name: p?.name ?? "Room", length: p?.length ?? 10, width: p?.width ?? 10, qty: 1 }]);
  }
  function removeRoom(id: string) { setRooms((rs) => rs.filter((r) => r.id !== id)); }

  function setAddon(id: string, qty: number) { setAddons((a) => ({ ...a, [id]: Math.max(0, qty) })); }

  function createEstimate() {
    if (!customer.trim()) { toast("Enter the customer name first.", "err"); return; }
    if (areaState !== "active") { toast("Confirm the service area first. Only active areas can be quoted.", "err"); return; }
    if (svc.custom) { createCustom(); return; }
    if (result.status !== "priced" || result.total == null) { toast(result.note, "err"); return; }
    const breakdown = result.lines.map((l) => `${l.label}: ${money(l.amount)}`).join("; ");
    set((s) => ({
      ...s,
      estimates: [{
        id: uid("est"), leadId: "", customer, service: svc.name, sqft, beds, baths, frequency,
        requirements: Object.entries(addons).filter(([, q]) => q > 0).map(([id, q]) => `${rc.addons.find((a) => a.id === id)?.name} × ${q}`).join(", "),
        offeredPrice: result.total, offerStatus: "Not offered", status: "Pending Review", kind: "Routine",
        createdAt: new Date().toISOString(), notes: `Calculator (${city}): ${breakdown}`,
      }, ...s.estimates],
    }));
    toast(`Estimate created at ${money(result.total)} — pending review before it is offered.`);
    go("estimates");
  }

  function createCustom() {
    set((s) => ({
      ...s,
      estimates: [{
        id: uid("est"), leadId: "", customer, service: svc.name, sqft, beds, baths, frequency,
        requirements: "Commercial or custom project — details collected by calculator.", offeredPrice: null, offerStatus: "Not offered",
        status: "Pending Review", kind: "Custom", createdAt: new Date().toISOString(), notes: "Custom project — no price calculated. Sent to approval queue.",
      }, ...s.estimates],
    }));
    toast("Custom project sent to the approval queue. No price was generated.");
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
  const isCustomService = svc.custom || result.status === "custom";

  return (
    <div className="fade-in">
      <PageTitle title="Pricing Calculator" sub="Calculate estimates from the Rate card you set · Room sizes, add-ons, frequency, service area and availability" />
      <SimNote>{PRICING_NOTE} <b>Example rates</b> (from “Load example rates”) are illustrative only and are not Clear Choice prices.</SimNote>

      <div className="grid lg:grid-cols-5 gap-4 mt-4">
        {/* ── Inputs ───────────────────────── */}
        <div className="lg:col-span-3 space-y-4">
          <Card>
            <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><CalcIcon size={15} className="text-indigo-600" /> Service & frequency</h3>
            <div className="grid md:grid-cols-2 gap-3">
              <Field label="Cleaning service">
                <select className="input" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                  {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name}{s.custom ? " (custom)" : ""}</option>)}
                </select>
              </Field>
              <Field label="Frequency">
                <select className="input" value={frequency} onChange={(e) => setFrequency(e.target.value)}>{FREQUENCY_OPTIONS.map((f) => <option key={f}>{f}</option>)}</select>
              </Field>
            </div>
            {!svc.custom && <p className="text-xs text-slate-500 mt-2">Pricing model: <b>{MODEL_LABEL[(rc.services[serviceId]?.model ?? "sqft") as Model]}</b></p>}
          </Card>

          <Card>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <h3 className="font-bold text-sm flex items-center gap-2"><Ruler size={15} className="text-indigo-600" /> Property size</h3>
              <div className="ml-auto flex rounded-lg border border-slate-200 overflow-hidden text-xs font-semibold">
                <button className={`px-3 py-1.5 ${mode === "rooms" ? "bg-indigo-600 text-white" : "bg-white text-slate-600"}`} onClick={() => setMode("rooms")}>By room</button>
                <button className={`px-3 py-1.5 ${mode === "sqft" ? "bg-indigo-600 text-white" : "bg-white text-slate-600"}`} onClick={() => setMode("sqft")}>Total sq ft</button>
              </div>
            </div>

            {mode === "rooms" ? (
              <>
                <div className="flex flex-wrap gap-1 mb-3">
                  {PRESETS.map((p) => <button key={p.name} className="btn btn-outline !py-1 !px-2 !text-[11px]" onClick={() => addRoom(p)}><Plus size={11} /> {p.name} {p.length}×{p.width}</button>)}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[520px]">
                    <thead><tr><th className="th">Room</th><th className="th w-24">Length (ft)</th><th className="th w-24">Width (ft)</th><th className="th w-20">Qty</th><th className="th w-28">Sq ft</th><th className="th w-10"></th></tr></thead>
                    <tbody>
                      {rooms.map((r) => (
                        <tr key={r.id}>
                          <td className="td"><input className="input" value={r.name} onChange={(e) => setRoom(r.id, { name: e.target.value })} /></td>
                          <td className="td"><input className="input" type="number" min={0} value={r.length} onChange={(e) => setRoom(r.id, { length: +e.target.value })} /></td>
                          <td className="td"><input className="input" type="number" min={0} value={r.width} onChange={(e) => setRoom(r.id, { width: +e.target.value })} /></td>
                          <td className="td"><input className="input" type="number" min={0} value={r.qty} onChange={(e) => setRoom(r.id, { qty: +e.target.value })} /></td>
                          <td className="td font-semibold">{(r.length * r.width * r.qty).toLocaleString()}</td>
                          <td className="td"><button className="btn btn-ghost !p-1" aria-label="Remove room" onClick={() => removeRoom(r.id)}><Trash2 size={14} /></button></td>
                        </tr>
                      ))}
                      {rooms.length === 0 && <tr><td className="td text-slate-400" colSpan={6}>No rooms yet. Add a room above.</td></tr>}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <button className="btn btn-outline !text-xs" onClick={() => addRoom()}><Plus size={12} /> Add room</button>
                  <div className="text-sm">Total: <b>{roomSqft.toLocaleString()} sq ft</b> · {roomCount} rooms</div>
                </div>
              </>
            ) : (
              <Field label="Total square feet"><input className="input" type="number" min={0} value={manualSqft} onChange={(e) => setManualSqft(+e.target.value)} /></Field>
            )}

            <div className="grid grid-cols-3 gap-3 mt-4">
              <Field label="Bedrooms"><input className="input" type="number" min={0} value={beds} onChange={(e) => setBeds(+e.target.value)} /></Field>
              <Field label="Bathrooms"><input className="input" type="number" min={0} value={baths} onChange={(e) => setBaths(+e.target.value)} /></Field>
              <Field label="Est. hours"><input className="input" type="number" min={0} step="0.5" value={hours} onChange={(e) => setHours(+e.target.value)} /></Field>
            </div>
          </Card>

          <Card>
            <h3 className="font-bold text-sm mb-3">Add-ons</h3>
            {rc.addons.map((a) => (
              <div key={a.id} className="flex items-center gap-3 py-1.5 border-b border-slate-100 last:border-0 text-sm">
                <div className="flex-1">{a.name}</div>
                <div className="text-xs text-slate-500 w-28 text-right">{a.price == null ? "Price not set" : `${money(a.price)} each`}</div>
                <input className="input !w-20" type="number" min={0} value={addons[a.id] ?? 0} onChange={(e) => setAddon(a.id, +e.target.value)} aria-label={`Quantity of ${a.name}`} />
              </div>
            ))}
          </Card>

          <Card>
            <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><MapPin size={15} className="text-indigo-600" /> Service area & availability</h3>
            <div className="grid md:grid-cols-2 gap-3">
              <Field label="City">
                <select className="input" value={city} onChange={(e) => setCity(e.target.value)}>{SERVICE_AREAS.map((a) => <option key={a}>{a}</option>)}</select>
              </Field>
              <div className="flex items-end">
                {areaState === "active" && <Badge tone="green"><CheckCircle2 size={12} /> Within an active service area</Badge>}
                {areaState === "inactive" && <Badge tone="amber"><AlertTriangle size={12} /> Configured but inactive. Team to verify.</Badge>}
                {areaState === "unknown" && <Badge tone="red"><AlertTriangle size={12} /> Not a configured service area</Badge>}
              </div>
            </div>
            <div className="mt-4">
              <Field label="Preferred date"><input className="input !w-auto" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
              <div className="flex flex-wrap gap-2 mt-2">
                {availability.map((a) => (
                  <span key={a.t} className={`text-xs font-semibold px-3 py-1.5 rounded-lg border ${a.free > 0 ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-slate-100 border-slate-200 text-slate-400 line-through"}`}>
                    <CalendarClock size={11} className="inline mr-1" />{a.t} · {a.free > 0 ? `${a.free} team${a.free > 1 ? "s" : ""} free` : "Full"}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 mt-2">Simulated from the demo calendar ({TEAM_CAPACITY} teams). Not a confirmed slot until the team books it.</p>
            </div>
          </Card>
        </div>

        {/* ── Result ───────────────────────── */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="!p-0 overflow-hidden lg:sticky lg:top-4">
            <div className="bg-indigo-600 text-white p-5">
              <div className="text-[11px] font-bold uppercase tracking-widest text-indigo-200">{svc.name}</div>
              {isCustomService ? (
                <>
                  <div className="text-2xl font-extrabold mt-1">Custom estimate</div>
                  <p className="text-sm text-indigo-100 mt-1">No price is calculated for commercial or custom projects.</p>
                </>
              ) : result.status === "priced" ? (
                <>
                  <div className="text-4xl font-extrabold mt-1">{money(result.total ?? 0)}</div>
                  <p className="text-sm text-indigo-100 mt-1">{sqft.toLocaleString()} sq ft · {frequency}{result.minimumApplied ? " · minimum applied" : ""}</p>
                </>
              ) : (
                <>
                  <div className="text-2xl font-extrabold mt-1">Price not available</div>
                  <p className="text-sm text-indigo-100 mt-1">{result.note}</p>
                </>
              )}
            </div>

            <div className="p-5 space-y-4">
              {result.status === "priced" && (
                <div>
                  <div className="text-xs font-bold uppercase text-slate-500 mb-2">Breakdown</div>
                  <ul className="text-sm space-y-1.5">
                    {result.lines.map((l, i) => (
                      <li key={i} className="flex justify-between gap-3"><span className="text-slate-600">{l.label}</span><b className={l.amount < 0 ? "text-emerald-700" : ""}>{money(l.amount)}</b></li>
                    ))}
                    <li className="flex justify-between border-t border-slate-200 pt-2 mt-2 text-base"><span className="font-bold">Total</span><b>{money(result.total ?? 0)}</b></li>
                  </ul>
                </div>
              )}

              <div>
                <div className="text-xs font-bold uppercase text-slate-500 mb-2">Checks</div>
                <ul className="text-xs space-y-1.5">
                  <li className="flex gap-2">{areaState === "active" ? <CheckCircle2 size={13} className="text-emerald-600 shrink-0" /> : <AlertTriangle size={13} className="text-amber-600 shrink-0" />}{areaState === "active" ? "Service area confirmed" : "Service area must be confirmed before a quote is issued"}</li>
                  <li className="flex gap-2">{result.status === "priced" ? <CheckCircle2 size={13} className="text-emerald-600 shrink-0" /> : <AlertTriangle size={13} className="text-amber-600 shrink-0" />}{result.status === "priced" ? "Rate card complete for this service" : result.note}</li>
                  <li className="flex gap-2"><AlertTriangle size={13} className="text-slate-400 shrink-0" />Price is an estimate until it is agreed with the customer.</li>
                </ul>
              </div>

              <Field label="Customer name (to create estimate)">
                <input className="input" value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="e.g. Sarah Johnson" />
              </Field>
              <button className="btn btn-primary w-full justify-center" onClick={createEstimate} disabled={!isCustomService && result.status !== "priced"}>
                <FileText size={14} /> {isCustomService ? "Send to custom approval queue" : "Create estimate at this price"}
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* ── Comparison ───────────────────── */}
      <Card className="mt-4">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <h3 className="font-bold text-sm">Same property, all routine services</h3>
          <span className="text-xs text-slate-500">Uses the same rooms, add-ons and frequency. Custom services are excluded.</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead><tr><th className="th">Service</th><th className="th">Model</th><th className="th">Total</th><th className="th">Note</th></tr></thead>
            <tbody>
              {comparison.map((c) => (
                <tr key={c.id} className={c.id === serviceId ? "bg-indigo-50/60" : ""}>
                  <td className="td font-semibold">{c.name}</td>
                  <td className="td text-xs text-slate-600">{MODEL_LABEL[(rc.services[c.id]?.model ?? "sqft") as Model]}</td>
                  <td className="td font-bold">{c.result.total != null ? money(c.result.total) : <span className="text-slate-400 font-normal">Not set</span>}</td>
                  <td className="td text-xs text-slate-500">{c.result.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ── Rate card editor ─────────────── */}
      <Card className="mt-4">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h3 className="font-bold text-sm">Rate card (set by Clear Choice)</h3>
          <div className="ml-auto flex gap-2">
            <button className="btn btn-outline !text-xs" onClick={() => { set((s) => ({ ...s, rateCard: exampleRateCard() })); toast("Example rates loaded. These are illustrative, not Clear Choice prices."); }}>Load example rates</button>
            <button className="btn btn-outline !text-xs" onClick={() => { set((s) => ({ ...s, rateCard: defaultRateCard() })); toast("Rate card cleared."); }}><RotateCcw size={12} /> Clear all rates</button>
            <button className="btn btn-outline !text-xs" onClick={() => setShowRateCard(!showRateCard)}>{showRateCard ? "Hide" : "Show"} rate card</button>
          </div>
        </div>
        <p className="text-xs text-slate-500 mb-3">Rates stay blank until Clear Choice agrees them. Nothing is priced by default.</p>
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
                <div className="text-xs font-bold uppercase text-slate-500 mb-2">Add-on prices</div>
                {rc.addons.map((a) => (
                  <div key={a.id} className="flex items-center gap-2 py-1 text-sm">
                    <span className="flex-1">{a.name}</span>
                    <input className="input !w-28 !py-1" type="number" min={0} step="0.01" placeholder="Not set" value={a.price ?? ""} onChange={(e) => setAddonPrice(a.id, numOrNull(e.target.value))} />
                  </div>
                ))}
              </div>
              <div>
                <div className="text-xs font-bold uppercase text-slate-500 mb-2">Frequency adjustment (%, owner-set)</div>
                {Object.entries(rc.frequencyAdj).map(([f, v]) => (
                  <div key={f} className="flex items-center gap-2 py-1 text-sm">
                    <span className="flex-1">{f}</span>
                    <input className="input !w-28 !py-1" type="number" step="1" value={v} onChange={(e) => setFreq(f, +e.target.value)} />
                  </div>
                ))}
                <p className="text-[11px] text-slate-500 mt-2">Use 0 unless the owner has agreed an adjustment. Negative values reduce the price.</p>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
