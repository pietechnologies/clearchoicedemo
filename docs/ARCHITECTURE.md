# Architecture

## Overview

Front-end-only React + TypeScript + Vite application. No database and no backend are required for the demonstration.

```
Browser
 ├─ React UI (pages/*)  ──►  useStore()  ──►  LocalStorage (clearchoice-demo-v1)
 │                              │
 │                              └─ buildSeed() (data.ts) generates sample data
 ├─ services.ts
 │    ├─ MaidilyService   (SIMULATED mock)
 │    ├─ LsaService       (SIMULATED sample)
 │    ├─ GbpService       (SIMULATED sample)
 │    └─ VapiService      (dynamic import of @vapi-ai/web, only on live call)
 └─ Recharts / Lucide / Tailwind CSS v4
```

## State

- `DemoState` (in `src/data.ts`) holds leads, calls, estimates, bookings, follow-ups, LSA leads, sync logs, posts, review drafts, areas, budget and settings.
- `StoreProvider` (`src/store.tsx`) loads state from LocalStorage on start and writes on every change.
- Every page reads from the store, so creating or editing a record updates the Overview, Reports and other screens.
- Only public settings (Vapi public key, assistant ID) are stored in `settings`.

## Service layer

Each external integration sits behind one object in `src/services.ts`. Pages call the service, then update the store. To connect a real provider later:

1. Build a secure backend route (for example `/api/maidily/sync`) that holds the private credentials.
2. Replace the mock body of the matching service method with a `fetch` to that route.
3. Keep the same `ServiceResult` return shape so the UI does not change.

## Receptionist

- **Mode A (AI).** A simulated conversation engine extracts name, phone, city, service, bedrooms and bathrooms. Routine services get no price; the team confirms it after review. Commercial and post-construction services create a "Pending Review" custom estimate and never a price. A booking is recorded only when the booking step runs. Live mode uses the Vapi Web SDK with transcript events.
- **Mode B (Human).** A step-by-step staff workflow that writes a lead, estimate and booking when completed.

## Estimate and approval

- Routine: created without a price. The owner enters the agreed price (`offeredPrice`) during review, then sends the offer.
- Invoices (`invoices` in `DemoState`): line amounts are nullable. Payments are recorded against the invoice; Revenue Collected sums recorded payments only.
- Custom: `Pending Review` queue. The owner can edit the price, add notes, approve (which "sends" the quote in simulation) or reject.

## Reports

Reports are computed from the store with a date-range filter. Acquisition cost is shown two ways: advertising only, and fully loaded (adds the $799/month TPT management fee, kept separate from ad spend and other third-party costs).

## Presentation mode

`PRESENTATION_STEPS` in `src/pages/Presentation.tsx` maps each of the 15 steps to a page. The app shell shows a bottom presenter bar with Previous, Next and Exit, so the user can leave and explore freely.

## Routing

Hash routes (`#overview`, `#receptionist`, …) keep the app deployable to any static host without rewrite rules.

## Future work

- Secure backend for Maidily API/MCP, Google Business Profile API, LSA reporting, Search Console.
- Telephony recording with consent, stored privately.
- Authentication and multi-user roles.
