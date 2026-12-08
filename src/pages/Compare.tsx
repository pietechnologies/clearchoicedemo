import { useState } from "react";
import { Bot, User, Layers, Play } from "lucide-react";
import { Card, PageTitle, SimNote } from "../components";

const SCENARIO = "A homeowner in Roswell calls at 8:40 PM asking for a deep cleaning for a 4-bed, 3-bath house and wants to talk to someone about a custom quote for a recurring plan.";

const ROWS = [
  { k: "Initial response", ai: "Answers instantly, 24/7 coverage during the AI call window", human: "Answers during staffed hours (9 AM–6 PM ET)", hyb: "AI answers instantly; human callback next business morning" },
  { k: "Customer qualification", ai: "Collects name, city, service, property size, frequency", human: "Asks follow-up questions and adapts to the customer", hyb: "AI collects structured details; human confirms nuance" },
  { k: "Pricing accuracy", ai: "Never states a price; collects details for the team to price", human: "Confirms the agreed price using owner judgment after review", hyb: "AI gathers details; human confirms the agreed price before it is sent" },
  { k: "Custom quote handling", ai: "Collects project details and submits a custom estimate request — no final price", human: "Reviews site details and prepares a confirmed estimate", hyb: "AI intake → human owner approves custom quote" },
  { k: "Booking workflow", ai: "Books only after the simulated booking action returns success", human: "Checks the calendar and confirms verbally", hyb: "AI checks simulated availability; human confirms the slot" },
  { k: "Follow-up", ai: "Schedules reminders and sample messages automatically", human: "Calls back personally; relies on staff time", hyb: "Automated reminders plus personal calls for high-value leads" },
  { k: "Escalation", ai: "Requests human assistance when the customer asks for the owner", human: "Handles escalations directly", hyb: "Escalations routed to the owner's queue with full context" },
  { k: "Availability", ai: "Available 24/7 for intake (booking follows business rules)", human: "Limited to business hours and staff capacity", hyb: "Intake 24/7; confirmations during business hours" },
  { k: "Operational limitations", ai: "Cannot judge complex or unusual situations; no live cleaner availability", human: "Limited capacity; higher cost per call; may miss calls during peaks", hyb: "Requires configuration and human review; more set-up than either alone" },
];

const MODES = [
  { id: "ai", label: "AI Receptionist", icon: Bot, key: "ai" as const },
  { id: "human", label: "Human Receptionist", icon: User, key: "human" as const },
  { id: "hyb", label: "AI + Human Hybrid", icon: Layers, key: "hyb" as const },
];

export default function Compare() {
  const [step, setStep] = useState(-1);
  const [visible, setVisible] = useState(false);

  return (
    <div className="fade-in">
      <PageTitle title="Human vs AI Comparison" sub="The same customer scenario, handled three ways" />
      <SimNote>AI handles routine interactions and automation. Humans handle exceptions, judgment, custom quotes and customer relationships. The hybrid model is recommended for most businesses. This comparison does not claim AI is always better than humans.</SimNote>

      <Card className="mt-4 mb-4">
        <div className="flex flex-wrap gap-3 items-start">
          <div className="flex-1 min-w-[260px]"><div className="text-xs font-bold text-violet-700 uppercase">Shared scenario</div><p className="text-sm mt-1">{SCENARIO}</p></div>
          <button className="btn btn-primary" onClick={() => { setVisible(true); setStep(0); }}><Play size={14} /> {visible ? "Replay" : "Run side-by-side"}</button>
          {visible && <div className="flex gap-1">
            <button className="btn btn-outline" disabled={step <= 0} onClick={() => setStep(step - 1)}>← Prev</button>
            <button className="btn btn-outline" disabled={step >= ROWS.length - 1} onClick={() => setStep(step + 1)}>Next dimension →</button>
          </div>}
        </div>
      </Card>

      <div className="grid md:grid-cols-3 gap-4 mb-4">
        {MODES.map((m) => (
          <Card key={m.id}>
            <div className="flex items-center gap-2 font-bold mb-2"><m.icon size={18} className="text-violet-600" /> {m.label}</div>
            <p className="text-sm text-slate-600 italic">
              {m.id === "ai" && "“Thank you for calling Clear Choice Home Cleaning Services. I'm the AI assistant…” Collects details, explains that the team confirms pricing after review, and submits a custom request for the Roswell plan."}
              {m.id === "human" && "“Hi, this is the Clear Choice team. Let me take your details.” Staff confirm the job after business hours — call is returned the next morning."}
              {m.id === "hyb" && "AI answers at 8:40 PM, captures the details and sends the custom request. The owner reviews it the next morning and calls the customer."}
            </p>
          </Card>
        ))}
      </div>

      <Card className="!p-0 overflow-x-auto">
        <table className="w-full text-sm min-w-[820px]">
          <thead><tr><th className="th w-40">Dimension</th>{MODES.map((m) => <th key={m.id} className="th">{m.label}</th>)}</tr></thead>
          <tbody>
            {ROWS.map((r, i) => {
              const hidden = visible && i > step;
              return (
                <tr key={r.k} className={`${visible && i === step ? "bg-violet-50" : ""} hover:bg-slate-50`}>
                  <td className="td font-semibold">{r.k}</td>
                  {MODES.map((m) => <td key={m.id} className="td align-top">{!visible ? r[m.key] : hidden ? <span className="text-slate-300">—</span> : r[m.key]}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
