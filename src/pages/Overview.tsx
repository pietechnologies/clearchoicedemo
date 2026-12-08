import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { useStore } from "../store";
import { Card, Stat, PageTitle, Badge, statusTone } from "../components";
import { money, invoicePaid } from "../data";

const COLORS = ["#6d28d9", "#2563eb", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444"];

export default function Overview({ go }: { go: (p: string) => void }) {
  const { state } = useStore();
  const s = state;

  const m = useMemo(() => {
    const totalInquiries = s.leads.length;
    const answered = s.calls.filter((c) => c.method !== "Missed").length;
    const missed = s.calls.filter((c) => c.method === "Missed").length;
    const leadsCaptured = s.leads.length;
    const estGen = s.estimates.length;
    const estApproved = s.estimates.filter((e) => e.status === "Approved" || e.status === "Converted to Booking").length;
    const booked = s.bookings.length;
    const completed = s.bookings.filter((b) => b.status === "Completed").length;
    const newPaying = completed; // demo: completed jobs = new paying customers
    const revenue = s.invoices.reduce((a, i) => a + invoicePaid(i), 0); // recorded payments only
    const adSpend = s.lsaSpend;
    const cpl = leadsCaptured ? adSpend / leadsCaptured : 0;
    const cpBooked = booked ? adSpend / booked : 0;
    const cpCustomer = newPaying ? adSpend / newPaying : 0;
    return { totalInquiries, answered, missed, leadsCaptured, estGen, estApproved, booked, completed, newPaying, revenue, adSpend, cpl, cpBooked, cpCustomer };
  }, [s]);

  const leadChart = useMemo(() => {
    const days: Record<string, number> = {};
    s.leads.forEach((l) => { const d = l.createdAt.slice(0, 10); days[d] = (days[d] || 0) + 1; });
    return Object.entries(days).sort().slice(-14).map(([d, n]) => ({ date: d.slice(5), leads: n }));
  }, [s]);

  const bookingChart = useMemo(() => {
    const days: Record<string, number> = {};
    s.bookings.forEach((b) => { days[b.date] = (days[b.date] || 0) + 1; });
    return Object.entries(days).sort().slice(-14).map(([d, n]) => ({ date: d.slice(5), bookings: n }));
  }, [s]);

  const revenueChart = useMemo(() => {
    const days: Record<string, number> = {};
    s.invoices.forEach((i) => i.payments.forEach((p) => { const d = p.at.slice(0, 10); days[d] = (days[d] || 0) + p.amount; }));
    return Object.entries(days).sort().slice(-14).map(([d, n]) => ({ date: d.slice(5), revenue: n }));
  }, [s]);

  const channel = useMemo(() => {
    const map: Record<string, number> = {};
    s.leads.forEach((l) => { map[l.source] = (map[l.source] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [s]);

  const upcoming = s.bookings.filter((b) => b.status === "Confirmed" || b.status === "Pending").sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const pendingEst = s.estimates.filter((e) => e.status === "Pending Review" || e.status === "Awaiting Customer").slice(0, 5);
  const dueFu = s.followups.filter((f) => f.status !== "Completed").slice(0, 5);

  return (
    <div className="fade-in">
      <PageTitle title="Business Overview" sub="Clear Choice Home Cleaning Services LLC · Alpharetta, GA · All figures are demonstration data" />
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3 mb-4">
        <Stat label="Total Inquiries" value={String(m.totalInquiries)} />
        <Stat label="Calls Received" value={String(s.calls.length)} sub={`${m.answered} answered`} />
        <Stat label="Missed Calls" value={String(m.missed)} accent="text-red-600" />
        <Stat label="Leads Captured" value={String(m.leadsCaptured)} />
        <Stat label="Estimates Generated" value={String(m.estGen)} />
        <Stat label="Estimates Approved" value={String(m.estApproved)} accent="text-emerald-600" />
        <Stat label="Appointments Booked" value={String(m.booked)} />
        <Stat label="Completed Jobs" value={String(m.completed)} />
        <Stat label="New Paying Customers" value={String(m.newPaying)} />
        <Stat label="Revenue Collected" value={money(m.revenue)} accent="text-emerald-600" sub={m.revenue === 0 ? "Recorded payments · none yet" : "Recorded payments"} />
        <Stat label="Ad Expenditure" value={money(m.adSpend)} sub="LSA (simulated)" />
        <Stat label="Cost / Lead" value={money(Math.round(m.cpl))} />
        <Stat label="Cost / Booked Job" value={money(Math.round(m.cpBooked))} />
        <Stat label="Cost / New Customer" value={money(Math.round(m.cpCustomer))} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <Card>
          <h3 className="font-bold text-sm mb-2">Lead Acquisition (last 14 days)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={leadChart}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Bar dataKey="leads" fill="#6d28d9" radius={[4, 4, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <h3 className="font-bold text-sm mb-2">Booking Conversion</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={bookingChart}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Bar dataKey="bookings" fill="#2563eb" radius={[4, 4, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <h3 className="font-bold text-sm mb-2">Revenue Collected (demo)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={revenueChart}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} /></LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <Card>
          <h3 className="font-bold text-sm mb-2">Marketing Channel Performance</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart><Pie data={channel} dataKey="value" nameKey="name" outerRadius={70} label>{channel.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} /></PieChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <div className="flex justify-between items-center mb-2"><h3 className="font-bold text-sm">Recent Calls</h3><button className="btn btn-ghost !py-1 text-xs" onClick={() => go("calls")}>View all →</button></div>
          <ul className="space-y-2 text-sm">
            {s.calls.slice(0, 5).map((c) => (
              <li key={c.id} className="flex justify-between gap-2"><span><b>{c.caller}</b> <span className="text-slate-500">· {c.outcome}</span></span><Badge tone={c.method === "Missed" ? "red" : "blue"}>{c.method}</Badge></li>
            ))}
          </ul>
        </Card>
        <Card>
          <div className="flex justify-between items-center mb-2"><h3 className="font-bold text-sm">Recent Leads</h3><button className="btn btn-ghost !py-1 text-xs" onClick={() => go("leads")}>View all →</button></div>
          <ul className="space-y-2 text-sm">
            {s.leads.slice(0, 5).map((l) => (
              <li key={l.id} className="flex justify-between gap-2"><span><b>{l.name}</b> <span className="text-slate-500">· {l.service}</span></span><Badge tone={statusTone(l.status)}>{l.status}</Badge></li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <div className="flex justify-between items-center mb-2"><h3 className="font-bold text-sm">Upcoming Appointments</h3><button className="btn btn-ghost !py-1 text-xs" onClick={() => go("bookings")}>Calendar →</button></div>
          {upcoming.length === 0 ? <p className="text-sm text-slate-500">No upcoming appointments.</p> : (
            <ul className="space-y-2 text-sm">{upcoming.map((b) => <li key={b.id}><b>{b.customer}</b> · {b.service}<br /><span className="text-slate-500 text-xs">{b.date} at {b.time} · {b.cleaner}</span></li>)}</ul>
          )}
        </Card>
        <Card>
          <div className="flex justify-between items-center mb-2"><h3 className="font-bold text-sm">Pending Estimates</h3><button className="btn btn-ghost !py-1 text-xs" onClick={() => go("estimates")}>View all →</button></div>
          {pendingEst.length === 0 ? <p className="text-sm text-slate-500">No pending estimates.</p> : (
            <ul className="space-y-2 text-sm">{pendingEst.map((e) => <li key={e.id} className="flex justify-between gap-2"><span><b>{e.customer}</b> · {e.service}</span><Badge tone={statusTone(e.status)}>{e.status}</Badge></li>)}</ul>
          )}
        </Card>
        <Card>
          <div className="flex justify-between items-center mb-2"><h3 className="font-bold text-sm">Follow-up Reminders</h3><button className="btn btn-ghost !py-1 text-xs" onClick={() => go("followups")}>View all →</button></div>
          {dueFu.length === 0 ? <p className="text-sm text-slate-500">All follow-ups complete.</p> : (
            <ul className="space-y-2 text-sm">{dueFu.map((f) => <li key={f.id}><b>{f.title}</b><br /><span className="text-slate-500 text-xs">{f.kind} · {f.status}</span></li>)}</ul>
          )}
        </Card>
      </div>
    </div>
  );
}
