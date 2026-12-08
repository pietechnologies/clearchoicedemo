import { useEffect, useRef, useState } from "react";
import { Phone, PhoneOff, Mic, MicOff, Bot, User, Settings, Send, CheckCircle2, AlertTriangle, Loader2, Play, RotateCcw } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, Field, SimNote, Modal } from "../components";
import { BUSINESS, SERVICES, SERVICE_AREAS, FREQUENCIES, SCENARIOS, calcEstimate, DEMO_PRICING_NOTE, money } from "../data";
import { VapiService } from "../services";

type Msg = { who: "ai" | "customer" | "system"; text: string };

const GREETING = `Thank you for calling Clear Choice Home Cleaning Services. I'm the AI assistant, and I'd be happy to help you with a cleaning inquiry or appointment. What type of cleaning service are you looking for today?`;

export default function Receptionist({ go }: { go: (p: string) => void }) {
  const { state, set, toast } = useStore();
  const [mode, setMode] = useState<"ai" | "human">("ai");
  const [callActive, setCallActive] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [extracted, setExtractedState] = useState<Record<string, string>>({});
  const exRef = useRef<Record<string, string>>({});
  const setExtracted = (v: Record<string, string>) => { exRef.current = v; setExtractedState(v); };
  const [outcome, setOutcome] = useState("");
  const [micOn, setMicOn] = useState(false);
  const [scenario, setScenario] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [vapiKey, setVapiKey] = useState(state.settings.vapiKey);
  const [vapiAssistant, setVapiAssistant] = useState(state.settings.vapiAssistant);
  const [liveMode, setLiveMode] = useState(false);
  const vapiRef = useRef<any>(null);
  const timerRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const configured = VapiService.isConfigured(state.settings.vapiKey, state.settings.vapiAssistant);

  useEffect(() => {
    if (callActive) { timerRef.current = setInterval(() => setCallSeconds((s) => s + 1), 1000); }
    return () => clearInterval(timerRef.current);
  }, [callActive]);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [msgs, typing]);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  function startSimulatedCall() {
    setCallActive(true); setCallSeconds(0); setOutcome(""); setExtracted({});
    setMsgs([{ who: "ai", text: GREETING }]);
    setLiveMode(false);
    toast("Simulated AI call started — this is NOT a real phone call.", "info");
  }

  async function startLiveCall() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicOn(true);
      const { vapi } = await VapiService.startWebCall(state.settings.vapiKey, state.settings.vapiAssistant);
      vapiRef.current = vapi;
      setCallActive(true); setLiveMode(true); setCallSeconds(0);
      setMsgs([{ who: "system", text: "Live Vapi web call connected. Speak into your microphone." }]);
      vapi.on("call-start", () => setMsgs((m) => [...m, { who: "system", text: "Call started (live)." }]));
      vapi.on("message", (msg: any) => {
        if (msg?.type === "transcript" && msg.transcript) {
          setMsgs((m) => [...m, { who: msg.role === "assistant" ? "ai" : "customer", text: msg.transcript }]);
        }
      });
      vapi.on("call-end", () => { setCallActive(false); setOutcome("Live call ended."); });
      toast("Live Vapi call connected.");
    } catch (e: any) {
      toast(`Could not start live call: ${e?.message || "check microphone / credentials"}. Simulated mode is available.`, "err");
    }
  }

  function endCall() {
    if (liveMode && vapiRef.current) { try { vapiRef.current.stop(); } catch { /* ignore */ } }
    setCallActive(false);
    const dur = fmt(callSeconds);
    const transcript = msgs.map((m) => `${m.who === "ai" ? "AI" : m.who === "customer" ? "Customer" : "System"}: ${m.text}`).join("\n");
    set((s) => ({
      ...s,
      calls: [{ id: uid("call"), caller: extracted.name || "Simulated caller", phone: extracted.phone || "(470) 555-0100", at: new Date().toISOString(), duration: dur, method: liveMode ? "AI (Live Vapi)" : "AI (Simulated)", outcome: outcome || "Lead captured", transcript: transcript || "(No transcript)", recording: "None (demo)", leadId: "" }, ...s.calls],
    }));
    toast(`Call ended (${dur}) and saved to Calls & Conversations.`);
  }

  // ── Simulated AI brain ──────────────────────────────────────────────────────
  function aiReply(text: string) {
    const t = text.toLowerCase();
    const ex = { ...exRef.current };
    if (!ex.city) { const a0 = SERVICE_AREAS.find((a) => t.includes(a.split(",")[0].toLowerCase())); if (a0) ex.city = a0; }
    const push = (who: Msg["who"], txt: string) => setMsgs((m) => [...m, { who, text: txt }]);

    const svc = SERVICES.find((s) => t.includes(s.name.toLowerCase().split(" ")[0]) && (t.includes("clean") || t.includes(s.name.toLowerCase())));
    if (svc && !ex.service) {
      ex.service = svc.name;
      if (ex.city) { push("ai", `Great — ${svc.name} in ${ex.city}. That's within our service area. May I have your name and phone number so I can set up your inquiry?`); }
      else push("ai", `Great — ${svc.name}. Which city or ZIP code is the property in? We serve Alpharetta, Roswell, Johns Creek, Cumming, Milton, and many surrounding areas.`);
      setExtracted(ex); return;
    }
    const area = SERVICE_AREAS.find((a) => t.includes(a.split(",")[0].toLowerCase()));
    if (area && !ex.city) {
      ex.city = area; push("ai", `Thank you — ${area} is within our service area. May I have your name and phone number so I can set up your inquiry?`); setExtracted(ex); return;
    }
    if (/\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/.test(text) && !ex.phone) {
      ex.phone = text; push("ai", `Thanks, I've noted ${text}. How many bedrooms and bathrooms does the property have?`); setExtracted(ex); return;
    }
    const bedsM = text.match(/(\d+)\s*bed/); const bathsM = text.match(/(\d+)\s*bath/);
    if ((bedsM || bathsM) && !ex.beds) {
      ex.beds = bedsM ? bedsM[1] : "3"; ex.baths = bathsM ? bathsM[1] : "2";
      const svcId = SERVICES.find((s) => s.name === ex.service)?.id || "standard";
      const svcObj = SERVICES.find((s) => s.id === svcId);
      if (svcObj?.custom) {
        push("ai", `Thank you. For ${ex.service}, I can't give a final price over the phone — I'll collect your project details and send a custom estimate request to our team for review. Could you tell me a bit about the project (size, timeline, special requirements)?`);
      } else {
        const total = calcEstimate(svcId, parseInt(ex.beds), parseInt(ex.baths));
        push("ai", `For a ${ex.service} with ${ex.beds} bedrooms and ${ex.baths} bathrooms, our DEMO sample price is ${money(total)}. This is a demonstration price, not a confirmed quote — our team will confirm your final estimate. Would you like me to check availability and book a time?`);
        ex.price = money(total);
      }
      setExtracted(ex); return;
    }
    if (t.includes("book") || t.includes("schedule") || t.includes("appointment") || t.includes("yes")) {
      const leadId = uid("lead");
      const svcId = SERVICES.find((s) => s.name === ex.service)?.id || "standard";
      const svcObj = SERVICES.find((s) => s.id === svcId);
      const total = svcObj?.custom ? 0 : calcEstimate(svcId, parseInt(ex.beds || "3"), parseInt(ex.baths || "2"));
      const d = new Date(); d.setDate(d.getDate() + 3);
      const date = d.toISOString().slice(0, 10);
      set((s) => ({
        ...s,
        leads: [{ id: leadId, name: ex.name || "Simulated customer", phone: ex.phone || "(470) 555-0100", email: "", city: ex.city || "Alpharetta, GA", service: ex.service || "Standard Cleaning", source: "Phone Calls", status: "Booked", handling: "AI", notes: "Created by AI receptionist (simulated call).", createdAt: new Date().toISOString(), history: [{ at: new Date().toISOString(), text: "Lead created by AI receptionist." }] }, ...s.leads],
        estimates: [{ id: uid("est"), leadId, customer: ex.name || "Simulated customer", service: ex.service || "Standard Cleaning", sqft: 1500, beds: parseInt(ex.beds || "3"), baths: parseInt(ex.baths || "2"), frequency: "One-time", requirements: "", total, status: svcObj?.custom ? "Pending Review" : "Approved", kind: svcObj?.custom ? "Custom" : "Routine", createdAt: new Date().toISOString(), notes: svcObj?.custom ? "Custom estimate requested via AI call." : "Routine estimate from AI call (demo pricing)." }, ...s.estimates],
        bookings: svcObj?.custom ? s.bookings : [{ id: uid("bk"), leadId, customer: ex.name || "Simulated customer", service: ex.service || "Standard Cleaning", date, time: "9:00 AM", cleaner: "Unassigned", status: "Confirmed", address: ex.city || "Alpharetta, GA", notes: "Booked via AI receptionist (simulated). Demo booking only." }, ...s.bookings],
        followups: [{ id: uid("fu"), title: `Booking reminder — ${ex.name || "Simulated customer"}`, kind: "Booking reminder", leadId, due: new Date().toISOString(), status: "Scheduled", message: `Hi ${ex.name || "there"}, this is Clear Choice Home Cleaning Services confirming your ${ex.service || "cleaning"} on ${date} at 9:00 AM. Reply here or call (470) 622-8884. (Sample message — demo only.)` }, ...s.followups],
      }));
      setOutcome(svcObj?.custom ? "Custom estimate requested" : "Booking created (simulated)");
      push("ai", svcObj?.custom
        ? `Perfect — I've sent your ${ex.service} request to our team for a custom estimate. Michael or a team member will review your project details and follow up shortly. Is there anything else I can help with?`
        : `Excellent — I've booked your ${ex.service} for ${date} at 9:00 AM. You'll receive a confirmation shortly. Is there anything else I can help with?`);
      setExtracted(ex); return;
    }
    if (t.includes("owner") || t.includes("human") || t.includes("person") || t.includes("manager")) {
      push("ai", `Of course — I can connect you with our team. I've captured your details so they have full context. A team member will follow up shortly. Thank you for calling Clear Choice Home Cleaning Services!`);
      setOutcome("Transferred to human");
      set((s) => ({ ...s, followups: [{ id: uid("fu"), title: `Human handoff — ${ex.name || "Simulated customer"}`, kind: "Missed call", leadId: "", due: new Date().toISOString(), status: "Pending", message: "Customer requested to speak with the owner. Human follow-up required. (Demo task.)" }, ...s.followups] }));
      return;
    }
    if (t.includes("price") || t.includes("cost") || t.includes("quote")) {
      push("ai", `Our final prices depend on your property and service type. For routine residential cleans I can share a demo sample price once I know your bedrooms and bathrooms. For commercial or post-construction projects, our team prepares a custom estimate. How many bedrooms and bathrooms does your property have?`);
      return;
    }
    if (t.includes("hours") || t.includes("open")) { push("ai", `We're open Monday through Sunday, 9:00 AM to 6:00 PM Eastern Time. You can also reach us at (470) 622-8884 or ${BUSINESS.email}.`); return; }
    if (t.includes("where") || t.includes("located") || t.includes("area")) { push("ai", `We're based in Alpharetta, GA and serve ${SERVICE_AREAS.slice(0, 8).join(", ")}, and many more. Which city is your property in?`); return; }
    if (t.includes("hi") || t.includes("hello") || t.includes("hey")) { push("ai", `Hello! Welcome to Clear Choice Home Cleaning Services. What type of cleaning service are you looking for today?`); return; }
    if (t.includes("thank") || t.includes("bye")) { push("ai", `You're very welcome! Thank you for calling Clear Choice Home Cleaning Services. Have a wonderful day!`); setOutcome("Lead captured"); return; }
    // name capture fallback
    if (!ex.name && text.trim().length > 1 && text.trim().length < 40) {
      ex.name = text.trim(); push("ai", `Nice to meet you, ${ex.name}. And what's the best phone number to reach you?`); setExtracted(ex); return;
    }
    push("ai", `Thanks for sharing that. To help you best, could you tell me which cleaning service you need and which city the property is in?`);
  }

  function send() {
    const text = input.trim(); if (!text || !callActive) return;
    setMsgs((m) => [...m, { who: "customer", text }]);
    setInput(""); setTyping(true);
    setTimeout(() => { setTyping(false); aiReply(text); }, 700);
  }

  function runScenario(id: string) {
    setScenario(id); setMode("ai");
    const lines: Record<string, string[]> = {
      s1: ["Hi, I need a standard cleaning for my house in Alpharetta.", "Sarah Johnson", "(470) 555-1234", "3 bedrooms and 2 bathrooms", "Yes, please book it"],
      s2: ["I need a deep cleaning in Roswell.", "James Williams", "(470) 555-2345", "4 bedrooms and 3 bathrooms", "Yes, please book it"],
      s3: ["I need move-out cleaning in Johns Creek before Friday.", "Emily Brown", "(470) 555-3456", "2 bedrooms and 2 bathrooms", "Yes, please book it"],
      s4: ["I want recurring biweekly cleaning in Cumming.", "Michael Davis", "(470) 555-4567", "3 bedrooms and 2 bathrooms", "Yes, please book it"],
      s5: ["We need office cleaning for our workspace in Alpharetta.", "Jessica Miller", "(470) 555-5678", "We have a 2,500 sq ft office, need nightly cleaning", "Yes, please"],
      s6: ["We need post-construction cleaning in Milton.", "David Wilson", "(470) 555-6789", "New build, 3,000 sq ft, dust removal needed", "Yes, please"],
      s7: ["Hi, I called earlier about a cleaning in Suwanee.", "Ashley Moore", "(470) 555-7890", "2 bedrooms and 1 bathroom", "Yes, please book it"],
      s8: ["I need a deep clean in Dunwoody but I'd like to speak with the owner.", "Robert Taylor", "(470) 555-8901", "I want to speak with the owner about a quote"],
    };
    const seq = lines[id] || [];
    setCallActive(true); setCallSeconds(0); setOutcome(""); setExtracted({});
    setMsgs([{ who: "ai", text: GREETING }, { who: "system", text: `Scenario loaded: ${SCENARIOS.find((x) => x.id === id)?.title}. Watch the AI handle this customer.` }]);
    setLiveMode(false);
    seq.forEach((line, i) => {
      setTimeout(() => { setMsgs((m) => [...m, { who: "customer", text: line }]); setTyping(true); setTimeout(() => { setTyping(false); aiReply(line); }, 600); }, 900 * (i + 1));
    });
    toast("Scenario running — simulated conversation.", "info");
  }

  return (
    <div className="fade-in">
      <PageTitle title="Receptionist" sub="AI receptionist + human workflow simulation for Clear Choice Home Cleaning Services" />
      <div className="flex gap-2 mb-4">
        <button className={`btn ${mode === "ai" ? "btn-primary" : "btn-outline"}`} onClick={() => setMode("ai")}><Bot size={15} /> Mode A — AI Receptionist</button>
        <button className={`btn ${mode === "human" ? "btn-primary" : "btn-outline"}`} onClick={() => setMode("human")}><User size={15} /> Mode B — Human Receptionist</button>
      </div>

      {mode === "ai" ? (
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${callActive ? "bg-red-100 text-red-600" : "bg-violet-100 text-violet-700"}`}>
                  {callActive ? <Phone size={22} /> : <Bot size={22} />}
                </div>
                <div className="flex-1">
                  <div className="font-bold">Clear Choice AI Receptionist {liveMode && <Badge tone="green">LIVE Vapi</Badge>} {!liveMode && <Badge tone="amber">SIMULATED</Badge>}</div>
                  <div className="text-xs text-slate-500">{callActive ? `Call in progress · ${fmt(callSeconds)} · AI response: active` : "Ready. Start a call to begin."}</div>
                </div>
                <button className="btn btn-outline" onClick={() => setShowSettings(true)}><Settings size={14} /> Vapi Setup</button>
              </div>

              {!configured && (
                <div className="mb-3"><SimNote>
                  <b>Vapi is not configured.</b> Enter your Vapi public API key and Assistant ID in Settings (or Vapi Setup) to enable real AI voice calling.
                  Until then, this is a <b>simulated conversation</b> — not a real AI call. Microphone permission is only requested for live calls.
                </SimNote></div>
              )}

              <div ref={scrollRef} className="border border-slate-200 rounded-lg p-3 h-72 overflow-y-auto bg-slate-50 space-y-2 mb-3">
                {msgs.length === 0 && <p className="text-sm text-slate-400 text-center pt-10">No call yet. Click “Start Simulated Call” or run a scenario below.</p>}
                {msgs.map((m, i) => (
                  <div key={i} className={`flex ${m.who === "customer" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${m.who === "ai" ? "bg-white border border-slate-200" : m.who === "customer" ? "bg-violet-600 text-white" : "bg-amber-100 text-amber-900 text-xs w-full text-center"}`}>
                      {m.who === "ai" && <div className="text-[10px] font-bold text-violet-600 mb-0.5">AI ASSISTANT</div>}
                      {m.text}
                    </div>
                  </div>
                ))}
                {typing && <div className="text-xs text-slate-400 flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> AI is responding…</div>}
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                {!callActive ? (
                  <>
                    <button className="btn btn-primary" onClick={startSimulatedCall}><Phone size={15} /> Start Simulated Call</button>
                    {configured && <button className="btn btn-primary" onClick={startLiveCall}><Mic size={15} /> Start Live Vapi Call</button>}
                  </>
                ) : (
                  <>
                    <button className="btn btn-danger" onClick={endCall}><PhoneOff size={15} /> End Call</button>
                    <button className="btn btn-outline" onClick={() => setMicOn(!micOn)}>{micOn ? <MicOff size={14} /> : <Mic size={14} />} {micOn ? "Mic On" : "Mic Off"}</button>
                  </>
                )}
              </div>

              {callActive && !liveMode && (
                <div className="flex gap-2">
                  <input className="input" placeholder="Type as the customer… (e.g. “I need a deep cleaning in Roswell”)" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
                  <button className="btn btn-primary" onClick={send}><Send size={15} /> Send</button>
                </div>
              )}
              {callActive && liveMode && <p className="text-xs text-slate-500">Live call: speak into your microphone. Transcript appears above.</p>}
            </Card>

            <Card>
              <h3 className="font-bold text-sm mb-2">Customer Scenarios (interactive)</h3>
              <div className="grid md:grid-cols-2 gap-2">
                {SCENARIOS.map((s) => (
                  <button key={s.id} className="text-left border border-slate-200 rounded-lg p-3 hover:border-violet-400 hover:bg-violet-50 transition" onClick={() => runScenario(s.id)}>
                    <div className="font-semibold text-sm flex items-center gap-1"><Play size={12} /> {s.title}</div>
                    <div className="text-xs text-slate-500 mt-1">{s.desc}</div>
                    <div className="text-[11px] text-violet-700 font-semibold mt-1">{s.flow}</div>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <h3 className="font-bold text-sm mb-2">Customer Information Extracted</h3>
              {Object.keys(extracted).length === 0 ? <p className="text-sm text-slate-400">Nothing captured yet.</p> : (
                <dl className="text-sm space-y-1">
                  {Object.entries(extracted).map(([k, v]) => <div key={k} className="flex justify-between gap-2"><dt className="text-slate-500 capitalize">{k}</dt><dd className="font-semibold text-right">{v}</dd></div>)}
                </dl>
              )}
              {outcome && <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-emerald-700"><CheckCircle2 size={16} /> Call outcome: {outcome}</div>}
            </Card>
            <Card>
              <h3 className="font-bold text-sm mb-2">AI Tools / Actions</h3>
              <ul className="text-xs space-y-1 text-slate-600">
                {["Capture customer details", "Create lead", "Check demo pricing", "Generate routine estimate", "Request custom estimate approval", "Check simulated availability", "Create simulated booking", "Schedule follow-up", "Mark missed call", "Request human assistance"].map((a) => (
                  <li key={a} className="flex items-center gap-1"><CheckCircle2 size={12} className="text-emerald-600" /> {a}</li>
                ))}
              </ul>
              <p className="text-[11px] text-slate-500 mt-2">A booking is successful only after the demo booking action returns success. The AI never invents prices or approvals.</p>
            </Card>
            <Card>
              <h3 className="font-bold text-sm mb-2">Demo Pricing (sample only)</h3>
              <p className="text-[11px] text-amber-700 font-semibold mb-2">{DEMO_PRICING_NOTE}</p>
              <ul className="text-xs space-y-1">
                {SERVICES.filter((s) => !s.custom).map((s) => <li key={s.id} className="flex justify-between"><span>{s.name}</span><b>{money(s.demoBase)} base</b></li>)}
                {SERVICES.filter((s) => s.custom).map((s) => <li key={s.id} className="flex justify-between text-slate-500"><span>{s.name}</span><span>Custom estimate</span></li>)}
              </ul>
            </Card>
          </div>
        </div>
      ) : (
        <HumanWorkflow go={go} />
      )}

      <Modal open={showSettings} onClose={() => setShowSettings(false)} title="Vapi Integration Setup">
        <div className="space-y-3">
          <SimNote>Only <b>public, browser-safe</b> values belong here. Never enter private API keys or provider secrets in the browser. Private credentials require secure backend configuration.</SimNote>
          <Field label="Vapi Public API Key"><input className="input" type="password" value={vapiKey} onChange={(e) => setVapiKey(e.target.value)} placeholder="Paste Vapi public key" /></Field>
          <Field label="Vapi Assistant ID"><input className="input" value={vapiAssistant} onChange={(e) => setVapiAssistant(e.target.value)} placeholder="Paste Assistant ID" /></Field>
          <p className="text-xs text-slate-500">Create an assistant in Vapi with the Clear Choice system prompt (see Settings → Integration Status for the full prompt). The Assistant ID must be a Web Assistant.</p>
          <div className="flex gap-2 justify-end">
            <button className="btn btn-outline" onClick={() => setShowSettings(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { set((s) => ({ ...s, settings: { ...s.settings, vapiKey, vapiAssistant } })); setShowSettings(false); toast("Vapi public settings saved. Live calls are now enabled."); }}>
              <CheckCircle2 size={14} /> Save & Enable Live Calls
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function HumanWorkflow({ go }: { go: (p: string) => void }) {
  const { set, toast } = useStore();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ name: "", phone: "", email: "", service: "standard", city: "Alpharetta, GA", beds: 3, baths: 2, freq: "One-time", req: "", date: "", time: "9:00 AM", price: 0, approval: "Pending" });
  const steps = ["Incoming Inquiry", "Customer Info", "Service & Property", "Pricing Lookup", "Estimate", "Custom Approval", "Scheduling", "Confirmation"];
  const svc = SERVICES.find((s) => s.id === f.service)!;

  function next() {
    if (step === 3) setF((x) => ({ ...x, price: calcEstimate(x.service, x.beds, x.baths) }));
    setStep((s) => Math.min(s + 1, steps.length - 1));
  }
  function finish() {
    const leadId = uid("lead");
    const total = svc.custom ? 0 : f.price;
    set((s) => ({
      ...s,
      leads: [{ id: leadId, name: f.name, phone: f.phone, email: f.email, city: f.city, service: svc.name, source: "Phone Calls", status: "Booked", handling: "Human", notes: "Completed via human workflow simulation.", createdAt: new Date().toISOString(), history: [{ at: new Date().toISOString(), text: "Lead created via human workflow." }] }, ...s.leads],
      estimates: [{ id: uid("est"), leadId, customer: f.name, service: svc.name, sqft: 1500, beds: f.beds, baths: f.baths, frequency: f.freq, requirements: f.req, total, status: svc.custom ? "Pending Review" : "Approved", kind: svc.custom ? "Custom" : "Routine", createdAt: new Date().toISOString(), notes: "Human workflow estimate." }, ...s.estimates],
      bookings: svc.custom ? s.bookings : [{ id: uid("bk"), leadId, customer: f.name, service: svc.name, date: f.date, time: f.time, cleaner: "Unassigned", status: "Confirmed", address: f.city, notes: "Booked via human workflow simulation. Demo booking only." }, ...s.bookings],
      followups: [{ id: uid("fu"), title: `Follow-up — ${f.name}`, kind: "Booking reminder", leadId, due: new Date().toISOString(), status: "Scheduled", message: `Hi ${f.name.split(" ")[0]}, this is Clear Choice Home Cleaning Services confirming your ${svc.name}. (Sample message — demo only.)` }, ...s.followups],
    }));
    toast("Human workflow completed — lead, estimate, and booking created (demo).");
    setStep(0); setF({ name: "", phone: "", email: "", service: "standard", city: "Alpharetta, GA", beds: 3, baths: 2, freq: "One-time", req: "", date: "", time: "9:00 AM", price: 0, approval: "Pending" });
    go("bookings");
  }

  return (
    <div className="max-w-3xl">
      <SimNote><b>HUMAN WORKFLOW SIMULATION — NOT A LIVE STAFFED PHONE SERVICE.</b> You are acting as the receptionist. Complete each step to take a customer from inquiry to confirmed booking.</SimNote>
      <div className="flex flex-wrap gap-1 mt-4 mb-4">
        {steps.map((s, i) => (
          <span key={s} className={`text-[11px] font-bold px-2 py-1 rounded-full ${i === step ? "bg-violet-600 text-white" : i < step ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"}`}>{i + 1}. {s}</span>
        ))}
      </div>
      <Card>
        {step === 0 && <div><h3 className="font-bold mb-2">Incoming customer inquiry</h3><p className="text-sm text-slate-600 mb-3">A customer calls Clear Choice Home Cleaning Services at (470) 622-8884. As the human receptionist, greet them, confirm the service needed, and capture their details.</p><button className="btn btn-primary" onClick={next}>Answer the call →</button></div>}
        {step === 1 && <div className="space-y-3"><h3 className="font-bold">Customer information</h3>
          <Field label="Full name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Sarah Johnson" /></Field>
          <Field label="Phone"><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="(470) 555-0000" /></Field>
          <Field label="Email"><input className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="name@example.com" /></Field>
          <div className="flex gap-2"><button className="btn btn-outline" onClick={() => setStep(0)}>Back</button><button className="btn btn-primary" disabled={!f.name || !f.phone} onClick={next}>Continue →</button></div></div>}
        {step === 2 && <div className="space-y-3"><h3 className="font-bold">Service & property information</h3>
          <Field label="Service"><select className="input" value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })}>{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name}{s.custom ? " (custom estimate)" : ""}</option>)}</select></Field>
          <Field label="City / service area"><select className="input" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}>{SERVICE_AREAS.map((a) => <option key={a}>{a}</option>)}</select></Field>
          <div className="grid grid-cols-3 gap-2">
            <Field label="Bedrooms"><input className="input" type="number" min={0} value={f.beds} onChange={(e) => setF({ ...f, beds: +e.target.value })} /></Field>
            <Field label="Bathrooms"><input className="input" type="number" min={0} value={f.baths} onChange={(e) => setF({ ...f, baths: +e.target.value })} /></Field>
            <Field label="Frequency"><select className="input" value={f.freq} onChange={(e) => setF({ ...f, freq: e.target.value })}>{FREQUENCIES.map((x) => <option key={x}>{x}</option>)}</select></Field>
          </div>
          <Field label="Special requirements"><input className="input" value={f.req} onChange={(e) => setF({ ...f, req: e.target.value })} placeholder="e.g. Inside oven, pet hair…" /></Field>
          <div className="flex gap-2"><button className="btn btn-outline" onClick={() => setStep(1)}>Back</button><button className="btn btn-primary" onClick={next}>Look up pricing →</button></div></div>}
        {step === 3 && <div><h3 className="font-bold mb-2">Pricing lookup</h3>
          {svc.custom ? <p className="text-sm text-slate-600 mb-3">{svc.name} is a custom project. No automatic final price — the request goes to the approval queue.</p> : <p className="text-sm mb-3">Demo sample price for {svc.name} ({f.beds} bed / {f.baths} bath): <b className="text-lg">{money(calcEstimate(f.service, f.beds, f.baths))}</b> <span className="text-xs text-amber-700 font-semibold">DEMO PRICING — not a confirmed quote.</span></p>}
          <div className="flex gap-2"><button className="btn btn-outline" onClick={() => setStep(2)}>Back</button><button className="btn btn-primary" onClick={next}>Prepare estimate →</button></div></div>}
        {step === 4 && <div><h3 className="font-bold mb-2">Estimate preparation</h3><p className="text-sm text-slate-600 mb-3">{svc.custom ? "Custom estimate request prepared for owner review." : `Routine estimate prepared: ${money(f.price)} (demo pricing). Ready to send to ${f.name}.`}</p>
          <div className="flex gap-2"><button className="btn btn-outline" onClick={() => setStep(3)}>Back</button><button className="btn btn-primary" onClick={next}>Send estimate →</button></div></div>}
        {step === 5 && <div><h3 className="font-bold mb-2">Custom quote approval</h3>
          {svc.custom ? <div className="space-y-2"><p className="text-sm text-slate-600">Owner review required. As the receptionist, mark the approval status:</p>
            <div className="flex gap-2">{["Pending", "Approved", "Rejected"].map((a) => <button key={a} className={`btn ${f.approval === a ? "btn-primary" : "btn-outline"}`} onClick={() => setF({ ...f, approval: a })}>{a}</button>)}</div></div>
            : <p className="text-sm text-slate-600 mb-3">Routine estimate — no custom approval needed. The estimate is ready to send.</p>}
          <div className="flex gap-2 mt-3"><button className="btn btn-outline" onClick={() => setStep(4)}>Back</button><button className="btn btn-primary" onClick={next}>Continue →</button></div></div>}
        {step === 6 && <div className="space-y-3"><h3 className="font-bold">Appointment scheduling</h3>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Date"><input className="input" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
            <Field label="Time"><select className="input" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })}>{["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"].map((t) => <option key={t}>{t}</option>)}</select></Field>
          </div>
          <p className="text-xs text-slate-500">Demo booking only. No appointment has been created in the client's actual Maidily account.</p>
          <div className="flex gap-2"><button className="btn btn-outline" onClick={() => setStep(5)}>Back</button><button className="btn btn-primary" disabled={!f.date} onClick={next}>Confirm booking →</button></div></div>}
        {step === 7 && <div><h3 className="font-bold mb-2">Confirmation message</h3>
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-sm mb-3">
            “Hi {f.name.split(" ")[0]}, this is Clear Choice Home Cleaning Services confirming your {svc.name} on {f.date} at {f.time}. {svc.custom ? "Our team will follow up with your custom estimate shortly." : `Your demo estimate is ${money(f.price)}.`} Reply here or call us at (470) 622-8884. Thank you!” <span className="text-xs text-slate-500">(Sample message — demo only.)</span>
          </div>
          <p className="text-xs text-slate-500 mb-3">Follow-up status: reminder scheduled · review request will be generated after completion.</p>
          <div className="flex gap-2"><button className="btn btn-outline" onClick={() => setStep(6)}>Back</button><button className="btn btn-primary" onClick={finish}><CheckCircle2 size={14} /> Complete workflow</button></div></div>}
      </Card>
      <p className="text-xs text-slate-400 mt-3 flex items-center gap-1"><RotateCcw size={12} /> Tip: try the “Office & Workspace Cleaning” service to see the custom-approval path.</p>
    </div>
  );
}
