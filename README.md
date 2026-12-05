# JP Asset Holdings Pty Ltd — Melbourne Commercial Property Investor Portal

An interactive, mobile-first 9-page investor presentation and financial modeling web application built with **HTML5**, **CSS3**, **Bootstrap 5.3.3**, **Bootstrap Icons**, **JavaScript**, and **AngularJS 1.8.3** for the **JP Asset Holdings Pty Ltd** Melbourne commercial property investment proposal (380 Brunswick Street, Fitzroy, VIC 3065).

## Key Features

- **Structured 9-Page SPA with Hash Routing (`#/overview` – `#/next-steps`):**
  1. **Deal Hook (`#/overview`):** Anchor metrics (`A$1.20M` / `₹8.50 Cr`, `70%` investor rights, `-8%` cyclical reset entry, `5%–6%` Year-1 yield), AI Conviction Score (`92/100`), architectural pencil sketch, and convexity curve.
  2. **Cost of Waiting (`#/benefits`):** 6-year opportunity cost comparison (Enter Now vs. Wait 12 Months vs. `4.5%` Bank Term Deposit), 3D card illustrations, and return benchmark bars.
  3. **Melbourne Alpha (`#/market`):** Infrastructure catalysts (`$15B+` Metro Tunnel & West Gate Tunnel), two-speed market thesis, and corridor sketch map.
  4. **Trust & AI Screening (`#/company`):** 5-signal SVG radar chart (`92/100`), Torrens title governance, and 5-step capital & cashflow waterfall.
  5. **6-Year Plan (`#/roadmap`):** Interactive 6-phase execution roadmap plus 3-Door Exit Optionality (Sale, Infinite-Return Refinance, or Perpetual Hold).
  6. **Year 6–7 Wealth Simulator (`#/projections`):** Live capital & growth sliders, AUD/INR switcher, 3-Scenario Comparison Matrix, 4 SVG charts with hover/tap Inspector HUD, and responsive mobile cards + desktop financial schedule.
  7. **Unexpected Loss & Recovery (`#/resilience`):** Interactive 4-mode Year-3 Shock Stress-Test (Normal, Vacancy, `-12%` Dip, Combined Worst-Case) with drawdown & recovery SVG chart and 4 defense layers.
  8. **Investor Q&A (`#/faq`):** Direct institutional answers on capital protection, bank debt covenants, exit liquidity, and escrow verification.
  9. **Reserve Tour (`#/next-steps`):** Non-binding Melbourne property tour & allocation brief generator with 1-click Copy Summary and PDF export.
- **Mobile-First Navigation:** Fixed thumb-friendly bottom app bar + Bootstrap 5 Offcanvas page drawer on `< 992px`, laptop sub-nav bar on `992px–1399px`, and full header pills on `>= 1400px`.

## Project Structure

```text
├── index.html       # Multi-page AngularJS + Bootstrap 5 presentation portal
├── css/
│   └── styles.css   # Custom obsidian/champagne-gold theme, 3D icon animations, responsive rules
├── js/
│   └── app.js       # AngularJS controller, 7-year financial engine, shock simulator, SVG builders
├── README.md        # Repository documentation
└── .gitignore       # OS/editor ignore rules
```

## Running Locally or Deploying

- **Local Preview:** Open `index.html` directly in any modern browser (Chrome, Edge, Safari) or serve via a static server (`npx serve .` or VS Code Live Server).
- **GitHub Pages:** Push the repository to GitHub and enable **Settings → Pages → Deploy from branch (`main` / root)**.
