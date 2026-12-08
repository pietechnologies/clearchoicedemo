import { useState } from "react";
import { Globe, Search, CheckCircle2, AlertTriangle, XCircle, FileText, Link2 } from "lucide-react";
import { Card, PageTitle, Badge, SimNote, Stat, Modal } from "../components";
import { KEYWORD_GROUPS, PROPOSED_PAGES } from "../data";
import { CsvButton } from "../components";

const KEYWORDS = KEYWORD_GROUPS.map((k, i) => ({ kw: k, pos: [4, 7, 9, 3, 12, 15, 11, 18, 14][i], vol: [880, 720, 260, 390, 480, 310, 210, 150, 290][i], clicks: [46, 31, 9, 18, 12, 8, 6, 3, 7][i] }));

const AUDIT = [
  { sev: "High", area: "Technical", finding: "Sample: 2 landing pages missing unique meta descriptions", fix: "Write unique 150–160 character descriptions with city + service." },
  { sev: "High", area: "Local", finding: "Sample: Google Business Profile categories not mirrored on the homepage", fix: "Add service category and service-area sections to the homepage." },
  { sev: "Medium", area: "On-page", finding: "Sample: Service pages lack FAQ schema", fix: "Add FAQ content and FAQPage schema to core service pages." },
  { sev: "Medium", area: "Content", finding: "Sample: No city-specific pages for Roswell or Johns Creek", fix: "Publish location pages from the planner below after review." },
  { sev: "Low", area: "Technical", finding: "Sample: Image alt text missing on 6 gallery images", fix: "Add descriptive alt text to gallery images." },
];

export default function SEO() {
  const [tab, setTab] = useState<"health" | "keywords" | "pages" | "audit">("health");
  const [page, setPage] = useState<any>(null);
  const [kwFilter, setKwFilter] = useState("");
  const [planned, setPlanned] = useState<Record<string, string>>({});

  const tabs = [["health", "Website Health"], ["keywords", "Keywords & Performance"], ["pages", "Location Page Planner"], ["audit", "SEO Audit"]] as const;

  return (
    <div className="fade-in">
      <PageTitle title="SEO & Website" sub="Reference site: clearchoicehomecleaningservices.com" />
      <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-3 mb-4 flex flex-wrap gap-2 items-center">
        <Badge tone="amber">SAMPLE METRICS</Badge>
        <span className="text-sm font-semibold text-amber-900">No Google Search Console or live ranking data is connected. Rankings, impressions and clicks below are sample figures, not measured results.</span>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {tabs.map(([k, l]) => <button key={k} className={`btn ${tab === k ? "btn-primary" : "btn-outline"}`} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === "health" && (
        <div className="space-y-4">
          <div className="grid md:grid-cols-4 gap-3">
            <Stat label="Website health (sample)" value="82 / 100" sub="Simulated audit score" accent="emerald" />
            <Stat label="Organic impressions (sample)" value="14,260" sub="Last 28 days · sample" />
            <Stat label="Organic clicks (sample)" value="412" sub="Last 28 days · sample" />
            <Stat label="Indexed pages (sample)" value="11 of 14" sub="Sample indexing status" />
          </div>
          <div className="grid lg:grid-cols-3 gap-4">
            <Card><h3 className="font-bold mb-2">Technical SEO</h3><ul className="text-sm space-y-1"><li className="flex gap-2"><CheckCircle2 size={14} className="text-emerald-600" /> HTTPS enabled (sample check)</li><li className="flex gap-2"><CheckCircle2 size={14} className="text-emerald-600" /> Mobile-friendly layout (sample)</li><li className="flex gap-2"><AlertTriangle size={14} className="text-amber-600" /> Sitemap coverage: partial (sample)</li></ul></Card>
            <Card><h3 className="font-bold mb-2">Local SEO</h3><ul className="text-sm space-y-1"><li>Business name, address & phone consistent (sample)</li><li>Service areas: 20 configured</li><li>Google Business Profile linked: <b>demo only</b></li></ul></Card>
            <Card><h3 className="font-bold mb-2">Content Progress</h3><div className="text-sm space-y-2">{[["Core service pages", 70], ["Location pages", 35], ["Blog / guides", 20]].map(([l, p]: any) => <div key={l}><div className="flex justify-between"><span>{l}</span><span>{p}% (sample)</span></div><div className="h-2 bg-slate-100 rounded"><div className="h-2 bg-violet-600 rounded" style={{ width: `${p}%` }} /></div></div>)}</div></Card>
          </div>
          <Card>
            <h3 className="font-bold mb-2 flex items-center gap-2"><Link2 size={15} /> Backlink Overview (sample)</h3>
            <div className="grid md:grid-cols-3 gap-3 text-sm"><p><b>Referring domains:</b> 38 (sample)</p><p><b>Local citations:</b> 24 listings (sample)</p><p><b>Lost links flagged:</b> 2 (sample)</p></div>
          </Card>
        </div>
      )}

      {tab === "keywords" && (
        <Card>
          <div className="flex flex-wrap gap-2 mb-3">
            <div className="relative"><Search size={14} className="absolute left-2 top-2.5 text-slate-400" /><input className="input !pl-7 !w-64" placeholder="Filter keywords…" value={kwFilter} onChange={(e) => setKwFilter(e.target.value)} /></div>
            <div className="ml-auto"><CsvButton filename="clearchoice-keywords-sample.csv" rows={[["Keyword", "Avg position (sample)", "Monthly volume (sample)", "Clicks (sample)"], ...KEYWORDS.map((k) => [k.kw, String(k.pos), String(k.vol), String(k.clicks)])]} /></div>
          </div>
          <table className="w-full text-sm">
            <thead><tr><th className="th">Keyword group</th><th className="th">Avg position</th><th className="th">Volume</th><th className="th">Clicks</th><th className="th">Status</th></tr></thead>
            <tbody>
              {KEYWORDS.filter((k) => k.kw.toLowerCase().includes(kwFilter.toLowerCase())).map((k) => (
                <tr key={k.kw} className="hover:bg-slate-50"><td className="td font-semibold">{k.kw}</td><td className="td">{k.pos} <span className="text-xs text-slate-400">(sample)</span></td><td className="td">{k.vol}</td><td className="td">{k.clicks}</td><td className="td"><Badge tone={k.pos <= 5 ? "green" : k.pos <= 10 ? "blue" : "amber"}>{k.pos <= 5 ? "Top 5" : k.pos <= 10 ? "Page 1" : "Opportunity"}</Badge></td></tr>
              ))}
            </tbody>
          </table>
          <SimNote>Keyword positions are sample tracking values, not actual Google rankings.</SimNote>
        </Card>
      )}

      {tab === "pages" && (
        <Card>
          <h3 className="font-bold mb-1">Location Landing-Page Planner</h3>
          <p className="text-xs text-slate-500 mb-3">These are PROPOSED pages. They do not exist on the website yet and are not claimed as live.</p>
          <div className="overflow-x-auto"><table className="w-full text-sm min-w-[800px]">
            <thead><tr><th className="th">Proposed URL</th><th className="th">Target keyword</th><th className="th">Service area</th><th className="th">SEO status</th><th className="th">Content</th><th className="th">Publication</th><th className="th"></th></tr></thead>
            <tbody>
              {PROPOSED_PAGES.map((p) => (
                <tr key={p.url} className="hover:bg-slate-50">
                  <td className="td font-mono text-xs">{p.url}</td><td className="td">{p.keyword}</td><td className="td">{p.area}</td>
                  <td className="td"><Badge tone="blue">{p.status}</Badge></td>
                  <td className="td"><select className="input !w-auto !py-1 !text-xs" defaultValue={p.content}><option>Draft</option><option>In progress</option><option>Ready for review</option></select></td>
                  <td className="td"><Badge tone="gray">{planned[p.url] ? "Planned (demo)" : p.published}</Badge></td>
                  <td className="td"><div className="flex gap-1"><button className="btn btn-outline !py-1 !text-xs" onClick={() => setPage(p)}><FileText size={12} /> Preview</button><button className="btn btn-outline !py-1 !text-xs" onClick={() => setPlanned({ ...planned, [p.url]: "1" })}>Plan</button></div></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </Card>
      )}

      {tab === "audit" && (
        <Card>
          <h3 className="font-bold mb-1">SEO Audit (sample findings)</h3>
          <p className="text-xs text-slate-500 mb-3">Sample findings and recommended fixes. Not generated from a live crawl.</p>
          <div className="divide-y divide-slate-100">
            {AUDIT.map((a, i) => (
              <div key={i} className="py-3 flex gap-3 items-start">
                {a.sev === "High" ? <XCircle size={18} className="text-red-500 mt-0.5" /> : a.sev === "Medium" ? <AlertTriangle size={18} className="text-amber-500 mt-0.5" /> : <CheckCircle2 size={18} className="text-emerald-500 mt-0.5" />}
                <div className="flex-1"><div className="flex gap-2 items-center"><Badge tone={a.sev === "High" ? "red" : a.sev === "Medium" ? "amber" : "green"}>{a.sev}</Badge><span className="text-xs text-slate-500">{a.area}</span></div><p className="text-sm font-semibold mt-1">{a.finding}</p><p className="text-sm text-slate-600">Recommended fix: {a.fix}</p></div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Modal open={!!page} onClose={() => setPage(null)} title="Page preview (proposed)" wide>
        {page && (
          <div className="space-y-2 text-sm">
            <p><b>Page title:</b> {page.title}</p>
            <p><b>Meta description:</b> Clear Choice Home Cleaning Services offers {page.keyword.split(" ")[0].toLowerCase()} in {page.area}. Veteran-owned, locally owned, insured, eco-friendly. Call (470) 622-8884. (Sample draft)</p>
            <p><b>Target keyword:</b> {page.keyword}</p>
            <p><b>Service area:</b> {page.area}</p>
            <p><b>SEO status:</b> {page.status} · <b>Content:</b> {page.content} · <b>Publication:</b> {page.published}</p>
            <SimNote>Proposed page example only. Not published on the live website.</SimNote>
          </div>
        )}
      </Modal>
    </div>
  );
}
