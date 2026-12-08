import { useEffect, useState } from "react";
import { LayoutDashboard, Mic, PhoneCall, Users, FileText, CalendarDays, Plug, Megaphone, MapPin, Globe, BellRing, BarChart3, Scale, Settings, FileSignature, MonitorPlay, Menu, X, Home, RotateCcw, Receipt, Calculator as CalcIcon } from "lucide-react";
import { useStore } from "./store";
import { DemoBanner, Toasts, GuideCaption } from "./components";
import { GUIDE } from "./guide";
import { BUSINESS } from "./data";
import Overview from "./pages/Overview";
import Receptionist from "./pages/Receptionist";
import Calls from "./pages/Calls";
import Leads from "./pages/Leads";
import Estimates from "./pages/Estimates";
import Invoices from "./pages/Invoices";
import Calculator from "./pages/Calculator";
import Bookings from "./pages/Bookings";
import Maidily from "./pages/Maidily";
import LSA from "./pages/LSA";
import GBP from "./pages/GBP";
import SEO from "./pages/SEO";
import FollowUps from "./pages/FollowUps";
import Reports from "./pages/Reports";
import Compare from "./pages/Compare";
import SettingsPage from "./pages/Settings";
import Agreement from "./pages/Agreement";
import Presentation, { PRESENTATION_STEPS, PresenterBar } from "./pages/Presentation";
import Welcome from "./pages/Welcome";

const NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "receptionist", label: "Receptionist", icon: Mic },
  { id: "calls", label: "Calls & Conversations", icon: PhoneCall },
  { id: "leads", label: "Leads", icon: Users },
  { id: "estimates", label: "Estimates", icon: FileText },
  { id: "calculator", label: "Pricing Calculator", icon: CalcIcon },
  { id: "invoices", label: "Invoices & Payments", icon: Receipt },
  { id: "bookings", label: "Bookings", icon: CalendarDays },
  { id: "maidily", label: "Maidily Integration", icon: Plug },
  { id: "lsa", label: "Google Local Services Ads", icon: Megaphone },
  { id: "gbp", label: "Google Business Profile", icon: MapPin },
  { id: "seo", label: "SEO & Website", icon: Globe },
  { id: "followups", label: "Follow-ups", icon: BellRing },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
  { id: "compare", label: "Human vs AI Comparison", icon: Scale },
  { id: "settings", label: "Settings & Integrations", icon: Settings },
  { id: "agreement", label: "Proposed Service Agreement", icon: FileSignature },
  { id: "presentation", label: "Presentation Mode", icon: MonitorPlay },
];

const PAGE_IDS = ["welcome", ...NAV.map((n) => n.id)];

function initialPage(): string {
  const h = window.location.hash.replace("#", "");
  return PAGE_IDS.includes(h) ? h : "welcome";
}

export default function App() {
  const { reset } = useStore();
  const [page, setPage] = useState<string>(initialPage);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [presenting, setPresenting] = useState<number | null>(null);
  const [guideOn, setGuideOn] = useState<boolean>(() => localStorage.getItem("clearchoice-guide") !== "off");
  const setGuide = (on: boolean) => { setGuideOn(on); localStorage.setItem("clearchoice-guide", on ? "on" : "off"); };
  const guide = GUIDE[page];

  useEffect(() => {
    const onHash = () => { const h = window.location.hash.replace("#", ""); if (PAGE_IDS.includes(h)) setPage(h); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => { window.scrollTo({ top: 0 }); }, [page]);

  function go(p: string) {
    if (p === "presentation") { setPresenting(null); }
    setPage(p);
    setMobileOpen(false);
    if (window.location.hash !== "#" + p) window.history.replaceState(null, "", "#" + p);
  }

  function startPresentation(i: number) {
    setPresenting(i);
    go(PRESENTATION_STEPS[i].page);
  }

  function presentStep(i: number) {
    const n = Math.max(0, Math.min(PRESENTATION_STEPS.length - 1, i));
    setPresenting(n);
    go(PRESENTATION_STEPS[n].page);
  }

  const navItem = NAV.find((n) => n.id === page);

  const pageNode = page === "welcome"
    ? <Welcome go={go} startPresentation={() => startPresentation(0)} />
    : page === "presentation"
      ? <Presentation start={startPresentation} />
      : page === "overview" ? <Overview go={go} />
      : page === "receptionist" ? <Receptionist go={go} />
      : page === "calls" ? <Calls />
      : page === "leads" ? <Leads />
      : page === "estimates" ? <Estimates go={go} />
      : page === "invoices" ? <Invoices />
      : page === "calculator" ? <Calculator go={go} />
      : page === "bookings" ? <Bookings />
      : page === "maidily" ? <Maidily />
      : page === "lsa" ? <LSA />
      : page === "gbp" ? <GBP />
      : page === "seo" ? <SEO />
      : page === "followups" ? <FollowUps />
      : page === "reports" ? <Reports />
      : page === "compare" ? <Compare />
      : page === "settings" ? <SettingsPage />
      : page === "agreement" ? <Agreement />
      : null;

  const sidebar = (
    <nav className="flex flex-col h-full">
      <button onClick={() => go("welcome")} className="text-left px-4 py-4 border-b border-white/10">
        <div className="text-[10px] font-bold tracking-widest text-indigo-300">CLEAR CHOICE</div>
        <div className="font-extrabold text-white leading-tight text-sm">Home Cleaning Services</div>
        <div className="text-[10px] text-slate-400 mt-0.5">Powered by TPT</div>
      </button>
      <div className="flex-1 overflow-y-auto py-2">
        {NAV.map((n) => (
          <button key={n.id} onClick={() => { if (n.id === "presentation") { go("presentation"); } else go(n.id); }}
            className={`w-full flex items-center gap-3 px-4 py-2 text-sm text-left transition border-l-4 ${page === n.id ? "bg-white/10 border-indigo-400 text-white font-semibold" : "border-transparent text-slate-300 hover:bg-white/5 hover:text-white"}`}>
            <n.icon size={16} className={`shrink-0 ${page === n.id ? "text-indigo-300" : "text-slate-400"}`} /> <span>{n.label}</span>
          </button>
        ))}
      </div>
      <div className="p-3 border-t border-white/10 text-[11px] text-slate-400 space-y-2">
        <button className="btn btn-outline w-full !text-xs" onClick={() => go("welcome")}><Home size={13} /> Welcome screen</button>
        <button className="btn btn-outline w-full !text-xs" onClick={() => { reset(); }}><RotateCcw size={13} /> Reset demo data</button>
        <div>Developed by {BUSINESS.developedBy}</div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen text-navy-900">
      <div className="hidden lg:block fixed inset-y-0 left-0 w-64 sidebar-bg text-white z-30 shadow-xl">{sidebar}</div>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/40" onClick={() => setMobileOpen(false)}>
          <div className="w-72 h-full sidebar-bg text-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end p-2"><button onClick={() => setMobileOpen(false)}><X size={20} /></button></div>
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 header-bg border-b border-slate-200">
          <div className="px-4 md:px-6 py-2.5 flex items-center gap-3">
            <button className="lg:hidden btn btn-outline !p-2" onClick={() => setMobileOpen(true)}><Menu size={16} /></button>
            <div className="text-sm font-bold text-navy-900 truncate">{navItem ? navItem.label : "Welcome"}</div>
            <span className="ml-auto text-[11px] font-bold px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-300">DEMO MODE</span>
            <span className="hidden md:inline text-[11px] font-semibold text-slate-600">{BUSINESS.phone}</span>
          </div>
          <DemoBanner />
        </header>

        <div className="px-4 md:px-6 max-w-7xl mx-auto pt-4">
          {guideOn && guide && presenting === null && (
            <GuideCaption title={guide.title} explain={guide.explain} tryThis={guide.tryThis} onHide={() => setGuide(false)} />
          )}
          {!guideOn && presenting === null && (
            <div className="flex justify-end mb-2"><button className="btn btn-outline !text-xs !py-1" onClick={() => setGuide(true)}>💡 Show guide</button></div>
          )}
        </div>

        <main className={`p-4 md:p-6 max-w-7xl mx-auto ${presenting !== null ? "pb-40" : "pb-10"}`}>
          {pageNode}
        </main>
      </div>

      {presenting !== null && (
        <PresenterBar index={presenting} onPrev={() => presentStep(presenting - 1)} onNext={() => presentStep(presenting + 1)} onExit={() => setPresenting(null)} />
      )}
      <Toasts />
    </div>
  );
}
