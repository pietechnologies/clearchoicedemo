# Demo data reference

All customers, calls, transcripts, reviews, prices and metrics are **fictional sample data** for Clear Choice Home Cleaning Services. They are not actual client results.

| Dataset | Demo count (seed) | Source |
|---|---|---|
| Leads / inquiries | ~120 | `buildSeed()` in `src/data.ts` |
| Call records | ~120 (answered, missed, AI, human, transferred, follow-up) | `buildSeed()` |
| Estimates | 65 (routine and custom) | `buildSeed()` |
| Approved / converted estimates | ~38 | `buildSeed()` |
| Bookings | 30 | `buildSeed()` |
| Completed jobs | 24 | `buildSeed()` |
| LSA leads | ~18 | `buildSeed()` |
| Follow-ups | 24 | `buildSeed()` |

No service prices are defined. Estimates and invoices carry no amount until the owner enters the agreed price. Revenue shows only recorded payments.

Reset with **Settings → Reset Demo Data**. Export a snapshot with **Export Demo Data**. Exports contain no secrets.
