(function (root) {
  'use strict';

  var PROPOSAL_DATA = {
    FX_RATE_PROPOSAL: 85000000 / 1200000,

    SLIDES: [
      { id: 'welcome', label: 'Welcome', shortLabel: 'Welcome', icon: 'bi-house-heart' },
      { id: 'overview', label: '1. Thesis', shortLabel: 'Thesis', icon: 'bi-gem' },
      { id: 'market', label: '2. Melbourne', shortLabel: 'Market', icon: 'bi-geo-alt' },
      { id: 'structure', label: '3. SPV & Terms', shortLabel: 'SPV Terms', icon: 'bi-bank' },
      { id: 'benefits', label: '4. Benefits', shortLabel: 'Benefits', icon: 'bi-hourglass-split' },
      { id: 'company', label: '5. Screening', shortLabel: 'Screening', icon: 'bi-cpu' },
      { id: 'roadmap', label: '6. Roadmap', shortLabel: 'Roadmap', icon: 'bi-map' },
      { id: 'projections', label: '7. Simulator', shortLabel: 'Simulator', icon: 'bi-sliders' },
      { id: 'scenarios', label: '8. Ledger', shortLabel: 'Ledger', icon: 'bi-table' },
      { id: 'resilience', label: '9. Stress Test', shortLabel: 'Shock Test', icon: 'bi-umbrella' },
      { id: 'faq', label: '10. Investor Q&A', shortLabel: 'Q&A', icon: 'bi-chat-square-quote' },
      { id: 'next-steps', label: '11. Reserve Tour', shortLabel: 'Tour', icon: 'bi-calendar2-check' }
    ],

    SPV_GOVERNANCE_PILLARS: [
      {
        tag: 'Ring-Fenced SPV',
        metric: '70% Rights',
        title: 'Australian Pty Ltd Special Purpose Vehicle',
        detail: 'All properties sit inside a dedicated Australian-registered Pty Ltd entity governed by ASIC rules and a binding 70/30 Shareholders Agreement—never commingled with external ventures.'
      },
      {
        tag: 'Direct Legal Security',
        metric: 'Torrens Title',
        title: 'Registered Commercial Land Ownership',
        detail: 'Each property is held under state-guaranteed Victorian Torrens land title, backed by fixed commercial leases with outgoings recovery and bank first-mortgage limits.'
      },
      {
        tag: 'Debt Discipline',
        metric: 'LVR <= 55%',
        title: 'Tier-1 Bank Covenants & Liquidity Shield',
        detail: 'Conservative leverage (~48% Base Year-2 LVR) paired with >= 2.0x Interest Coverage Ratio (ICR) and a 6-month sinking reserve buffer protects distributions.'
      },
      {
        tag: 'Cross-Border Settlement',
        metric: 'Trust Escrow',
        title: 'Independent API Valuation & FIRB Readiness',
        detail: 'Capital settles solely through a licensed Australian solicitor trust escrow after independent API/RICS property appraisal, WALE audit, and FIRB compliance sign-off.'
      }
    ],

    DEAL_TERMS_SPEC: [
      { term: 'Sponsor & Asset Manager', value: 'JP Asset Holdings Pty Ltd (380 Brunswick St, Fitzroy, VIC 3065)' },
      { term: 'Target Anchor Equity', value: 'A$1,200,000 AUD (Approx. ₹8.50 Crore INR @ Proposal Parity)' },
      { term: 'Investor Ownership Stake', value: '70% Shareholder Rights in Acquired Commercial Properties' },
      { term: 'Return-of-Capital Waterfall', value: '100% Initial Investor Principal Repaid First Before Split' },
      { term: 'Day-1 Cash Yield Target', value: '5.0% – 6.0% p.a. Paid From Year 1 (3%–4% Annual Escalations)' },
      { term: 'Portfolio Expansion Strategy', value: 'Prudent Australian Bank Financing (~38%–54% LVR; Hard Cap <= 55%)' },
      { term: 'Target Horizon & Optionality', value: '6–8 Years (Exit Door A: Sale, Door B: Refinance, Door C: Perpetual Hold)' },
      { term: 'Escrow & Pre-Settlement Audit', value: 'Independent RICS/API Valuations • In-Person Melbourne Property Tour' }
    ],

    DILIGENCE_CHECKLIST: [
      {
        id: 'asic',
        phase: 'Pre-Commitment',
        title: 'Review JP Asset Holdings Pty Ltd ASIC Corporate Extract & Director History',
        detail: 'Verify Australian company registration, ACN, registered Fitzroy HQ address, and SPV corporate constitution.'
      },
      {
        id: 'tour',
        phase: 'On-Site Audit',
        title: 'Inspect Target Melbourne Properties in Person (Fitzroy / Transit Corridors)',
        detail: 'Physical walkthrough of 2–3 off-market buildings to confirm tenant footfall, condition, and 800m rail access.'
      },
      {
        id: 'valuation',
        phase: 'Independent Appraisal',
        title: 'Verify Independent API / RICS Valuation Reports & -8% Replacement-Cost Discount',
        detail: 'Cross-check third-party sworn valuations against asking contract price prior to binding acquisition.'
      },
      {
        id: 'leases',
        phase: 'Income Verification',
        title: 'Audit Commercial Leases, WALE, Outgoings Recovery & 3%–4% Escalation Clauses',
        detail: 'Confirm tenant covenant creditworthiness and legally enforceable rental review dates.'
      },
      {
        id: 'legal',
        phase: 'Legal & Tax',
        title: 'Execute 70/30 Shareholders Agreement, Waterfall Priority & FIRB / Tax Clearance',
        detail: 'Have independent Australian legal & cross-border tax counsel confirm FIRB applicability and withholding structure.'
      },
      {
        id: 'escrow',
        phase: 'Settlement',
        title: 'Confirm Australian Solicitor Trust Escrow Account & 6-Month Reserve Funding',
        detail: 'Funds remit strictly to regulated Australian solicitor trust escrow upon contract satisfaction.'
      }
    ],

    WATERFALL_STEPS: [
      { step: '01', title: 'Anchor Capital', metric: '70% Rights', detail: 'Investor deploys capital into solicitor trust escrow for SPV acquisition.' },
      { step: '02', title: 'Bank Leverage', metric: '~48% LVR', detail: 'Australian commercial bank facility scales gross portfolio in Year 2.' },
      { step: '03', title: 'Tenant Cashflow', metric: '5%–6%+ Yield', detail: 'Commercial rent pays bank debt, 5% reserve buffer, and quarterly investor yield.' },
      { step: '04', title: 'Principal First', metric: '100% Priority', detail: 'At Year 6–7 exit, 100% of initial principal returns to investor first.' },
      { step: '05', title: 'Upside Split', metric: '70% / 30%', detail: 'Net capital appreciation & amortized equity split 70% Investor / 30% Sponsor.' }
    ],

    SHOCK_MODES: {
      none: {
        name: 'Normal Path (No Shock)',
        badge: 'Baseline Trajectory',
        valDropYr3: 0,
        yieldCutYr3: 0,
        recoveryBoostYr4: 0,
        lossHeadline: 'A$0 Shock',
        recoveryNote: 'Uninterrupted growth and rent compounding across Years 1–7.'
      },
      vacancy: {
        name: 'Tenant Vacancy / Capex Shock',
        badge: '-40% Year-3 Rent + A$45k Capex',
        valDropYr3: 0.03,
        yieldCutYr3: 0.40,
        recoveryBoostYr4: 0.02,
        lossHeadline: 'Temporary Cashflow Dip in Year 3',
        recoveryNote: '6-month sinking reserve covers debt service; re-leasing restores full yield by Year 4.'
      },
      downturn: {
        name: 'Unexpected -12% Property Dip',
        badge: '-12% Valuation Shock in Year 3',
        valDropYr3: 0.12,
        yieldCutYr3: 0.10,
        recoveryBoostYr4: 0.035,
        lossHeadline: '-12% Asset Valuation Drawdown',
        recoveryNote: 'Conservative LVR (<55% even at trough) avoids bank margin calls; market rebound + debt paydown recover full trajectory by Year 6–7.'
      },
      combined: {
        name: 'Combined Stress Test (Worst Case)',
        badge: '-10% Value Dip + 35% Rent Disruption',
        valDropYr3: 0.10,
        yieldCutYr3: 0.35,
        recoveryBoostYr4: 0.03,
        lossHeadline: 'Dual Asset & Tenant Shock in Year 3',
        recoveryNote: 'Reserve buffer absorbs vacancy while low LVR prevents forced sale; Year 6–7 flexible exit delivers full recovery + profit.'
      }
    },

    RECOVERY_LAYERS: [
      {
        step: '01',
        title: 'Ring-Fenced Liquidity & Sinking Reserve',
        metric: '6 Months Debt Cover',
        detail: '5% of gross rental income is retained inside an interest-bearing contingency reserve from Day 1, paying debt interest and urgent capex during any unexpected tenant exit without asking the investor for extra cash.'
      },
      {
        step: '02',
        title: 'Conservative LVR Covenant Cushion',
        metric: 'Max ~52%–55% Shock LVR',
        detail: 'Because portfolio leverage is capped near 48% in Base Case, even an unexpected 10%–12% valuation drop in Year 3 keeps LVR safely below the ~65% Australian bank breach zone—zero forced liquidation.'
      },
      {
        step: '03',
        title: 'Multi-Asset & Multi-Tenant Diversification',
        metric: 'No Single-Point Failure',
        detail: 'Phase 2 bank-financed expansion spreads income across 2–3 commercial properties and multiple tenant covenants, ensuring one vacant unit never halts portfolio-wide distributions.'
      },
      {
        step: '04',
        title: '6–8 Year Flexible Harvest Window',
        metric: 'Zero Forced Timing',
        detail: 'Unlike short 3-year closed-end funds forced to sell at the bottom, JP Asset Holdings holds a 6–8 year mandate—letting post-shock rent resets and Year 5–7 appreciation fully heal capital.'
      }
    ],

    SCENARIOS: {
      conservative: {
        name: 'Conservative',
        badge: 'Cautious Recovery • Low Leverage',
        appreciationPct: 3.5,
        year1YieldPct: 5.0,
        yieldStepPct: 0.12,
        targetLvrYear2: 0.38,
        amortRate: 0.035,
        entryDiscountGainPct: 4.0,
        description: 'Modest 3.5% p.a. asset appreciation, conservative 38% LVR bank debt expansion, and 5.0% starting cash yield.'
      },
      base: {
        name: 'Base Case (Target)',
        badge: 'Proposal Plan • Balanced Leverage',
        appreciationPct: 5.0,
        year1YieldPct: 5.5,
        yieldStepPct: 0.35,
        targetLvrYear2: 0.48,
        amortRate: 0.045,
        entryDiscountGainPct: 8.0,
        description: 'Core 5.5% Year-1 cash yield scaling toward 7.2%+, 48% LVR portfolio expansion in Year 2, and 5.0% p.a. recovery growth.'
      },
      growth: {
        name: 'Growth Case',
        badge: 'Full Infrastructure Uplift',
        appreciationPct: 6.5,
        year1YieldPct: 6.0,
        yieldStepPct: 0.45,
        targetLvrYear2: 0.54,
        amortRate: 0.05,
        entryDiscountGainPct: 8.0,
        description: '6.0% starting yield, 54% LVR Phase-2 acquisition scale, and 6.5% p.a. capital appreciation from transit-corridor re-rating.'
      }
    },

    ROADMAP_PHASES: [
      {
        year: 'Year 1 (2027)',
        title: 'Market-Dip Acquisition & Yield Launch',
        shortDesc: 'Deploy $1.2M equity at ~8% cyclical discount; lock in immediate 5–6% cash yield.',
        kpiLabel: '5.5% Cash Yield',
        objective: 'Establish Australian SPV governance, finalize off-market due diligence during Melbourne property tour, and acquire Core Asset #1 in a high-demand city-fringe or transit-linked corridor.',
        milestones: [
          'Investor Melbourne site tour & independent RICS/API asset valuation',
          'Execute 70% Shareholder Agreement & Australian Pty Ltd SPV title registration',
          'Acquire Asset #1 below replacement cost capturing the ~8% cyclical downturn discount',
          'Commence quarterly rental income distributions (5%–6% p.a. annualized run-rate)'
        ],
        riskGate: 'Zero unleased acquisition: only properties with verified WALE (Weighted Average Lease Expiry) and strong tenant covenants.'
      },
      {
        year: 'Year 2 (2028)',
        title: 'Bank-Financed Portfolio Expansion',
        shortDesc: 'Leverage initial asset equity via Australian commercial bank debt to add Asset #2.',
        kpiLabel: '48% Portfolio LVR',
        objective: 'Execute the proposal growth strategy by pairing initial unencumbered equity with prudent commercial bank financing (~45–50% LVR) to scale gross asset exposure and diversify tenant income.',
        milestones: [
          'Secure competitive Australian commercial bank facility backed by Asset #1 cashflows',
          'Acquire complementary Asset #2 (industrial/logistics or fringe commercial retail)',
          'Diversify across multiple commercial tenants to eliminate single-tenant vacancy risk',
          'Apply fixed 3–4% annual commercial lease escalations on Asset #1'
        ],
        riskGate: 'Interest Coverage Ratio (ICR) maintained >= 2.0x; LVR strictly capped under 55%.'
      },
      {
        year: 'Year 3 (2029)',
        title: 'Yield Optimization & Debt Amortization',
        shortDesc: 'Rent escalations lift net cash yield while surplus NOI begins paying down bank debt.',
        kpiLabel: '6.0%+ Cash Yield',
        objective: 'Stabilize the expanded two-to-three-asset portfolio, capture market rent reversions, and systematically reduce bank debt principal using surplus rental cashflow.',
        milestones: [
          'Execute mid-cycle rent reviews & outgoings recovery across commercial leases',
          'Commence systematic debt principal reduction (~4.5% p.a. of debt balance)',
          'Implement targeted capex/ESG upgrades to attract higher-credit tenants',
          'Investor cumulative cash payouts cross ~17%+ of initial principal'
        ],
        riskGate: 'Annual independent audit & tenant credit review; maintenance reserve funded at 5% of gross rent.'
      },
      {
        year: 'Year 4 (2030)',
        title: 'Infrastructure Uplift & Re-Rating',
        shortDesc: 'Metro Tunnel, Arden & precinct growth drive cap-rate compression and valuation uplift.',
        kpiLabel: 'Precinct Uplift',
        objective: 'Benefit from Melbourne mega-infrastructure maturity (Metro Tunnel connectivity, Arden/Parkville spillover, West Gate freight efficiency, and major convention inflows).',
        milestones: [
          'Mid-term independent portfolio revaluation capturing market recovery + transit premium',
          'Refinance debt at lower LVR margin spreads as equity cushion expands',
          'Renew key anchor leases early to extend portfolio WALE ahead of exit window',
          'Evaluate opportunistic bolt-on yield improvement or surplus cash distribution step-up'
        ],
        riskGate: 'No speculative development exposure; focus remains income-backed commercial assets.'
      },
      {
        year: 'Year 5 (2031)',
        title: 'Value Realization & Lease Extension',
        shortDesc: 'Maximize Net Operating Income (NOI) & WALE to position portfolio for institutional buyers.',
        kpiLabel: 'Pre-Exit Prep',
        objective: 'Prepare the stabilized commercial portfolio for peak buyer appetite by locking in long-term lease renewals, optimizing operating expenses, and driving LVR down toward ~35%.',
        milestones: [
          'Lock in 5+5 year lease extensions with top-tier commercial tenants',
          'Portfolio LVR reduced substantially via appreciation + principal paydown',
          'Conduct tax, repatriation & capital-gains optimization review for Year 6–7 exit',
          'Cumulative cash income reaches ~30%+ of initial capital'
        ],
        riskGate: 'Engage commercial institutional sales advisors 12 months ahead of optional exit window.'
      },
      {
        year: 'Year 6–7 (2032–33)',
        title: 'Harvest Window: Exit, Refinance or Hold',
        shortDesc: 'Realize capital gains (1.9x–2.2x+ total wealth) or hold debt-light cash-flowing assets.',
        kpiLabel: 'Exit / Liquidity',
        objective: 'Deliver full investment optionality at the 6-to-7 year horizon: (A) Outright portfolio sale to institutional/private buyer, (B) Equity recapitalization returning 100% principal while keeping yield, or (C) Long-term hold.',
        milestones: [
          'Option A: Full Portfolio Sale — distribute 100% principal + 70% share of net equity uplift',
          'Option B: Tax-efficient refinance — extract initial $1.2M capital and retain perpetual cashflow',
          'Option C: Extend to Year 7–8 if Melbourne cap-rate compression cycle continues accelerating',
          'Final investor reconciliation, audit sign-off, and cross-border remittance'
        ],
        riskGate: 'Dual-window exit flexibility (Year 6 or Year 7) avoids forced selling into temporary rate volatility.'
      }
    ],

    MARKET_PILLARS: [
      {
        tag: 'Entry Valuation',
        title: '~8% Cyclical Downturn Entry',
        metric: '30-Yr Discount',
        detail: 'Entering after an 8% market repricing allows acquisition below peak replacement cost, building a natural margin of safety on Day 1.'
      },
      {
        tag: 'Income Durability',
        title: '5%–6%+ Commercial Rental Yields',
        metric: 'Day-1 Cashflow',
        detail: 'Unlike residential property (~3.5% gross / ~2.5% net), Melbourne commercial leases typically pass outgoings to tenants and include fixed 3–4% annual rent bumps.'
      },
      {
        tag: 'Mega-Infrastructure',
        title: '$15B+ Metro Tunnel & West Gate Link',
        metric: 'Transit Uplift',
        detail: 'New heavy-rail stations (Arden, Parkville, State Library, Town Hall, Anzac) and the West Gate Tunnel directly boost city-fringe and logistics accessibility.'
      },
      {
        tag: 'Macro & Events Hub',
        title: 'Population Growth & Global Conventions',
        metric: 'Demand Engine',
        detail: 'Melbourne remains Australia’s fastest-growing metro hub with active government backing for international conventions, sporting events, and foreign direct investment.'
      }
    ],

    COMPANY_PILLARS: [
      {
        badge: 'PTY',
        title: 'Registered Australian Entity',
        detail: 'JP Asset Holdings Pty Ltd (380 Brunswick Street, Fitzroy, VIC 3065) operates within Australia’s transparent ASIC corporate & Torrens land-title legal framework.'
      },
      {
        badge: '70/30',
        title: 'True Equity Alignment',
        detail: 'With the investor holding 70% rights and JP Asset Holdings holding 30%, sponsor upside is directly tied to capital preservation, debt paydown, and asset appreciation.'
      },
      {
        badge: 'VIP',
        title: 'Off-Market Melbourne Network',
        detail: 'Established broker, developer, and vendor relationships surface commercial opportunities prior to public listing—critical when buying discounted recovery assets.'
      },
      {
        badge: 'TOUR',
        title: 'Firsthand Verification Before Capital',
        detail: 'JP Asset Holdings invites the investor to Melbourne for an on-the-ground property tour to physically inspect target sites, meet managers, and verify leases before committing.'
      }
    ],

    AI_SIGNALS: [
      { axis: 'Transit (<800m)', score: 94 },
      { axis: 'Entry Discount', score: 92 },
      { axis: 'Debt Cushion', score: 93 },
      { axis: 'Yield Spread', score: 91 },
      { axis: 'Tenant WALE', score: 89 }
    ],

    INVESTOR_FAQS: [
      {
        tag: 'Capital Protection',
        q: 'How is my $1.2M AUD protected on Day 1 if I hold 70% rights?',
        a: 'Under our recommended institutional Return-of-Capital Waterfall, 100% of your $1.20M principal is prioritized before any sponsor promote or equity split. On top of that, entering at an ~8% cyclical market discount builds immediate replacement-cost margin of safety.'
      },
      {
        tag: 'Exit Liquidity',
        q: 'Am I locked in for 8 years, or how do I exit at Year 6 or Year 7?',
        a: 'You hold three clear exit doors at Year 6–7: (A) Full portfolio sale to institutional/private buyers, (B) Equity-extraction refinance returning up to 100% of your initial capital while keeping ongoing rent, or (C) Holding debt-light commercial assets for high perpetual cashflow.'
      },
      {
        tag: 'Bank Debt Risk',
        q: 'What happens if interest rates rise or a tenant leaves unexpectedly?',
        a: 'Portfolio LVR is capped conservatively (~48% Base) and backed by a 6-month ring-fenced liquidity reserve. Even under a combined -10% valuation drop and 35% Year-3 rent disruption, peak LVR stays safely below the 65% bank breach line—with zero forced selling.'
      },
      {
        tag: 'Cross-Border & Verification',
        q: 'How can I verify everything before transferring capital?',
        a: 'JP Asset Holdings invites you directly to 380 Brunswick Street, Fitzroy, Melbourne to inspect target buildings in person, verify tenant leases, review independent API valuations, and settle exclusively through an Australian solicitor trust escrow account.'
      }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PROPOSAL_DATA;
  }
  if (root) {
    root.JPProposalData = PROPOSAL_DATA;
  }
  if (typeof angular !== 'undefined') {
    var mod;
    try {
      mod = angular.module('jpInvestorApp');
    } catch (e) {
      mod = angular.module('jpInvestorApp', []);
    }
    mod.constant('PROPOSAL_DATA', PROPOSAL_DATA);
  }
})(typeof window !== 'undefined' ? window : globalThis);
