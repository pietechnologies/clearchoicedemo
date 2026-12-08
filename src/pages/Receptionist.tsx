import { useEffect, useRef, useState } from "react";
import { Phone, PhoneOff, Mic, MicOff, Bot, User, Settings, Send, CheckCircle2, AlertTriangle, Loader2, Play, RotateCcw } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, Field, SimNote, Modal } from "../components";
import { BUSINESS, SERVICES, SERVICE_AREAS, SCENARIOS, PRICING_NOTE, money } from "../data";
import EstimateBuilder, { EMPTY_ESTIMATE, addEstimateWithLead } from "../estimator";
import { parsePropertyText, buildQuote, type EstimateInput, type EstRoom } from "../pricing";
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

  // Builds the estimate from what the caller has said so far. Returns null if size is still missing.
  function quoteFromCapture(ex: Record<string, string>, rcard: any) {
    const serviceId = SERVICES.find((x) => x.name === ex.service)?.id;
    if (!serviceId) return null;
    const rooms: EstRoom[] = ex.rooms ? JSON.parse(ex.rooms) : [];
    const stated = ex.stated ? +ex.stated : 0;
    if (rooms.length === 0 && !stated) return null;
    const input: EstimateInput = { ...EMPTY_ESTIMATE, serviceId, rooms, statedSqft: stated, basis: rooms.length ? "measured" : "stated", beds: +(ex.beds || 0), baths: +(ex.baths || 0), city: ex.city || "Alpharetta, GA" };
    return buildQuote(input, rcard);
  }

  // ── Simulated AI brain ──────────────────────────────────────────────────────
  function aiReply(text: string) {
    const t = text.toLowerCase();
    const ex = { ...exRef.current };
    if (!ex.city) { const a0 = SERVICE_AREAS.find((a) => t.includes(a.split(",")[0].toLowerCase())); if (a0) ex.city = a0; }
    const push = (who: Msg["who"], txt: string) => setMsgs((m) => [...m, { who, text: txt }]);
    const prop = parsePropertyText(text);
    if (prop.rooms.length && !ex.rooms) ex.rooms = JSON.stringify(prop.rooms);
    if (prop.statedSqft && !ex.stated) ex.stated = String(prop.statedSqft);
    const quoteLine = (q: ReturnType<typeof buildQuote> | null) => {
      if (!q) return null;
      const svcObj = SERVICES.find((x) => x.name === ex.service);
      if (svcObj?.custom) return `For ${ex.service}, I can't give a price over the phone. I've captured your project size and will send it to our team for a custom estimate.`;
      if (q.result.status !== "priced") return `Thank you. Our team will confirm the price for your ${ex.service} before anything is booked.`;
      const sizeNote = q.discrepancy ? ` You mentioned about ${q.stated.toLocaleString()} square feet, but the room sizes add up to ${q.measured.toLocaleString()}, so I've used the room sizes. Our team will confirm on the walkthrough.` : "";
      return `Based on about ${q.sqft.toLocaleString()} square feet, the estimated price for ${ex.service} is ${money(q.result.total ?? 0)}.${sizeNote} This is an estimate. Our team confirms the final price with you before anything is booked. Would you like me to check availability?`;
    };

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
    if ((prop.rooms.length || prop.statedSqft) && ex.service && !ex.sizeNoted) {
      ex.sizeNoted = "1";
      if (prop.beds) ex.beds = String(prop.beds);
      if (prop.baths) ex.baths = String(prop.baths);
      const q = quoteFromCapture(ex, state.rateCard);
      const line = quoteLine(q);
      push("ai", line ?? "Thank you. How many bedrooms and bathrooms does the property have?");
      setExtracted(ex); return;
    }
    const bedsM = text.match(/(\d+)\s*bed/); const bathsM = text.match(/(\d+)\s*bath/);
    if ((bedsM || bathsM) && !ex.beds) {
      ex.beds = bedsM ? bedsM[1] : "3"; ex.baths = bathsM ? bathsM[1] : "2";
      const svcId = SERVICES.find((s) => s.name === ex.service)?.id || "standard";
      const svcObj = SERVICES.find((s) => s.id === svcId);
      if (svcObj?.custom) {
        push("ai", `Thank you. For ${ex.service}, I can't give a final price over the phone — I'll collect your project details and send a custom estimate request to our team for review. Could you tell me a bit about the project (size, timeline, special requirements)?`);
      } else {
        const q3 = quoteFromCapture(ex, state.rateCard);
        push("ai", quoteLine(q3) ?? `Thank you. I've noted a ${ex.service} for ${ex.beds} bedrooms and ${ex.baths} bathrooms. Could you tell me the size of each room, or roughly how many square feet the home is, so I can estimate the price?`);
      }
      setExtracted(ex); return;
    }
    if (t.includes("book") || t.includes("schedule") || t.includes("appointment") || t.includes("yes")) {
      const leadId = uid("lead");
      const svcId = SERVICES.find((s) => s.name === ex.service)?.id || "standard";
      const svcObj = SERVICES.find((s) => s.id === svcId);
      const d = new Date(); d.setDate(d.getDate() + 3);
      const date = d.toISOString().slice(0, 10);
      set((s) => ({
        ...s,
        leads: [{ id: leadId, name: ex.name || "Simulated customer", phone: ex.phone || "(470) 555-0100", email: "", city: ex.city || "Alpharetta, GA", service: ex.service || "Standard Cleaning", source: "Phone Calls", status: "Booked", handling: "AI", notes: "Created by AI receptionist (simulated call).", createdAt: new Date().toISOString(), history: [{ at: new Date().toISOString(), text: "Lead created by AI receptionist." }] }, ...s.leads],
        estimates: [{ id: uid("est"), leadId, customer: ex.name || "Simulated customer", service: ex.service || "Standard Cleaning", sqft: quoteFromCapture(ex, state.rateCard)?.sqft ?? 0, beds: parseInt(ex.beds || "0"), baths: parseInt(ex.baths || "0"), frequency: "One-time", requirements: "", offeredPrice: svcObjPrice(ex, state.rateCard), offerStatus: "Not offered", status: svcObj?.custom ? "Pending Review" : "Approved", kind: svcObj?.custom ? "Custom" : "Routine", createdAt: new Date().toISOString(), notes: svcObj?.custom ? "Custom estimate requested via AI call." : "Routine estimate from AI call (price to be confirmed after review)." }, ...s.estimates],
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
      const q4 = quoteFromCapture(ex, state.rateCard);
      push("ai", quoteLine(q4) ?? (ex.service ? `I can estimate that. Could you tell me the size of each room (for example, 12 by 12 feet for a bedroom), or roughly how many square feet the home is?` : `I can estimate that. Which cleaning service are you interested in?`));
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

  function svcObjPrice(ex: Record<string, string>, rcard: any): number | null {
    const q = quoteFromCapture(ex, rcard);
    const svcObj = SERVICES.find((x) => x.name === ex.service);
    return q && !svcObj?.custom && q.result.status === "priced" ? q.result.total : null;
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
                {["Capture customer details", "Create lead", "Confirm pricing with team", "Generate routine estimate", "Request custom estimate approval", "Check simulated availability", "Create simulated booking", "Schedule follow-up", "Mark missed call", "Request human assistance"].map((a) => (
                  <li key={a} className="flex items-center gap-1"><CheckCircle2 size={12} className="text-emerald-600" /> {a}</li>
                ))}
              </ul>
              <p className="text-[11px] text-slate-500 mt-2">A booking is successful only after the demo booking action returns success. The AI never invents prices or approvals.</p>
            </Card>
            <Card>
              <h3 className="font-bold text-sm mb-2">Pricing Policy</h3>
              <p className="text-[11px] text-amber-800 font-semibold mb-2">{PRICING_NOTE}</p>
              <ul className="text-xs space-y-1 text-slate-600 list-disc pl-4">
                <li>Routine services: price confirmed after review.</li>
                <li>Commercial and post-construction: custom estimate approval.</li>
                <li>The AI never states a price.</li>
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
  const { state, set, toast } = useStore();
  const [step, setStep] = useState(0);
  const [cust, setCust] = useState({ name: "", phone: "", email: "", req: "" });
  const [est, setEst] = useState<EstimateInput>(EMPTY_ESTIMATE);
  const [booking, setBooking] = useState({ date: "", time: "9:00 AM" });
  const [approval, setApproval] = useState("Pending");
  const [accepted, setAccepted] = useState<null | boolean>(null);
  const svc = SERVICES.find((s) => s.id === est.serviceId) ?? SERVICES[0];
  const quote = buildQuote(est, state.rateCard);
  const steps = svc.custom
    ? ["Incoming inquiry", "Customer details", "Property & service", "Estimate", "Custom approval", "Scheduling", "Confirmation"]
    : ["Incoming inquiry", "Customer details", "Property & service", "Estimate", "Scheduling", "Confirmation"];
  const current = steps[step];
  const last = steps.length - 1;

  function reset() {
    setStep(0); setCust({ name: "", phone: "", email: "", req: "" }); setEst(EMPTY_ESTIMATE);
    setBooking({ date: "", time: "9:00 AM" }); setApproval("Pending"); setAccepted(null);
  }

  function finish() {
    const out = addEstimateWithLead(set, est, state.rateCard, { name: cust.name, phone: cust.phone, email: cust.email, source: "Phone Calls", handling: "Human" });
    const bookable = !svc.custom && accepted === true;
    const now = new Date().toISOString();
    set((s) => ({
      ...s,
      leads: s.leads.map((l) => l.id === out.leadId ? { ...l, status: bookable ? "Booked" : svc.custom ? "Awaiting Approval" : "Estimate Sent", notes: `Human workflow simulation. ${cust.req || ""}`.trim() } : l),
      estimates: s.estimates.map((e) => e.id === out.estId ? {
        ...e,
        status: svc.custom ? (approval === "Approved" ? "Approved" : approval === "Rejected" ? "Rejected" : "Pending Review")
          : accepted === true ? "Approved" : accepted === false ? "Rejected" : "Awaiting Customer",
        offerStatus: accepted === true ? "Accepted" : accepted === false ? "Declined" : "Offered",
        requirements: [e.requirements, cust.req].filter(Boolean).join(", "),
      } : e),
      bookings: bookable ? [{ id: uid("bk"), leadId: out.leadId, customer: cust.name, service: svc.name, date: booking.date, time: booking.time, cleaner: "Unassigned", status: "Confirmed", address: est.city, notes: "Booked via human workflow simulation. Demo booking only." }, ...s.bookings] : s.bookings,
      followups: [{ id: uid("fu"), title: `Follow-up — ${cust.name}`, kind: bookable ? "Booking reminder" : "Estimate follow-up", leadId: out.leadId, due: now, status: "Scheduled", message: `Hi ${cust.name.split(" ")[0]}, this is Clear Choice Home Cleaning Services following up on your ${svc.name}. (Sample message — demo only.)` }, ...s.followups],
    }));
    toast(bookable ? "Workflow complete: lead, estimate and booking created (demo)." : svc.custom ? "Custom estimate sent to the approval queue." : "Estimate recorded. Customer has not accepted, so no booking was created.");
    reset();
    go(bookable ? "bookings" : "estimates");
  }

  return (
    <div>
      <SimNote><b>HUMAN WORKFLOW SIMULATION — NOT A LIVE STAFFED PHONE SERVICE.</b> You are acting as the receptionist. Complete each step to take a customer from inquiry to confirmed booking.</SimNote>
      <ol className="flex flex-wrap gap-1.5 mt-4 mb-4">
        {steps.map((s, i) => (
          <li key={s} className={`badge ${i === step ? "badge-violet" : i < step ? "badge-green" : "badge-gray"}`}>{i + 1}. {s}</li>
        ))}
      </ol>

      {current === "Incoming inquiry" && (
        <Card className="p-5 max-w-3xl">
          <h3 className="font-bold mb-2">Incoming customer inquiry</h3>
          <p className="text-sm text-slate-600 mb-4">A customer calls Clear Choice Home Cleaning Services at (470) 622-8884. Greet them, confirm the service, and ask for the property size. Ask for room sizes, or the customer's estimate of total square feet.</p>
          <button className="btn btn-primary" onClick={() => setStep(1)}>Answer the call</button>
        </Card>
      )}

      {current === "Customer details" && (
        <Card className="p-5 max-w-3xl space-y-3">
          <h3 className="font-bold">Customer details</h3>
          <Field label="Full name"><input className="input" value={cust.name} onChange={(e) => setCust({ ...cust, name: e.target.value })} placeholder="e.g. Sarah Johnson" /></Field>
          <div className="grid md:grid-cols-2 gap-3">
            <Field label="Phone"><input className="input" value={cust.phone} onChange={(e) => setCust({ ...cust, phone: e.target.value })} placeholder="(470) 555-0000" /></Field>
            <Field label="Email"><input className="input" value={cust.email} onChange={(e) => setCust({ ...cust, email: e.target.value })} placeholder="name@example.com" /></Field>
          </div>
          <div className="flex gap-2"><button className="btn btn-outline" onClick={() => setStep(0)}>Back</button><button className="btn btn-primary" disabled={!cust.name || !cust.phone} onClick={() => setStep(2)}>Continue</button></div>
        </Card>
      )}

      {current === "Property & service" && (
        <div className="space-y-3">
          <Card className="p-4 max-w-3xl"><Field label="Special requirements"><input className="input" value={cust.req} onChange={(e) => setCust({ ...cust, req: e.target.value })} placeholder="e.g. pet hair, inside oven" /></Field></Card>
          <EstimateBuilder value={est} onChange={setEst} rc={state.rateCard} showAvailability={false} footer={
            <div className="flex gap-2 pt-1"><button className="btn btn-outline flex-1 justify-center" onClick={() => setStep(1)}>Back</button><button className="btn btn-primary flex-1 justify-center" disabled={est.rooms.length === 0 && !est.statedSqft} onClick={() => setStep(3)}>Prepare estimate</button></div>
          } />
        </div>
      )}

      {current === "Estimate" && (
        <Card className="p-5 max-w-3xl">
          <h3 className="font-bold mb-1">Estimate for {cust.name}</h3>
          <p className="text-sm text-slate-600 mb-4">{svc.name} · {quote.sqft.toLocaleString()} sq ft · {est.beds} bed · {est.baths} bath · {est.frequency}</p>
          {svc.custom ? (
            <p className="text-sm bg-amber-50 border border-amber-200 rounded-lg p-3 text-amber-900">Custom project. No automatic price is calculated. The request goes to the owner approval queue.</p>
          ) : quote.result.status === "priced" ? (
            <>
              <div className="rounded-lg border border-slate-200 p-4 mb-4">
                <div className="text-xs text-slate-500">Estimated price</div>
                <div className="text-3xl font-bold text-navy-900 tabular-nums">{money(quote.result.total ?? 0)}</div>
                <p className="text-xs text-slate-500 mt-1">Clear Choice confirms the final price before booking.</p>
              </div>
              <p className="text-sm text-slate-700 mb-2">Read the estimate to the customer and ask if they would like to go ahead:</p>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm italic text-slate-700 mb-4">
                “Based on {quote.sqft.toLocaleString()} square feet, the estimated price for {svc.name.toLowerCase()} is {money(quote.result.total ?? 0)}. Our team will confirm the final price before we book.”
              </div>
              <div className="flex gap-2 flex-wrap">
                <button className={`btn ${accepted === true ? "btn-primary" : "btn-outline"}`} onClick={() => setAccepted(true)}>Customer accepts</button>
                <button className={`btn ${accepted === false ? "btn-danger" : "btn-outline"}`} onClick={() => setAccepted(false)}>Customer declines</button>
              </div>
            </>
          ) : (
            <p className="text-sm bg-red-50 border border-red-200 rounded-lg p-3 text-red-800">{quote.result.note}</p>
          )}
          <div className="flex gap-2 mt-4"><button className="btn btn-outline" onClick={() => setStep(2)}>Back</button>
            <button className="btn btn-primary" disabled={!svc.custom && quote.result.status === "priced" && accepted === null} onClick={() => setStep(step + 1)}>Continue</button></div>
        </Card>
      )}

      {current === "Custom approval" && (
        <Card className="p-5 max-w-3xl">
          <h3 className="font-bold mb-2">Custom quote approval</h3>
          <p className="text-sm text-slate-600 mb-3">Owner review is required. Record the approval decision:</p>
          <div className="flex gap-2">{["Pending", "Approved", "Rejected"].map((a) => <button key={a} className={`btn ${approval === a ? "btn-primary" : "btn-outline"}`} onClick={() => setApproval(a)}>{a}</button>)}</div>
          <div className="flex gap-2 mt-4"><button className="btn btn-outline" onClick={() => setStep(step - 1)}>Back</button><button className="btn btn-primary" onClick={() => setStep(step + 1)}>Continue</button></div>
        </Card>
      )}

      {current === "Scheduling" && (
        <Card className="p-5 max-w-3xl space-y-3">
          <h3 className="font-bold">Appointment scheduling</h3>
          {accepted === false && !svc.custom && <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">The customer declined the estimate, so no booking will be created.</p>}
          <div className="grid grid-cols-2 gap-2">
            <Field label="Date"><input className="input" type="date" value={booking.date} onChange={(e) => setBooking({ ...booking, date: e.target.value })} /></Field>
            <Field label="Time"><select className="input" value={booking.time} onChange={(e) => setBooking({ ...booking, time: e.target.value })}>{["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"].map((t) => <option key={t}>{t}</option>)}</select></Field>
          </div>
          <p className="text-xs text-slate-500">Demo booking only. No appointment has been created in the client's actual Maidily account.</p>
          <div className="flex gap-2"><button className="btn btn-outline" onClick={() => setStep(step - 1)}>Back</button><button className="btn btn-primary" disabled={!booking.date} onClick={() => setStep(step + 1)}>Continue</button></div>
        </Card>
      )}

      {current === "Confirmation" && (
        <Card className="p-5 max-w-3xl">
          <h3 className="font-bold mb-2">Confirmation message (simulated)</h3>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm mb-3">
            “Hi {cust.name.split(" ")[0]}, this is Clear Choice Home Cleaning Services confirming your {svc.name}{booking.date && accepted ? ` on ${booking.date} at ${booking.time}` : ""}. {svc.custom ? "Our team will follow up with your custom estimate shortly." : "Reply here or call us at (470) 622-8884 with any questions."} Thank you!” <span className="text-xs text-slate-500">(Sample message — demo only.)</span>
          </div>
          <div className="flex gap-2"><button className="btn btn-outline" onClick={() => setStep(step - 1)}>Back</button><button className="btn btn-primary" onClick={finish}><CheckCircle2 size={14} /> Complete workflow</button></div>
        </Card>
      )}
      <p className="text-xs text-slate-400 mt-4 flex items-center gap-1"><RotateCcw size={12} /> Tip: choose “Office & Workspace Cleaning” to see the custom approval path.</p>
    </div>
  );
}
