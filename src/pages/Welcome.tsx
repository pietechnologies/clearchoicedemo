import { LayoutDashboard, Mic, PlayCircle, Sparkles, ShieldCheck } from "lucide-react";
import { BUSINESS, DEMO_NOTICE } from "../data";

export default function Welcome({ go, startPresentation }: { go: (p: string) => void; startPresentation: () => void }) {
  return (
    <div className="fade-in min-h-[80vh] flex flex-col items-center justify-center text-center py-10">
      <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-widest text-violet-700 bg-violet-100 px-3 py-1 rounded-full mb-5"><ShieldCheck size={12} /> DEMO MODE</div>
      <div className="text-xs font-bold tracking-[0.25em] text-slate-500 uppercase">Clear Choice</div>
      <h1 className="text-3xl md:text-5xl font-extrabold text-navy-900 mt-1 leading-tight">CLEAR CHOICE HOME CLEANING SERVICES</h1>
      <p className="text-lg md:text-xl text-slate-600 mt-3 font-semibold">Business Operations &amp; Growth Demonstration</p>
      <p className="text-sm text-slate-500 mt-2">Powered by The Pie Technologies (TPT) · {BUSINESS.address}</p>

      <div className="grid md:grid-cols-2 gap-4 mt-10 w-full max-w-3xl">
        <button onClick={() => go("overview")} className="card p-6 text-left hover:border-violet-400 hover:-translate-y-0.5 transition group">
          <LayoutDashboard className="text-violet-600 mb-3" size={28} />
          <div className="font-bold text-lg">Explore the Complete Dashboard</div>
          <p className="text-sm text-slate-500 mt-1">Overview, leads, estimates, bookings, LSA, SEO, reports and more.</p>
        </button>
        <button onClick={() => go("receptionist")} className="card p-6 text-left hover:border-violet-400 hover:-translate-y-0.5 transition group">
          <Mic className="text-violet-600 mb-3" size={28} />
          <div className="font-bold text-lg">Experience the Live AI Receptionist</div>
          <p className="text-sm text-slate-500 mt-1">Talk to the Clear Choice AI assistant (live when Vapi is configured, otherwise simulated).</p>
        </button>
      </div>
      <button onClick={startPresentation} className="btn btn-primary mt-6"><PlayCircle size={16} /> Start guided presentation</button>
      <p className="text-xs text-slate-500 mt-8 max-w-xl flex gap-2 items-start text-left"><Sparkles size={14} className="shrink-0 mt-0.5 text-violet-600" />{DEMO_NOTICE}</p>
    </div>
  );
}
