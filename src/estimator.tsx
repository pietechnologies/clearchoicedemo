import { useMemo, useState, type ReactNode } from "react";
import { Plus, Trash2, CheckCircle2, AlertTriangle, Info, Ruler, MapPin, CalendarClock } from "lucide-react";
import { uid } from "./store";
import { Field, Badge } from "./components";
import { SERVICES, SERVICE_AREAS, money, CLEANERS } from "./data";
import { buildQuote, measuredSqft, DEFAULT_ROOM_SIZE, MODEL_LABEL, FREQUENCY_OPTIONS, type EstimateInput, type RateCard, type Model, type EstRoom } from "./pricing";
import { useStore } from "./store";

export const EMPTY_ESTIMATE: EstimateInput = {
  serviceId: "deep", frequency: "One-time", basis: "measured", statedSqft: 0, beds: 2, baths: 1, hours: 4, addons: {}, city: "Alpharetta, GA",
  rooms: [
    { id: "r-bed", name: "Bedroom", length: 12, width: 12, qty: 1, assumed: false },
    { id: "r-kit", name: "Kitchen", length: 12, width: 14, qty: 1, assumed: true },
  ],
};

const PRESETS = ["Bedroom", "Bathroom", "Kitchen", "Living room", "Office", "Dining"];
const SLOTS = ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"];

/** Shared quote builder: service, property size (measured rooms or customer's estimate), add-ons, frequency, area and availability. */
export default function EstimateBuilder({ value, onChange, rc, showArea = true, showAvailability = true, footer }: {
  value: EstimateInput; onChange: (v: EstimateInput) => void; rc: RateCard; showArea?: boolean; showAvailability?: boolean; footer?: ReactNode;
}) {
  const { state } = useStore();
  const set = (patch: Partial<EstimateInput>) => onChange({ ...value, ...patch });
  const svc = SERVICES.find((s) => s.id === value.serviceId) ?? SERVICES[0];
  const q = useMemo(() => buildQuote(value, rc), [value, rc]);
  const model = (rc.services[svc.id]?.model ?? "sqft") as Model;

  const areaState = state.areas.includes(value.city) ? "active" : SERVICE_AREAS.includes(value.city) ? "inactive" : "unknown";
  const dateHint = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

  function setRoom(id: string, patch: Partial<EstRoom>) {
    set({ rooms: value.rooms.map((r) => (r.id === id ? { ...r, ...patch, assumed: false } : r)) });
  }
  function addRoom(name: string) {
    const [l, w] = DEFAULT_ROOM_SIZE[name] ?? [10, 10];
    set({ rooms: [...value.rooms, { id: uid("room"), name, length: l, width: w, qty: 1, assumed: true }] });
  }
  function removeRoom(id: string) { set({ rooms: value.rooms.filter((r) => r.id !== id) }); }
  function setAddon(id: string, qty: number) { set({ addons: { ...value.addons, [id]: Math.max(0, qty) } }); }

  const r = q.result;
  const warnings: { tone: "amber" | "red" | "blue"; text: string }[] = [];
  if (svc.custom) warnings.push({ tone: "amber", text: "Commercial or custom project. No automatic price is generated. It goes to the owner approval queue." });
  if (!svc.custom && r.status === "missing-rate") warnings.push({ tone: "red", text: r.note });
  if (q.discrepancy) warnings.push({ tone: "amber", text: `Customer estimated ${value.statedSqft.toLocaleString()} sq ft, but the measured rooms total ${q.measured.toLocaleString()} sq ft. The quote uses ${q.sqft.toLocaleString()} sq ft (${value.basis === "measured" ? "measured rooms" : "customer estimate"}). Confirm measurements before the offer is sent.` });
  if (q.assumedRooms > 0) warnings.push({ tone: "blue", text: `${q.assumedRooms} room${q.assumedRooms > 1 ? "s use" : " uses"} a typical assumed size. Confirm on the walkthrough.` });
  if (showArea && areaState !== "active") warnings.push({ tone: areaState === "inactive" ? "amber" : "red", text: areaState === "inactive" ? `${value.city} is configured but inactive. Confirm coverage before quoting.` : `${value.city} is not a configured service area.` });
  if (q.sqft === 0 && !svc.custom) warnings.push({ tone: "blue", text: "Add rooms or enter the customer's estimated sq ft to calculate a price." });

  return (
    <div className="grid lg:grid-cols-5 gap-4">
      <div className="lg:col-span-3 space-y-4">
        <div className="card p-4">
          <h3 className="section-h">Service</h3>
          <div className="grid md:grid-cols-2 gap-3">
            <Field label="Cleaning service">
              <select className="input" value={value.serviceId} onChange={(e) => set({ serviceId: e.target.value })}>
                {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name}{s.custom ? " (custom)" : ""}</option>)}
              </select>
            </Field>
            <Field label="Frequency">
              <select className="input" value={value.frequency} onChange={(e) => set({ frequency: e.target.value })}>{FREQUENCY_OPTIONS.map((f) => <option key={f}>{f}</option>)}</select>
            </Field>
          </div>
          {!svc.custom && <p className="text-xs text-slate-500 mt-2">Pricing model: {MODEL_LABEL[model]}</p>}
        </div>

        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <h3 className="section-h !mb-0 flex items-center gap-2"><Ruler size={14} className="text-indigo-600" /> Property size</h3>
            <div className="ml-auto seg">
              <button className={value.basis === "measured" ? "on" : ""} onClick={() => set({ basis: "measured" })}>Measured rooms</button>
              <button className={value.basis === "stated" ? "on" : ""} onClick={() => set({ basis: "stated" })}>Customer estimate</button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[480px]">
              <thead><tr><th className="th">Room</th><th className="th w-20">Length ft</th><th className="th w-20">Width ft</th><th className="th w-16">Qty</th><th className="th w-24">Sq ft</th><th className="th w-10"></th></tr></thead>
              <tbody>
                {value.rooms.map((rm) => (
                  <tr key={rm.id}>
                    <td className="td">
                      <div className="font-medium text-navy-900">{rm.name}</div>
                      {rm.assumed && <Badge tone="blue">Assumed size</Badge>}
                    </td>
                    <td className="td"><input className="input !py-1" type="number" min={0} value={rm.length} onChange={(e) => setRoom(rm.id, { length: +e.target.value })} aria-label={`${rm.name} length`} /></td>
                    <td className="td"><input className="input !py-1" type="number" min={0} value={rm.width} onChange={(e) => setRoom(rm.id, { width: +e.target.value })} aria-label={`${rm.name} width`} /></td>
                    <td className="td"><input className="input !py-1" type="number" min={1} value={rm.qty} onChange={(e) => setRoom(rm.id, { qty: Math.max(1, +e.target.value) })} aria-label={`${rm.name} quantity`} /></td>
                    <td className="td font-semibold tabular-nums">{(rm.length * rm.width * rm.qty).toLocaleString()}</td>
                    <td className="td"><button className="btn btn-ghost !p-1" aria-label={`Remove ${rm.name}`} onClick={() => removeRoom(rm.id)}><Trash2 size={14} /></button></td>
                  </tr>
                ))}
                {value.rooms.length === 0 && <tr><td className="td text-slate-400" colSpan={6}>No rooms added. Use the buttons below.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {PRESETS.map((p) => <button key={p} className="btn btn-outline !py-1 !px-2 !text-[11px]" onClick={() => addRoom(p)}><Plus size={11} /> {p}</button>)}
            <span className="ml-auto text-sm">Measured total: <b className="tabular-nums">{measuredSqft(value.rooms).toLocaleString()} sq ft</b></span>
          </div>

          <div className="grid md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100">
            <Field label="Customer's estimated total (sq ft)">
              <input className="input" type="number" min={0} value={value.statedSqft || ""} placeholder="e.g. 80" onChange={(e) => set({ statedSqft: +e.target.value })} />
            </Field>
            <Field label="Bedrooms"><input className="input" type="number" min={0} value={value.beds} onChange={(e) => set({ beds: +e.target.value })} /></Field>
            <Field label="Bathrooms"><input className="input" type="number" min={0} value={value.baths} onChange={(e) => set({ baths: +e.target.value })} /></Field>
          </div>
          {model === "hour" && <div className="mt-3 max-w-xs"><Field label="Estimated hours"><input className="input" type="number" min={0} step="0.5" value={value.hours} onChange={(e) => set({ hours: +e.target.value })} /></Field></div>}
        </div>

        <div className="card p-4">
          <h3 className="section-h">Add-ons</h3>
          {rc.addons.map((a) => (
            <div key={a.id} className="flex items-center gap-3 py-1.5 border-b border-slate-100 last:border-0 text-sm">
              <div className="flex-1">{a.name}</div>
              <div className="text-xs text-slate-500 w-28 text-right">{a.price == null ? "Rate not set" : `${money(a.price)} each`}</div>
              <input className="input !w-20" type="number" min={0} value={value.addons[a.id] ?? 0} onChange={(e) => setAddon(a.id, +e.target.value)} aria-label={`Quantity of ${a.name}`} />
            </div>
          ))}
        </div>

        {(showArea || showAvailability) && (
          <div className="card p-4">
            <div className="grid md:grid-cols-2 gap-3">
              {showArea && (
                <Field label="Service area (city)">
                  <select className="input" value={value.city} onChange={(e) => set({ city: e.target.value })}>{SERVICE_AREAS.map((a) => <option key={a}>{a}</option>)}</select>
                </Field>
              )}
              {showArea && (
                <div className="flex items-end text-sm">
                  {areaState === "active" && <Badge tone="green"><MapPin size={11} /> Within an active service area</Badge>}
                  {areaState === "inactive" && <Badge tone="amber"><MapPin size={11} /> Configured but inactive</Badge>}
                  {areaState === "unknown" && <Badge tone="red"><MapPin size={11} /> Not a configured service area</Badge>}
                </div>
              )}
            </div>
            {showAvailability && <AvailabilityStrip dateHint={dateHint} />}
          </div>
        )}
      </div>

      <div className="lg:col-span-2">
        <div className="card overflow-hidden lg:sticky lg:top-20">
          <div className="p-5 border-b border-slate-200">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{svc.name}</div>
            {svc.custom ? (
              <>
                <div className="text-xl font-bold text-navy-900 mt-1">Custom estimate</div>
                <p className="text-sm text-slate-600 mt-1">No price is calculated for this project type.</p>
              </>
            ) : r.status === "priced" ? (
              <>
                <div className="text-xs text-slate-500 mt-1">Estimated price</div>
                <div className="text-3xl font-bold text-navy-900 tabular-nums mt-0.5">{money(r.total ?? 0)}</div>
                <p className="text-xs text-slate-500 mt-1">Based on {q.sqft.toLocaleString()} sq ft · {value.frequency}{r.minimumApplied ? " · minimum charge applied" : ""}</p>
              </>
            ) : (
              <>
                <div className="text-lg font-bold text-navy-900 mt-1">No estimate yet</div>
                <p className="text-sm text-slate-600 mt-1">{r.note}</p>
              </>
            )}
          </div>

          <div className="p-5 space-y-4">
            {r.status === "priced" && (
              <div>
                <div className="section-h">Breakdown</div>
                <ul className="text-sm space-y-1.5">
                  {r.lines.map((l, i) => (
                    <li key={i} className="flex justify-between gap-3"><span className="text-slate-600">{l.label}</span><b className={`tabular-nums ${l.amount < 0 ? "text-emerald-700" : ""}`}>{money(l.amount)}</b></li>
                  ))}
                  <li className="flex justify-between border-t border-slate-200 pt-2 mt-2"><span className="font-semibold">Estimated total</span><b className="tabular-nums">{money(r.total ?? 0)}</b></li>
                </ul>
                {q.alternative.status === "priced" && q.alternative.total !== r.total && (
                  <p className="text-xs text-slate-500 mt-2">For comparison, the {value.basis === "measured" ? "customer estimate" : "measured rooms"} basis would give {money(q.alternative.total ?? 0)}.</p>
                )}
              </div>
            )}

            {warnings.length > 0 ? (
              <ul className="space-y-2">
                {warnings.map((w, i) => (
                  <li key={i} className={`text-xs rounded-lg p-2.5 flex gap-2 border ${w.tone === "red" ? "bg-red-50 border-red-200 text-red-800" : w.tone === "amber" ? "bg-amber-50 border-amber-200 text-amber-900" : "bg-slate-50 border-slate-200 text-slate-700"}`}>
                    {w.tone === "blue" ? <Info size={13} className="shrink-0 mt-0.5" /> : <AlertTriangle size={13} className="shrink-0 mt-0.5" />}{w.text}
                  </li>
                ))}
              </ul>
            ) : r.status === "priced" && (
              <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 flex gap-2"><CheckCircle2 size={13} className="shrink-0 mt-0.5" /> Ready to offer. Clear Choice confirms the final price with the customer after review.</p>
            )}
            {footer}
          </div>
        </div>
      </div>
    </div>
  );
}

function AvailabilityStrip({ dateHint }: { dateHint: string }) {
  const { state } = useStore();
  const [date, setDate] = useState(dateHint);
  const teams = CLEANERS.filter((c) => c !== "Unassigned").length;
  return (
    <div className="mt-4 pt-4 border-t border-slate-100">
      <Field label="Preferred date"><input className="input !w-auto" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      <div className="flex flex-wrap gap-2 mt-2">
        {SLOTS.map((t) => {
          const taken = state.bookings.filter((b) => b.date === date && b.time === t && b.status !== "Cancelled").length;
          const free = Math.max(0, teams - taken);
          return <span key={t} className={`badge ${free > 0 ? "badge-green" : "badge-gray"}`}><CalendarClock size={11} /> {t} · {free > 0 ? `${free} free` : "full"}</span>;
        })}
      </div>
      <p className="text-[11px] text-slate-500 mt-2">Simulated from the demo calendar. A slot is not confirmed until it is booked.</p>
    </div>
  );
}


/** Builds the lead + estimate records from the builder. Used by the calculator, estimate modal and human workflow. */
export function addEstimateWithLead(
  set: (fn: (s: any) => any) => void,
  value: EstimateInput, rc: RateCard, cust: { name: string; phone?: string; email?: string; source?: string; handling?: string }
) {
  const q = buildQuote(value, rc);
  const svc = SERVICES.find((s) => s.id === value.serviceId) ?? SERVICES[0];
  const leadId = uid("lead");
  const estId = uid("est");
  const now = new Date().toISOString();
  // Calculated total for reference only. The offered price is entered by Clear Choice later.
  const calculated = !svc.custom && q.result.status === "priced" ? q.result.total : null;
  const addonText = rc.addons.filter((a) => (value.addons[a.id] ?? 0) > 0).map((a) => `${a.name} × ${value.addons[a.id]}`).join(", ");
  const roomText = value.rooms.map((r) => `${r.qty} × ${r.name} ${r.length}×${r.width}${r.assumed ? " (assumed)" : ""}`).join("; ");
  const breakdown = q.result.lines.map((l) => `${l.label}: ${money(l.amount)}`).join("; ");
  const note = svc.custom
    ? "Custom project. No automatic price. Sent to the owner approval queue."
    : `Calculated total ${calculated != null ? money(calculated) : "not set (no rate)"}. Rooms: ${roomText || "none"}. Customer estimate: ${value.statedSqft || "not given"} sq ft. Breakdown: ${breakdown || "n/a"}`;
  set((s: any) => ({
    ...s,
    leads: [{ id: leadId, name: cust.name, phone: cust.phone || "(470) 555-0000", email: cust.email || "", city: value.city, service: svc.name, source: cust.source || "Website", status: "Estimate Sent", handling: cust.handling || "Human", notes: "Created with estimate.", createdAt: now, history: [{ at: now, text: "Lead created with estimate." }] }, ...s.leads],
    estimates: [{
      id: estId, leadId, customer: cust.name, service: svc.name, sqft: q.sqft, beds: value.beds, baths: value.baths, frequency: value.frequency,
      requirements: addonText, offeredPrice: null, offerStatus: "Not offered", status: "Pending Review", kind: svc.custom ? "Custom" : "Routine",
      createdAt: now, notes: note,
    }, ...s.estimates],
  }));
  return { leadId, estId, priced: calculated, custom: svc.custom, q, svc };
}
