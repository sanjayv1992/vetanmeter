# VetanMeter (वेतनमीटर)

Free, mobile-first, bilingual (**English + हिन्दी**) **7th CPC & 8th Pay Commission Salary Calculator** for Indian government employees.

## Features
- **7th CPC Current Salary Calculator:** Official **63% DA** (w.e.f. 1 July 2026), HRA (30/20/10% + floors / quarters), TA (19 Higher TPTA cities + PwD Double TA + Level 14+ fixed option), NPS (14% employer) / UPS (18.5% employer) / OPS-GPF, CGHS, CGEGIS, and Income Tax (**TY 2026-27**, Income-tax Act, 2025).
- **8th Pay Commission Fitment Projector:** Interactive slider (`1.50×–4.00×`), scenario presets (`1.83`–`3.83`), **DA Reset (0%) vs Separate DA** toggle, HRA reset toggle (`24/16/8` vs `30/20/10`), and real post-tax hike breakdown.
- **Companion Tools:** DA Calculator + 2016–2026 History, Arrears Estimator, UPS/OPS Pension Calculator, Interactive Levels 1–18 (+13A) Pay Matrix, and New vs Old Tax Regime Comparator.
- **Growth & Monetization Ready:** WhatsApp share summary, A4 Print/PDF slip, zero-CLS `AdSlot` + `ads.txt`, contextual `AffiliateCard`, 8 original bilingual-summary guides, and all policy pages.

## Quick Commands
```bash
npm install
npm test        # Run Vitest unit tests (12 assertions)
npm run dev     # Start local dev server
npm run check   # Astro & TypeScript diagnostics
npm run build   # Static production build into ./dist
```

## Updating Rates in One File
Edit [`src/data/rates.ts`](src/data/rates.ts) whenever DA, tax slabs, or the official 8th CPC fitment factor changes.

See [`docs/MONETIZATION_AND_HOSTING_PLAYBOOK.md`](docs/MONETIZATION_AND_HOSTING_PLAYBOOK.md) for free GitHub Pages / Cloudflare Pages deployment and Google AdSense + affiliate setup.
