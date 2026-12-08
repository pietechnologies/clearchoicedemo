import { useState } from "react";
import { Star, MapPin, Clock, Phone, Globe, Image, Send, Wand2, Megaphone } from "lucide-react";
import { useStore, uid } from "../store";
import { Card, PageTitle, Badge, SimNote, Stat, Field } from "../components";
import { BUSINESS, SERVICES, SERVICE_AREAS } from "../data";
import { GbpService } from "../services";

const HOURS = [["Monday", "9:00 AM – 6:00 PM"], ["Tuesday", "9:00 AM – 6:00 PM"], ["Wednesday", "9:00 AM – 6:00 PM"], ["Thursday", "9:00 AM – 6:00 PM"], ["Friday", "9:00 AM – 6:00 PM"], ["Saturday", "9:00 AM – 6:00 PM"], ["Sunday", "9:00 AM – 6:00 PM"]];

const SAMPLE_REVIEWS = [
  { id: "rev-1", author: "Sample reviewer — Alpharetta", stars: 5, review: "Our townhouse has never looked this good. The crew was on time and the eco-friendly products smelled great. (Demonstration record.)", status: "Not responded (demo)" },
  { id: "rev-2", author: "Sample reviewer — Roswell", stars: 5, review: "Booked a deep clean before the holidays. Friendly team and very thorough on the baseboards. (Demonstration record.)", status: "Not responded (demo)" },
  { id: "rev-3", author: "Sample reviewer — Johns Creek", stars: 4, review: "Move-out clean went smoothly and the walkthrough checklist helped. Scheduling took a day longer than I hoped. (Demonstration record.)", status: "Not responded (demo)" },
  { id: "rev-4", author: "Sample reviewer — Cumming", stars: 5, review: "Recurring biweekly service has been consistent. Easy to reach by phone. (Demonstration record.)", status: "Not responded (demo)" },
  { id: "rev-5", author: "Sample reviewer — Milton", stars: 3, review: "The post-construction clean was good, but dust returned in one room. Glad the team followed up. (Demonstration record.)", status: "Not responded (demo)" },
];

function draftReply(review: string, stars: number) {
  const first = review.split(" ")[0];
  if (stars >= 4) return `Thank you so much for the kind words! We're glad your home felt fresh and welcoming. We appreciate you choosing Clear Choice Home Cleaning Services, and we look forward to serving you again.`;
  return `Thank you for sharing your feedback. We're sorry your experience didn't fully meet expectations. Please call us at (470) 622-8884 so we can review what happened and make it right.`;
}

export default function GBP() {
  const { state, set, toast } = useStore();
  const [postTitle, setPostTitle] = useState("Spring Refresh Special — Ask for a Demo Estimate");
  const [postBody, setPostBody] = useState("Planning a spring refresh in Alpharetta or Roswell? Request a free estimate from Clear Choice Home Cleaning Services. (Sample post — not published.)");
  const [postWhen, setPostWhen] = useState("2026-12-15");
  const [review, setReview] = useState<any>(null);
  const [draft, setDraft] = useState("");
  const [publishing, setPublishing] = useState(false);

  async function createPost() {
    if (!postTitle.trim() || !postBody.trim()) { toast("Title and body are required.", "err"); return; }
    setPublishing(true);
    await GbpService.fetchProfile();
    setPublishing(false);
    set((s) => ({ ...s, posts: [{ id: uid("post"), title: postTitle, body: postBody, when: postWhen, status: "Draft (demo)" }, ...s.posts] }));
    toast("Sample post saved to demo calendar. Nothing was published to Google.");
  }

  function generateDraft(r: any) { setReview(r); setDraft(draftReply(r.review, r.stars ?? 5)); }

  const allReviews = [...state.reviewDrafts.map((r: any) => ({ ...r })), ...SAMPLE_REVIEWS.filter((r) => !state.reviewDrafts.some((d: any) => d.id === r.id))];

  function saveDraft() {
    if (!review) return;
    set((s) => {
      const exists = s.reviewDrafts.some((d: any) => d.id === review.id);
      const base = exists ? s.reviewDrafts : [...s.reviewDrafts, { ...review }];
      return { ...s, reviewDrafts: base.map((d: any) => d.id === review.id ? { ...d, draft, status: "Draft saved (demo)" } : d) };
    });
    toast("Review response draft saved (demo). Not posted to Google.");
  }

  const stars = 4.9;
  const schedule = [
    { date: "Dec 10", item: "Before & after: Alpharetta deep clean (sample photo)" },
    { date: "Dec 14", item: "Team photo — veteran-owned crew (sample)" },
    { date: "Dec 18", item: "Eco-friendly products spotlight (sample)" },
    { date: "Dec 22", item: "Holiday hosting clean checklist (sample)" },
  ];

  return (
    <div className="fade-in">
      <PageTitle title="Google Business Profile" sub="Demonstration profile data for Clear Choice Home Cleaning Services" />
      <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-3 mb-4 flex flex-wrap gap-2 items-center">
        <Badge tone="amber">DEMO DATA</Badge><Badge tone="amber">SIMULATED</Badge>
        <span className="text-sm font-semibold text-amber-900">This is NOT a connection to the real Google Business Profile. Nothing is published or changed on Google.</span>
      </div>

      <div className="grid md:grid-cols-4 gap-3 mb-4">
        <Stat label="Profile views (sample)" value="4,812" sub="Last 30 days" />
        <Stat label="Search appearances (sample)" value="18,540" sub="Last 30 days" />
        <Stat label="Website clicks (sample)" value="612" sub="Last 30 days" />
        <Stat label="Phone calls (sample)" value="138" sub="Last 30 days" />
        <Stat label="Direction requests (sample)" value="201" sub="Last 30 days" />
        <Stat label="Average rating (sample)" value={`${stars} ★`} sub="Demo reviews" />
        <Stat label="Customer reviews (sample)" value={String(allReviews.length)} sub="Demo records" />
        <Stat label="Posts (demo)" value={String(state.posts.length)} sub="Calendar entries" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <Card>
          <h3 className="font-bold mb-3 flex items-center gap-2"><MapPin size={16} /> Business Information (demo)</h3>
          <div className="text-sm space-y-1">
            <p><b>Business name:</b> {BUSINESS.name}</p>
            <p><b>Address:</b> {BUSINESS.address}</p>
            <p className="flex items-center gap-1"><Phone size={12} /> {BUSINESS.phone}</p>
            <p className="flex items-center gap-1"><Globe size={12} /> {BUSINESS.website}</p>
            <p><b>Primary category:</b> House Cleaning Service</p>
            <p><b>Secondary categories:</b> Apartment cleaning, Office cleaning, Move-out cleaning, Post-construction cleaning</p>
            <p><b>Attributes:</b> {BUSINESS.attributes.join(" · ")}</p>
          </div>
          <h4 className="font-bold text-sm mt-4 mb-1 flex items-center gap-1"><Clock size={14} /> Opening Hours (demo)</h4>
          <table className="text-xs w-full"><tbody>{HOURS.map(([d, h]) => <tr key={d}><td className="py-0.5">{d}</td><td>{h}</td></tr>)}</tbody></table>
        </Card>
        <Card>
          <h3 className="font-bold mb-3">Service Categories & Areas (demo)</h3>
          <div className="flex flex-wrap gap-1 mb-3">{SERVICES.map((s) => <Badge key={s.id} tone={s.custom ? "amber" : "violet"}>{s.name}</Badge>)}</div>
          <h4 className="font-bold text-sm mb-1">Service areas ({SERVICE_AREAS.length})</h4>
          <div className="flex flex-wrap gap-1">{SERVICE_AREAS.map((a) => <Badge key={a} tone="blue">{a.replace(", GA", "")}</Badge>)}</div>
          <h4 className="font-bold text-sm mt-4 mb-1 flex items-center gap-1"><Image size={14} /> Photo Publishing Calendar (demo)</h4>
          <ul className="text-xs space-y-1">{schedule.map((p) => <li key={p.date} className="flex gap-2"><b className="w-14">{p.date}</b> {p.item}</li>)}</ul>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <Card>
          <h3 className="font-bold mb-3 flex items-center gap-2"><Megaphone size={16} /> Create a Sample Post</h3>
          <div className="space-y-2">
            <Field label="Title"><input className="input" value={postTitle} onChange={(e) => setPostTitle(e.target.value)} /></Field>
            <Field label="Body"><textarea className="input" rows={3} value={postBody} onChange={(e) => setPostBody(e.target.value)} /></Field>
            <Field label="Scheduled date (demo)"><input className="input" type="date" value={postWhen} onChange={(e) => setPostWhen(e.target.value)} /></Field>
            <button className="btn btn-primary" onClick={createPost} disabled={publishing}>{publishing ? "Saving…" : "Save sample post"}</button>
          </div>
          <h4 className="font-bold text-sm mt-4 mb-2">Post Calendar (demo)</h4>
          {state.posts.length === 0 ? <p className="text-sm text-slate-400">No posts yet.</p> : (
            <ul className="space-y-2 max-h-60 overflow-y-auto">{state.posts.map((p) => <li key={p.id} className="border border-slate-200 rounded-lg p-2 text-sm"><div className="flex justify-between"><b>{p.title}</b><Badge tone="gray">{p.status}</Badge></div><div className="text-xs text-slate-500">{p.when} — {p.body}</div></li>)}</ul>
          )}
        </Card>

        <Card>
          <h3 className="font-bold mb-3 flex items-center gap-2"><Star size={16} /> Sample Reviews & Response Drafts</h3>
          <SimNote>Sample reviews are demonstration records, not real customer reviews. Drafts are never posted to Google.</SimNote>
          <div className="mt-3 divide-y divide-slate-100">
            {allReviews.map((r: any) => (
              <div key={r.id} className="py-2">
                <div className="flex justify-between text-sm"><b>{r.stars ?? 5}★ · {r.author ?? "Sample customer"}</b><Badge tone="gray">{r.status}</Badge></div>
                <p className="text-sm text-slate-600 mt-1">“{r.review}”</p>
                <button className="btn btn-outline !py-1 !text-xs mt-2" onClick={() => generateDraft(r)}><Wand2 size={12} /> Draft response</button>
              </div>
            ))}
          </div>
          {review && (
            <div className="mt-3 border border-violet-200 bg-violet-50/40 rounded-lg p-3 space-y-2">
              <Field label="Response draft (editable)"><textarea className="input" rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} /></Field>
              <div className="flex gap-2"><button className="btn btn-primary" onClick={saveDraft}><Send size={14} /> Save draft</button><button className="btn btn-outline" onClick={() => setReview(null)}>Close</button></div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
