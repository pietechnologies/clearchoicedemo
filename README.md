# Clear Choice Home Cleaning Services — Business Operations & Growth Demo

An interactive, client-ready demonstration of an AI-assisted operations platform built for
**Clear Choice Home Cleaning Services LLC** (Alpharetta, GA), developed by **The Pie Technologies (TPT)**.

> **DEMO MODE.** Interactive demonstration using sample business data. External advertising, booking and customer-management connections are simulated unless explicitly marked as live.

The app walks through the full customer lifecycle:

**INQUIRY → CALL → LEAD → ESTIMATE → APPROVAL → BOOKING → CLEANING JOB → PAYMENT → FOLLOW-UP → REVIEW → REPORTING**

---

## Which features are live and which are simulated

| Feature | Status | Notes |
|---|---|---|
| AI voice receptionist (Vapi Web SDK) | **LIVE only when configured** | Requires a browser-safe Vapi public key and Web Assistant ID. Without them, only a **simulated** conversation runs, clearly labelled. |
| Simulated AI receptionist conversation | **SIMULATED** | Rule-based demo brain. Never presented as a real AI call. |
| Human receptionist workflow | **SIMULATION** | Labelled "NOT A LIVE STAFFED PHONE SERVICE". |
| Maidily booking/customer/invoice system | **SIMULATED** | Mock service in `src/services.ts`. No real Maidily account is touched. |
| Google Local Services Ads | **SAMPLE DATA / SIMULATED** | No live campaign is connected, launched or changed. Budget increases require written client approval. |
| Google Business Profile | **DEMO DATA / SIMULATED** | Nothing is published or changed on Google. |
| SEO, keywords, audits, location pages | **SAMPLE METRICS** | No Google Search Console or live ranking data. Proposed pages are not live. |
| Follow-up messages & review requests | **SAMPLE DRAFTS** | Nothing is sent to customers. |
| Reports (CSV, print-to-PDF) | **SAMPLE DATA** | Generated from the local demo dataset. |
| Data persistence | **LIVE (browser only)** | LocalStorage key `clearchoice-demo-v1`. No production database. |
| Phone number, address, hours, services, service areas | **Real business configuration** | Taken from the client brief. Customer records are fictional. |

No feature in this repository connects to a real customer, sends real messages, creates real bookings, or modifies real Google/Maidily accounts.

---

## Quick start

Requirements: Node.js 18.18+ (tested with Node 22) and npm.

```bash
git clone https://github.com/pietechnologies/clearchoicedemo.git
cd clearchoicedemo
npm install
cp .env.example .env.local      # optional — see Vapi section
npm run dev                     # http://localhost:5173 (bound to 0.0.0.0)
```

Production build and preview:

```bash
npm run build
npm run preview                 # serves dist/ on port 4173
```

## Environment variables

See `.env.example`. Only **browser-safe, public** values belong in `.env*` files.

| Variable | Required | Purpose |
|---|---|---|
| `VITE_VAPI_PUBLIC_KEY` | Optional | Vapi **public** web key. Never use a private/secret key. |
| `VITE_VAPI_ASSISTANT_ID` | Optional | Vapi **Web Assistant** ID. |

You can also enter these in **Settings & Integrations** or the Receptionist's **Vapi Setup** dialog. They are saved to LocalStorage, which is acceptable only because they are public values.

---

## Vapi integration

1. Create a Web Assistant in the Vapi dashboard.
2. Use the system prompt in `src/data.ts` (`AI_SYSTEM_PROMPT`, also shown in Settings) as the assistant instructions. It requires the AI to identify itself, never invent prices/availability/reviews/discounts/guarantees, and send commercial and custom projects to custom estimate approval.
3. Copy the **public** key and the **assistant ID** into `.env.local` or the in-app settings.
4. In **Receptionist → Mode A**, press **Start Live Vapi Call**. The browser requests microphone permission only at that point.
5. The Vapi SDK (`@vapi-ai/web`) is loaded dynamically only when a live call is attempted.

If credentials are missing, the Receptionist shows a setup message and offers **Start Simulated Call** instead.

Recording: the demo does not record audio. If you enable recording through a voice provider, display consent notices and keep recordings private.

## Demo data

- Fictional customers, phone numbers (555 exchange), e-mails (`example.com`), addresses, call transcripts, reviews and campaign numbers.
- `src/data.ts → buildSeed()` generates the dataset: about 120 leads, 120 call records (answered, missed, AI, human, transferred), 65 estimates, 30 bookings, 24 completed jobs, 24 draft invoices, follow-ups, LSA leads, reviews and posts.
- Real business facts (name, phone, email, address, hours, services, 20 service areas) come from the client brief.
- **No prices are set in this demo.** Estimates have an “Agreed price” field that Clear Choice fills in after review. Invoices have amounts left as “To be confirmed” until agreed. Ad budget ($1,500/mo sample) and the $799/mo TPT fee are the only dollar figures shown.
- Management: **Settings → Demo Data Management** offers Load Sample Data, Reset Demo Data (confirmed), Export JSON, Import JSON, and Clear Demo Data (confirmed).

## Security notes

- No private API keys, provider secrets, or client credentials are in the repository or in LocalStorage.
- `.gitignore` excludes `node_modules`, `dist`, and `.env*` files (except `.env.example`).
- Only `VITE_VAPI_PUBLIC_KEY` and `VITE_VAPI_ASSISTANT_ID` are read by the browser.
- Any integration that needs private credentials (Maidily API, Google APIs, telephony secrets) **requires secure backend configuration** and is not implemented in this front-end-only demo.
- The Settings page rejects values that look like secret keys (`sk_…`).

## Deployment (Vercel or Netlify)

Static Vite app, no server required.

**Vercel:** Import the GitHub repo → Framework: *Vite* → Build command `npm run build` → Output `dist`. Add `VITE_VAPI_PUBLIC_KEY` and `VITE_VAPI_ASSISTANT_ID` under Environment Variables if you want live calls.

**Netlify:** Build command `npm run build`, publish directory `dist`. Add the same variables. For single-page routing, the app uses hash routes (`#overview`, `#receptionist`, …), so no rewrite rule is needed.

## Project structure

```
src/
  App.tsx                 App shell, sidebar, hash routing, presenter bar
  main.tsx                Entry point (StoreProvider wraps App)
  index.css               Tailwind v4 theme + shared UI classes
  data.ts                 Business constants, services, areas, scenarios, seed data, pricing
  store.tsx               LocalStorage-backed store (key clearchoice-demo-v1) + toasts
  services.ts             Simulated Maidily / LSA / GBP services, Vapi loader, CSV helper
  components.tsx          Shared UI (Card, Badge, Modal, Field, Toasts, DemoBanner, …)
  pages/                  One file per module (Overview … Agreement, Presentation, Welcome)
docs/
  ARCHITECTURE.md         Architecture and integration design
screenshots/              Place demo screenshots here (see screenshots/README.md)
```

## Screenshots

See `screenshots/README.md` for the list of screens to capture for the client deck. Screenshots must use only sample data.

## Further documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Demo data reference](docs/DEMO_DATA.md)

---

© The Pie Technologies (TPT). Demonstration software. Clear Choice Home Cleaning Services LLC is the business presented; all customer and campaign data are fictional.
