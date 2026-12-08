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

// ── Property capture & quoting (shared by AI receptionist, human workflow, estimates, calculator) ──

export interface EstRoom { id: string; name: string; length: number; width: number; qty: number; assumed: boolean; }

export interface EstimateInput {
  serviceId: string;
  frequency: string;
  basis: "measured" | "stated";   // which area figure prices the job
  rooms: EstRoom[];
  statedSqft: number;             // customer's own estimate of total area
  beds: number;
  baths: number;
  hours: number;
  addons: Record<string, number>;
  city: string;
}

export const DEFAULT_ROOM_SIZE: Record<string, [number, number]> = {
  Bedroom: [12, 12], Bathroom: [8, 10], Kitchen: [12, 14], "Living room": [16, 18], Office: [10, 12], Dining: [12, 12], Room: [10, 10],
};

const ROOM_KEYWORDS: [RegExp, string][] = [
  [/kitchen/, "Kitchen"], [/bath/, "Bathroom"], [/bed/, "Bedroom"], [/living/, "Living room"], [/office/, "Office"], [/dining/, "Dining"],
];

const NUM_WORDS: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };

export function measuredSqft(rooms: EstRoom[]) {
  return rooms.reduce((a, r) => a + r.length * r.width * r.qty, 0);
}

/** Parses a customer's free text (chat or transcript) for room sizes, stated area, beds/baths, and room counts. */
export function parsePropertyText(text: string) {
  const t = text.toLowerCase().replace(/×/g, "x");
  const rooms: EstRoom[] = [];
  const dimRe = /(\d+(?:\.\d+)?)\s*(?:ft|feet|')?\s*(?:x|\*|by)\s*(\d+(?:\.\d+)?)\s*(?:ft|feet|')?/g;
  let m: RegExpExecArray | null;
  while ((m = dimRe.exec(t))) {
    const before = t.slice(Math.max(0, m.index - 25), m.index);
    const kw = ROOM_KEYWORDS.find(([re]) => re.test(before));
    const name = kw ? kw[1] : "Room";
    rooms.push({ id: `p${rooms.length}-${m.index}`, name, length: +m[1], width: +m[2], qty: 1, assumed: false });
  }
  // Counted rooms without dimensions get a default size and are flagged as assumed.
  // If the customer gave a total area, counts only describe the home. Do not invent room sizes from them.
  const sqMatch = t.match(/(\d[\d,]*)\s*(?:sq\.?\s*ft|sqft|square f)/);
  const cntRe = /(\d+|one|two|three|four|five|six|a|an)\s+(kitchens?|bedrooms?|bathrooms?|baths?|living rooms?|offices?|dining rooms?)\b/g;
  while (!(sqMatch && rooms.length === 0) && (m = cntRe.exec(t))) {
    const qty = /^\d+$/.test(m[1]) ? +m[1] : NUM_WORDS[m[1]] ?? 1;
    const kw = ROOM_KEYWORDS.find(([re]) => re.test(m![2]))!;
    const name = kw[1];
    const already = rooms.filter((r) => r.name === name).reduce((a, r) => a + r.qty, 0);
    const extra = Math.max(0, qty - already);
    if (extra > 0) {
      const [l, w] = DEFAULT_ROOM_SIZE[name] ?? [10, 10];
      rooms.push({ id: `c${rooms.length}-${m.index}`, name, length: l, width: w, qty: extra, assumed: true });
    }
  }
  const sq = t.match(/(\d[\d,]*)\s*(?:sq\.?\s*ft|sqft|square f)/);
  const beds = t.match(/(\d+)\s*bed/), baths = t.match(/(\d+)\s*bath/);
  return {
    rooms,
    statedSqft: sq ? +sq[1].replace(/,/g, "") : undefined,
    beds: beds ? +beds[1] : undefined,
    baths: baths ? +baths[1] : undefined,
  };
}

export interface Quote {
  sqft: number;             // area used for pricing
  measured: number;         // from rooms
  stated: number;           // customer's figure
  discrepancy: boolean;     // stated and measured differ by more than 15%
  assumedRooms: number;     // rooms whose size is an assumption
  roomCount: number;
  result: CalcResult;
  alternative: CalcResult;  // same job priced on the other area basis
}

export function buildQuote(inp: EstimateInput, rc: RateCard): Quote {
  const measured = measuredSqft(inp.rooms);
  const stated = inp.statedSqft || 0;
  const roomCount = inp.rooms.reduce((a, r) => a + r.qty, 0);
  const assumedRooms = inp.rooms.filter((r) => r.assumed).reduce((a, r) => a + r.qty, 0);
  const discrepancy = measured > 0 && stated > 0 && Math.abs(measured - stated) / Math.max(measured, stated) > 0.15;
  const useSqft = inp.basis === "stated" ? stated : measured;
  const otherSqft = inp.basis === "stated" ? measured : stated;
  const base: Omit<PropertyInput, "sqft"> = { rooms: roomCount, beds: inp.beds, baths: inp.baths, hours: inp.hours, addons: inp.addons, frequency: inp.frequency };
  return {
    sqft: useSqft, measured, stated, discrepancy, assumedRooms, roomCount,
    result: calcService(inp.serviceId, { ...base, sqft: useSqft }, rc),
    alternative: calcService(inp.serviceId, { ...base, sqft: otherSqft }, rc),
  };
}
