// ── Service layer ────────────────────────────────────────────────────────────
// All integrations are SIMULATED behind this layer so real APIs can be swapped
// in later without touching the UI. Nothing here talks to a real backend.

import { BUSINESS } from "./data";

export interface ServiceResult { ok: boolean; message: string; data?: unknown; }

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const MaidilyService = {
  status: "SIMULATED" as const,
  async testConnection(): Promise<ServiceResult> {
    await delay(600);
    return { ok: true, message: "Mock Maidily endpoint responded (SIMULATED — no real connection)." };
  },
  async syncCustomers(count: number): Promise<ServiceResult> {
    await delay(800);
    return { ok: true, message: `Checked ${count} demo customers · 0 changes (SIMULATED).`, data: { checked: count } };
  },
  async syncJobs(count: number): Promise<ServiceResult> {
    await delay(800);
    return { ok: true, message: `Checked ${count} demo jobs · 2 status updates (SIMULATED).`, data: { checked: count } };
  },
  async checkAvailability(date: string): Promise<ServiceResult> {
    await delay(500);
    return { ok: true, message: `Demo availability for ${date}: 9:00 AM, 11:00 AM, 1:00 PM, 3:00 PM open (SIMULATED).`, data: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"] };
  },
  async createCustomer(name: string): Promise<ServiceResult> {
    await delay(600);
    return { ok: true, message: `Demo customer "${name}" created in mock Maidily (SIMULATED — not in the real account).`, data: { maidilyId: "MOCK-" + Math.floor(Math.random() * 9000 + 1000) } };
  },
  async createBooking(customer: string, service: string): Promise<ServiceResult> {
    await delay(600);
    return { ok: true, message: `Demo booking for ${customer} · ${service} created in mock Maidily (SIMULATED).`, data: { jobId: "MOCK-JOB-" + Math.floor(Math.random() * 9000 + 1000) } };
  },
};

export const LsaService = {
  status: "SIMULATED" as const,
  async fetchLeads(): Promise<ServiceResult> {
    await delay(500);
    return { ok: true, message: "Sample LSA leads loaded (SIMULATED — no live Google connection)." };
  },
};

export const GbpService = {
  status: "SIMULATED" as const,
  async fetchProfile(): Promise<ServiceResult> {
    await delay(400);
    return { ok: true, message: `${BUSINESS.name} profile loaded as demo data (SIMULATED — nothing published).` };
  },
};

export const VapiService = {
  isConfigured(vapiKey: string, assistantId: string) {
    return Boolean(vapiKey.trim() && assistantId.trim());
  },
  async startWebCall(vapiKey: string, assistantId: string) {
    // Dynamic import so the SDK only loads when a real call is attempted.
    const { default: Vapi } = await import("@vapi-ai/web");
    const vapi = new Vapi(vapiKey);
    const call = await vapi.start(assistantId);
    return { vapi, call };
  },
};

export function downloadCSV(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
