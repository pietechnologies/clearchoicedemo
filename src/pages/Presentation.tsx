import { ChevronLeft, ChevronRight, X, PlayCircle, MonitorPlay } from "lucide-react";
import { Card, PageTitle } from "../components";

export const PRESENTATION_STEPS = [
  { page: "overview", title: "Business Overview", say: "This is Clear Choice's operations dashboard — every KPI is connected to the sample dataset." },
  { page: "receptionist", title: "AI Receptionist Live Call", say: "Here the AI assistant answers, identifies itself as AI, and captures the caller's details. Start a simulated or live call." },
  { page: "receptionist", title: "Human Receptionist Workflow", say: "Mode B walks a staff member through inquiry, pricing agreement, estimate, approval and scheduling." },
  { page: "calls", title: "Missed Call Recovery", say: "Missed calls are recorded, a lead is created and a follow-up task is scheduled automatically." },
  { page: "leads", title: "Customer Lead Capture", say: "Leads from LSA, GBP, website, phone and referrals land in one pipeline with history and notes." },
  { page: "estimates", title: "Estimate Generation", say: "Estimates are created first. The agreed price is entered after review, then offered to the customer. The AI never states a price." },
  { page: "estimates", title: "Custom Quote Approval", say: "Commercial and post-construction projects go to the owner's approval queue before any quote is sent." },
  { page: "bookings", title: "Maidily Booking Simulation", say: "Bookings are demo-only. Maidily is a simulated integration — nothing is created in the client's real account." },
  { page: "lsa", title: "Google LSA Lead Management", say: "Sample LSA leads are contacted, booked or flagged. Budget increases need written client approval." },
  { page: "gbp", title: "Google Business Profile", say: "Demo profile, posts, review response drafts and a photo calendar. Nothing is published to Google." },
  { page: "seo", title: "SEO and Location Pages", say: "Keyword groups, proposed location pages and an audit with recommended fixes. Metrics are sample values." },
  { page: "invoices", title: "Invoicing & Payment", say: "Invoices for new and repeat customers. Amounts are entered once agreed, and payments are recorded against the invoice." },
  { page: "followups", title: "Follow-up Automation", say: "Missed-call, estimate and booking follow-ups run as sample workflows." },
  { page: "reports", title: "Weekly Performance Report", say: "Branded weekly report with CSV export and print-to-PDF. Sample data only." },
  { page: "reports", title: "Cost Per Booked Customer", say: "Advertising-only and fully loaded acquisition costs, with new and repeat customers separated." },
  { page: "agreement", title: "Proposed $799 Monthly Service", say: "TPT management fee of $799/month, separated from ad spend, Maidily and third-party costs." },
];

export default function Presentation({ start }: { start: (i: number) => void }) {
  return (
    <div className="fade-in">
      <PageTitle title="Guided Presentation Mode" sub="Walk the client through the full customer lifecycle: inquiry → call → lead → estimate → approval → booking → job → payment → follow-up → review → reporting" />
      <Card className="mb-4 flex flex-wrap items-center gap-3">
        <MonitorPlay className="text-violet-600" />
        <p className="text-sm flex-1">Presentation mode moves through each step and shows a control bar at the bottom. You can exit at any time and explore the app independently.</p>
        <button className="btn btn-primary" onClick={() => start(0)}><PlayCircle size={15} /> Start presentation</button>
      </Card>
      <div className="grid md:grid-cols-2 gap-3">
        {PRESENTATION_STEPS.map((s, i) => (
          <button key={i} onClick={() => start(i)} className="card p-4 text-left hover:border-violet-400 transition flex gap-3">
            <div className="w-8 h-8 rounded-full bg-violet-600 text-white font-bold flex items-center justify-center shrink-0">{i + 1}</div>
            <div><div className="font-semibold">{s.title}</div><div className="text-xs text-slate-500">{s.say}</div></div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function PresenterBar({ index, onPrev, onNext, onExit }: { index: number; onPrev: () => void; onNext: () => void; onExit: () => void }) {
  const s = PRESENTATION_STEPS[index];
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 sidebar-bg text-white border-t border-fuchsia-400 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
        <span className="text-[11px] font-bold tracking-widest text-violet-300">PRESENTATION {index + 1}/{PRESENTATION_STEPS.length}</span>
        <div className="flex-1 min-w-[220px]"><div className="font-bold text-sm">{s.title}</div><div className="text-xs text-slate-300">{s.say}</div></div>
        <div className="flex gap-2">
          <button className="btn bg-white/10 text-white hover:bg-white/20" onClick={onPrev} disabled={index === 0}><ChevronLeft size={15} /> Previous</button>
          <button className="btn btn-primary" onClick={onNext} disabled={index === PRESENTATION_STEPS.length - 1}>Next <ChevronRight size={15} /></button>
          <button className="btn bg-white/10 text-white hover:bg-white/20" onClick={onExit}><X size={15} /> Exit</button>
        </div>
      </div>
    </div>
  );
}
