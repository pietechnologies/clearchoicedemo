import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, AlertTriangle, CheckCircle2, Info, Download } from "lucide-react";
import { useStore } from "./store";
import { DEMO_NOTICE } from "./data";
import { downloadCSV } from "./services";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`card p-4 ${className}`}>{children}</div>;
}

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h1 className="text-xl font-extrabold tracking-tight">{title}</h1>
      {sub && <p className="text-sm text-slate-500 mt-0.5">{sub}</p>}
    </div>
  );
}

const STAT_GRADIENTS = [
  "from-violet-500 to-fuchsia-500", "from-blue-500 to-cyan-400", "from-emerald-500 to-teal-400",
  "from-amber-400 to-orange-500", "from-pink-500 to-rose-400", "from-indigo-500 to-violet-500",
];
const STAT_TEXT = ["text-violet-700", "text-blue-700", "text-emerald-700", "text-amber-700", "text-pink-700", "text-indigo-700"];

export function Stat({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: string }) {
  let h = 0; for (const ch of label) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const i = h % STAT_GRADIENTS.length;
  return (
    <div className="card p-4 overflow-hidden relative">
      <div className={`stat-bar bg-gradient-to-r ${STAT_GRADIENTS[i]}`} />
      <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</div>
      <div className={`text-2xl font-extrabold mt-1 ${accent || STAT_TEXT[i]}`}>{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
}

export function Badge({ children, tone = "gray" }: { children: ReactNode; tone?: string }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function statusTone(s: string): string {
  const map: Record<string, string> = {
    New: "blue", Contacted: "violet", Qualified: "violet", "Estimate Sent": "amber",
    "Awaiting Approval": "amber", Booked: "green", Completed: "green", Lost: "red",
    Draft: "gray", "Pending Review": "amber", "Awaiting Customer": "amber", Approved: "green",
    Rejected: "red", "Converted to Booking": "green", Confirmed: "green", Pending: "amber",
    Cancelled: "red", Rescheduled: "violet", Scheduled: "blue", Success: "green", Failed: "red",
    Invalid: "red", "Review requested": "amber", Published: "green",
  };
  return map[s] || "gray";
}

export function Empty({ text }: { text: string }) {
  return <div className="card p-8 text-center text-sm text-slate-500">{text}</div>;
}

export function DemoBanner() {
  return (
    <div className="sidebar-bg text-white px-4 py-2 flex flex-wrap items-center gap-3 text-xs">
      <span className="badge badge-amber">DEMO MODE</span>
      <span className="flex-1 min-w-[220px]">{DEMO_NOTICE}</span>
      <span className="hidden md:inline text-slate-300">Clear Choice Home Cleaning Services · Powered by The Pie Technologies (TPT)</span>
    </div>
  );
}

export function SimNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-2 items-start bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900">
      <AlertTriangle size={14} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  // Rendered in a portal so it always centres in the browser window, above the sidebar and header.
  return createPortal(
    <div className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 lg:pl-72 fade-in" onMouseDown={onClose} role="presentation">
      <div
        role="dialog" aria-modal="true" aria-label={title}
        className={`relative w-full ${wide ? "max-w-3xl" : "max-w-xl"} max-h-[88vh] flex flex-col rounded-2xl bg-white shadow-2xl ring-1 ring-violet-200 overflow-hidden`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-blue-500" />
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-violet-100">
          <h2 className="font-extrabold text-navy-900 tracking-tight">{title}</h2>
          <button aria-label="Close" className="w-8 h-8 rounded-lg text-slate-500 hover:bg-violet-50 hover:text-violet-700 flex items-center justify-center" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 no-print">
      {toasts.map((t) => (
        <div key={t.id} className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm shadow-lg max-w-sm fade-in ${t.kind === "err" ? "bg-red-600 text-white" : t.kind === "info" ? "sidebar-bg text-white" : "bg-emerald-600 text-white"}`}>
          {t.kind === "err" ? <AlertTriangle size={16} className="mt-0.5" /> : t.kind === "info" ? <Info size={16} className="mt-0.5" /> : <CheckCircle2 size={16} className="mt-0.5" />}
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div><label className="label">{label}</label>{children}</div>;
}

export function CsvButton({ filename, rows, label = "Download CSV" }: { filename: string; rows: string[][]; label?: string }) {
  const { toast } = useStore();
  return (
    <button className="btn btn-outline" onClick={() => { downloadCSV(filename, rows); toast("CSV downloaded."); }}>
      <Download size={14} /> {label}
    </button>
  );
}

export function useConfirm() {
  const [msg, setMsg] = useState<string | null>(null);
  const confirm = (m: string) => new Promise<boolean>((resolve) => {
    setMsg(m);
    (window as any).__confirmResolve = resolve;
  });
  const node = (
    <Modal open={!!msg} onClose={() => { setMsg(null); (window as any).__confirmResolve?.(false); }} title="Please confirm">
      <p className="text-sm mb-4">{msg}</p>
      <div className="flex gap-2 justify-end">
        <button className="btn btn-outline" onClick={() => { setMsg(null); (window as any).__confirmResolve?.(false); }}>Cancel</button>
        <button className="btn btn-danger" onClick={() => { setMsg(null); (window as any).__confirmResolve?.(true); }}>Confirm</button>
      </div>
    </Modal>
  );
  return { confirm, node };
}

export function GuideCaption({ title, explain, tryThis, onHide }: { title: string; explain: string; tryThis: string[]; onHide: () => void }) {
  return (
    <div className="fade-in mb-4 rounded-2xl p-[1px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-blue-500 shadow-lg">
      <div className="rounded-2xl bg-white/95 px-4 py-3 flex gap-3 items-start">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white flex items-center justify-center shrink-0 font-extrabold">?</div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-bold tracking-widest text-fuchsia-600 uppercase">Guide · {title}</div>
          <p className="text-sm text-slate-700 mt-0.5">{explain}</p>
          {tryThis.length > 0 && (
            <ul className="mt-2 space-y-1">
              {tryThis.map((t, i) => (
                <li key={i} className="text-xs text-violet-800 flex gap-2"><span className="font-bold text-fuchsia-600">→</span>{t}</li>
              ))}
            </ul>
          )}
        </div>
        <button onClick={onHide} className="text-[11px] font-bold text-violet-700 hover:text-fuchsia-600 whitespace-nowrap">Hide guide</button>
      </div>
    </div>
  );
}
