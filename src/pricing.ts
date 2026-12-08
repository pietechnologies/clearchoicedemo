// ── Pricing engine ───────────────────────────────────────────────────────────
// Pure functions only. Every rate is entered by Clear Choice on the Rate card.
// No Clear Choice prices are built into the app. EXAMPLE_RATES is illustrative only.
import { SERVICES, money } from "./data";

export type Model = "sqft" | "room" | "hour" | "flat" | "bedbath" | "custom";

export interface ServiceRate {
  model: Model;
  rate: number | null;     // sqft: $/sq ft · room: $/room · hour: $/hour · flat: $ · bedbath: $/bedroom
  rate2: number | null;    // bedbath only: $/bathroom
  minimum: number | null;  // minimum charge for the base service
}

export interface AddOn { id: string; name: string; price: number | null; } // price per unit

export interface RateCard {
  services: Record<string, ServiceRate>;
  addons: AddOn[];
  frequencyAdj: Record<string, number>; // percent, owner-set. Positive = surcharge, negative = reduction.
}

export interface PropertyInput {
  sqft: number;
  rooms: number;
  beds: number;
  baths: number;
  hours: number;
  addons: Record<string, number>; // addon id → quantity
  frequency: string;
}

export interface CalcLine { label: string; amount: number; }

export interface CalcResult {
  status: "priced" | "custom" | "missing-rate";
  lines: CalcLine[];
  base: number;          // base service before minimum
  minimumApplied: boolean;
  addonsTotal: number;
  adjPct: number;
  total: number | null;  // null unless priced
  note: string;
}

export const FREQUENCY_OPTIONS = ["One-time", "Weekly", "Biweekly", "Monthly", "Custom / TBD"];

export const MODEL_LABEL: Record<Model, string> = {
  sqft: "Per square foot",
  room: "Per room",
  hour: "Per hour",
  flat: "Flat fee",
  bedbath: "Per bedroom + per bathroom",
  custom: "Custom estimate only",
};

export const ADDON_DEFAULTS: AddOn[] = [
  { id: "oven", name: "Inside oven", price: null },
  { id: "fridge", name: "Inside fridge", price: null },
  { id: "windows", name: "Interior windows (per window)", price: null },
  { id: "pethair", name: "Pet hair treatment", price: null },
  { id: "laundry", name: "Laundry (per load)", price: null },
  { id: "cabinets", name: "Inside cabinets (per cabinet)", price: null },
];

export function defaultRateCard(): RateCard {
  const services: Record<string, ServiceRate> = {};
  SERVICES.forEach((s) => {
    services[s.id] = s.custom
      ? { model: "custom", rate: null, rate2: null, minimum: null }
      : { model: "sqft", rate: null, rate2: null, minimum: null };
  });
  return {
    services,
    addons: ADDON_DEFAULTS.map((a) => ({ ...a })),
    frequencyAdj: { "One-time": 0, Weekly: 0, Biweekly: 0, Monthly: 0, "Custom / TBD": 0 },
  };
}

// Illustrative numbers for demonstrating the calculator. These are NOT Clear Choice prices.
export const EXAMPLE_RATES: Partial<Record<string, Partial<ServiceRate>>> = {
  deep: { model: "sqft", rate: 4, minimum: 150 },        // the $4/sq ft example from the brief
  standard: { model: "sqft", rate: 0.2, minimum: 120 },
  house: { model: "sqft", rate: 0.18, minimum: 120 },
  apartment: { model: "bedbath", rate: 40, rate2: 25, minimum: 100 },
  movein: { model: "sqft", rate: 4.5, minimum: 200 },
  moveout: { model: "sqft", rate: 4.5, minimum: 200 },
  recurring: { model: "sqft", rate: 0.16, minimum: 110 },
  onetime: { model: "sqft", rate: 0.2, minimum: 120 },
};

export function exampleRateCard(): RateCard {
  const rc = defaultRateCard();
  Object.entries(EXAMPLE_RATES).forEach(([id, r]) => { rc.services[id] = { ...rc.services[id], ...r } as ServiceRate; });
  rc.addons = rc.addons.map((a, i) => ({ ...a, price: [25, 20, 5, 30, 15, 6][i] }));
  rc.frequencyAdj = { "One-time": 0, Weekly: -10, Biweekly: -5, Monthly: -2, "Custom / TBD": 0 };
  return rc;
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function calcService(serviceId: string, inp: PropertyInput, rc: RateCard): CalcResult {
  const svc = SERVICES.find((s) => s.id === serviceId);
  const r = rc.services[serviceId];
  const empty = { lines: [], base: 0, minimumApplied: false, addonsTotal: 0, adjPct: 0, total: null };
  if (!svc || svc.custom || !r || r.model === "custom") {
    return { ...empty, status: "custom", note: "Custom project. No price is calculated. Send it to the approval queue." };
  }

  let base: number | null = null;
  let label = "";
  switch (r.model) {
    case "sqft": base = r.rate == null ? null : r.rate * inp.sqft; label = `${inp.sqft.toLocaleString()} sq ft × ${money(r.rate ?? 0)}`; break;
    case "room": base = r.rate == null ? null : r.rate * inp.rooms; label = `${inp.rooms} rooms × ${money(r.rate ?? 0)}`; break;
    case "hour": base = r.rate == null ? null : r.rate * inp.hours; label = `${inp.hours} hours × ${money(r.rate ?? 0)}`; break;
    case "flat": base = r.rate; label = "Flat fee"; break;
    case "bedbath":
      base = r.rate == null || r.rate2 == null ? null : r.rate * inp.beds + r.rate2 * inp.baths;
      label = `${inp.beds} bed × ${money(r.rate ?? 0)} + ${inp.baths} bath × ${money(r.rate2 ?? 0)}`; break;
  }
  if (base == null) {
    return { ...empty, status: "missing-rate", note: "Set this service's rate on the Rate card to calculate a price." };
  }

  const lines: CalcLine[] = [{ label, amount: round2(base) }];
  let effective = base;
  let minimumApplied = false;
  if (r.minimum && base < r.minimum) {
    effective = r.minimum;
    minimumApplied = true;
    lines.push({ label: `Minimum charge applied (base was ${money(round2(base))})`, amount: round2(r.minimum - base) });
  }

  let addonsTotal = 0;
  for (const a of rc.addons) {
    const qty = inp.addons[a.id] ?? 0;
    if (qty <= 0) continue;
    if (a.price == null) {
      return { ...empty, status: "missing-rate", note: `Set the price for add-on “${a.name}” on the Rate card.` };
    }
    const amt = round2(a.price * qty);
    addonsTotal += amt;
    lines.push({ label: `${a.name} × ${qty}`, amount: amt });
  }

  const adjPct = rc.frequencyAdj[inp.frequency] ?? 0;
  const subtotal = effective + addonsTotal;
  const adjAmt = round2(subtotal * (adjPct / 100));
  if (adjPct !== 0) lines.push({ label: `Frequency adjustment (${inp.frequency}, ${adjPct > 0 ? "+" : ""}${adjPct}% set by owner)`, amount: adjAmt });
  const total = round2(subtotal + adjAmt);

  return {
    status: "priced", lines, base: round2(base), minimumApplied,
    addonsTotal: round2(addonsTotal), adjPct, total,
    note: minimumApplied ? "Minimum charge applied." : "Priced from the Rate card.",
  };
}

export function totalsForAllRoutine(inp: PropertyInput, rc: RateCard) {
  return SERVICES.filter((s) => !s.custom).map((s) => ({ id: s.id, name: s.name, result: calcService(s.id, inp, rc) }));
}
