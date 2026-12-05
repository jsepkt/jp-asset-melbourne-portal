# JP Asset Holdings Pty Ltd — Melbourne Commercial Property Investor Portal

Production institutional investor briefing portal, interactive multi-scenario financial engine, and cross-border governance platform prepared for **JP Asset Holdings Pty Ltd** (380 Brunswick Street, Fitzroy, Melbourne, VIC 3065, Australia).

- **Live Portal:** https://jsepkt.github.io/jp-asset-melbourne-portal/
- **Privacy Policy:** https://jsepkt.github.io/jp-asset-melbourne-portal/privacy-policy.html
- **Legal & IP Notice:** https://jsepkt.github.io/jp-asset-melbourne-portal/legal.html
- **Project Verified & Prepared By:** [Pillow Gold Developers LLC](https://pillowgold.com) (Denton, TX 76209, USA)

---

## 12-Page Private-Equity Architecture

1. **Welcome (`#/welcome`)** — Personalized entry gate, key deal pillars, and fast routing into financial modeling or Melbourne inspection booking.
2. **1. Executive Thesis (`#/overview`)** — Deal ribbon (`A$1.20M` / `₹8.50 Cr`, `70%` investor rights, `-8%` cyclical reset, `5%–6%` Day-1 yield), Fitzroy architectural sketch, convexity curve, and **5-Step Principal Priority Waterfall**.
3. **2. Melbourne Alpha (`#/market`)** — Infrastructure catalysts (`$15B+` Metro Tunnel & West Gate Tunnel), inner-ring vs. CBD vacancy spread, and transit corridor sketch.
4. **3. SPV & Terms (`#/structure`)** — Australian Pty Ltd SPV governance, Torrens title security, Executive Term Sheet, and interactive **Due Diligence Vault** (`localStorage` persisted).
5. **4. Benefits & Opportunity Cost (`#/benefits`)** — Cost-of-Waiting calculator (Enter Now vs. Wait 12 Months vs. `4.5%` Term Deposit), yield/scale/shield cards, and asset benchmarks.
6. **5. AI Screening (`#/company`)** — JP Asset Holdings Pty Ltd off-market origination pillars, `70/30` equity alignment, and **5-Signal AI Screening Radar** (`92/100`).
7. **6. 6–8 Yr Roadmap (`#/roadmap`)** — Interactive 6-phase execution blueprint paired with **3-Door Exit Optionality** (Sale, Infinite-Return Refinance, or Perpetual Hold).
8. **7. Wealth Simulator (`#/projections`)** — Live AUD/INR sliders, Year 6 vs. Year 7 comparison, 7-Year Trajectory chart with Inspector HUD, and Exit Breakdown donut.
9. **8. Scenarios & Ledger (`#/scenarios`)** — Portfolio Scale & Leverage De-Risking charts, Cash Distribution chart, Conservative/Base/Growth Scenario Matrix, full Year 1–7 auditable table, and **1-click CSV Ledger Export**.
10. **9. Shock Stress-Test (`#/resilience`)** — Interactive 4-regime Year-3 shock model (Normal, Vacancy, `-12%` Valuation Dip, Combined Worst Case) proving `< 65%` bank LVR covenant headroom and Year 6–7 recovery.
11. **10. Investor Q&A (`#/faq`)** — Direct institutional responses on principal waterfall protection, bank debt, exit timing, and trust escrow verification.
12. **11. Reserve Tour (`#/next-steps`)** — 30-day Melbourne property tour onboarding workflow and non-binding allocation summary generator.

---

## Modular Repository Structure

```text
├── index.html                        # Primary 12-page AngularJS + Bootstrap 5 portal
├── privacy-policy.html               # Standalone AU Privacy Act (APPs) + TX TDPSA page
├── legal.html                        # Standalone IP, Risk, Pillow Gold Waiver & Venue page
├── sitemap.xml / robots.txt          # SEO indexing directives
├── css/
│   └── styles.css                    # Obsidian/champagne-gold dark luxury design system
├── js/
│   ├── data/proposalData.js          # Immutable dataset, page schema & term sheet specs
│   ├── services/financialEngine.js   # Pure projection, shock recovery, SVG & CSV engine
│   └── app.js                        # AngularJS controller, hash router & persistence
├── assets/                           # Self-hosted background illustrations & Pillow Gold logos
├── vendor/                           # Self-hosted AngularJS 1.8.3, Bootstrap 5.3.3 & Icons
└── tests/
    └── run-tests.js                  # Automated financial, SVG, HTML, asset & CSS test suite
```

## Automated Verification & Deployment

Run the full regression suite locally using Node.js:

```bash
node tests/run-tests.js
```

Deployments run directly from the `main` branch via GitHub Pages.
