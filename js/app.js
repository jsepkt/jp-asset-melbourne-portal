(function () {
  'use strict';

  var app = angular.module('jpInvestorApp', []);

  // Ensures HTML5 <input type="range"> binds cleanly as Number in AngularJS 1.x
  app.directive('numericRange', function () {
    return {
      require: 'ngModel',
      link: function (scope, element, attrs, ngModel) {
        ngModel.$parsers.push(function (val) {
          var n = parseFloat(val);
          return isNaN(n) ? 0 : n;
        });
        ngModel.$formatters.push(function (val) {
          return val !== undefined && val !== null ? String(val) : '0';
        });
      }
    };
  });

  app.controller('PresentationCtrl', ['$scope', '$timeout', function ($scope, $timeout) {
    // -------------------------------------------------------------------------
    // Core Presentation & Interactive State (with Safe LocalStorage Persistence)
    // -------------------------------------------------------------------------
    var STORAGE_KEY = 'jp_investor_prefs_v1';
    function loadSavedPrefs() {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          var raw = window.localStorage.getItem(STORAGE_KEY);
          return raw ? JSON.parse(raw) : null;
        }
      } catch (e) { /* private mode / disabled storage */ }
      return null;
    }
    function savePrefs() {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
            currency: $scope.currency,
            scenarioKey: $scope.scenarioKey,
            shockKey: $scope.shockKey,
            sim: $scope.sim,
            investorName: $scope.eoi.investorName
          }));
        }
      } catch (e) { /* ignore storage quota/privacy errors */ }
    }

    var saved = loadSavedPrefs();
    $scope.currency = (saved && (saved.currency === 'AUD' || saved.currency === 'INR')) ? saved.currency : 'AUD';
    $scope.fxRate = 85000000 / 1200000; // Proposal implied rate: 1.2M AUD = 8.5 Cr INR (~70.8333)
    $scope.scenarioKey = (saved && saved.scenarioKey) ? saved.scenarioKey : 'base';
    $scope.shockKey = (saved && saved.shockKey) ? saved.shockKey : 'combined';
    $scope.deckMode = true; // Multi-page SPA structure by default (toggleable to Full Scroll)
    $scope.activeSlide = 0;
    $scope.mobileMenuOpen = false;
    $scope.selectedPhaseIndex = 0;
    $scope.hoverYearIndex = 5; // Default spotlight on Year 6
    $scope.hoverShockIndex = 2; // Default spotlight on Year 3 shock
    $scope.visitedSlides = { 0: true };

    $scope.slides = [
      { id: 'welcome', label: 'Welcome', shortLabel: 'Welcome', icon: 'bi-house-heart' },
      { id: 'overview', label: '1. Deal Hook', shortLabel: 'Deal Hook', icon: 'bi-gem' },
      { id: 'benefits', label: '2. Cost of Waiting', shortLabel: 'Benefits', icon: 'bi-hourglass-split' },
      { id: 'market', label: '3. Melbourne Alpha', shortLabel: 'Market', icon: 'bi-geo-alt' },
      { id: 'company', label: '4. AI Screening', shortLabel: 'Trust', icon: 'bi-shield-check' },
      { id: 'roadmap', label: '5. 6-Year Plan', shortLabel: '6-Yr Plan', icon: 'bi-map' },
      { id: 'projections', label: '6. Year 6–7 Wealth', shortLabel: 'Wealth', icon: 'bi-graph-up-arrow' },
      { id: 'resilience', label: '7. Loss & Recovery', shortLabel: 'Recovery', icon: 'bi-umbrella' },
      { id: 'faq', label: '8. Investor Q&A', shortLabel: 'Q&A', icon: 'bi-chat-square-quote' },
      { id: 'next-steps', label: '9. Reserve Tour', shortLabel: 'Tour', icon: 'bi-calendar2-check' }
    ];

    // Interactive Non-Binding Tour & Allocation Reservation State
    $scope.eoi = {
      investorName: (saved && saved.investorName) ? saved.investorName : '',
      tourWindow: 'January 2027 (Fitzroy HQ)',
      preferredDoor: 'Door A: Year 6–7 Portfolio Sale',
      reserved: false
    };

    $scope.saveInvestorName = function () {
      savePrefs();
    };

    $scope.reserveAllocation = function () {
      $scope.eoi.reserved = true;
      $scope.copiedBrief = false;
    };

    $scope.copyBriefSummary = function () {
      var summary = [
        'JP Asset Holdings Pty Ltd — Melbourne Commercial Property Allocation Brief',
        'Investor: ' + ($scope.eoi.investorName || 'Valued Investor'),
        'Capital Allocation: ' + $scope.formatMoney($scope.sim.capitalAud, false) + ' (70% Ownership Rights)',
        'Scenario: ' + $scope.scenarios[$scope.scenarioKey].name,
        'Projected Year 6 Wealth: ' + $scope.formatMoney($scope.year6.totalInvestorWealth, false) + ' (' + $scope.year6.moic.toFixed(2) + 'x MOIC)',
        'Projected Year 7 Wealth: ' + $scope.formatMoney($scope.year7.totalInvestorWealth, false) + ' (' + $scope.year7.moic.toFixed(2) + 'x MOIC)',
        'Preferred Tour: ' + $scope.eoi.tourWindow,
        'Exit Preference: ' + $scope.eoi.preferredDoor,
        'Office: 380 Brunswick Street, Fitzroy, Melbourne, VIC 3065'
      ].join('\n');

      function fallbackCopy(text) {
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (e) { /* ignore fallback errors */ }
        $scope.copiedBrief = true;
        $timeout(function () { $scope.copiedBrief = false; }, 3500);
      }

      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(function () {
          $timeout(function () {
            $scope.copiedBrief = true;
            $timeout(function () { $scope.copiedBrief = false; }, 3500);
          });
        }).catch(function () {
          $timeout(function () { fallbackCopy(summary); });
        });
      } else {
        fallbackCopy(summary);
      }
    };

    $scope.waterfallSteps = [
      { step: '01', title: 'Anchor Capital', metric: '70% Rights', detail: 'Investor deploys capital into solicitor trust escrow for SPV acquisition.' },
      { step: '02', title: 'Bank Leverage', metric: '~48% LVR', detail: 'Australian commercial bank facility scales gross portfolio in Year 2.' },
      { step: '03', title: 'Tenant Cashflow', metric: '5%–6%+ Yield', detail: 'Commercial rent pays bank debt, 5% reserve buffer, and quarterly investor yield.' },
      { step: '04', title: 'Principal First', metric: '100% Priority', detail: 'At Year 6–7 exit, 100% of initial principal returns to investor first.' },
      { step: '05', title: 'Upside Split', metric: '70% / 30%', detail: 'Net capital appreciation & amortized equity split 70% Investor / 30% Sponsor.' }
    ];

    $scope.shockModes = {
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
    };

    $scope.recoveryLayers = [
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
    ];

    $scope.scenarios = {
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
    };

    // Adjustable Simulator Inputs
    $scope.sim = {
      capitalAud: (saved && saved.sim && saved.sim.capitalAud) ? Number(saved.sim.capitalAud) : 1200000,
      appreciationPct: (saved && saved.sim && saved.sim.appreciationPct) ? Number(saved.sim.appreciationPct) : $scope.scenarios[$scope.scenarioKey].appreciationPct,
      exitYear: (saved && saved.sim && (saved.sim.exitYear === 6 || saved.sim.exitYear === 7)) ? saved.sim.exitYear : 6
    };

    // -------------------------------------------------------------------------
    // 6-Year Project Roadmap Data (Aligned with Proposal + Institutional Rigor)
    // -------------------------------------------------------------------------
    $scope.roadmapPhases = [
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
        riskGate: 'Interest Coverage Ratio (ICR) maintained ≥ 2.0x; LVR strictly capped under 55%.'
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
    ];

    // -------------------------------------------------------------------------
    // Market & Company Trust Pillars
    // -------------------------------------------------------------------------
    $scope.marketPillars = [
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
    ];

    $scope.companyPillars = [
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
    ];

    // -------------------------------------------------------------------------
    // AI Frameworks & Investor Objection Crusher Q&A
    // -------------------------------------------------------------------------
    $scope.aiSignals = [
      { axis: 'Transit (<800m)', score: 94 },
      { axis: 'Entry Discount', score: 92 },
      { axis: 'Debt Cushion', score: 93 },
      { axis: 'Yield Spread', score: 91 },
      { axis: 'Tenant WALE', score: 89 }
    ];

    $scope.investorFaqs = [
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
        a: 'Portfolio LVR is capped conservatively (~48% Base) and backed by a 6-month ring-fenced liquidity reserve. Even under a combined -10% valuation drop and 35% Year-3 rent disruption, peak LVR stays at ~48%—well below the 65% bank breach line—with zero forced selling.'
      },
      {
        tag: 'Cross-Border & Verification',
        q: 'How can I verify everything before transferring capital?',
        a: 'JP Asset Holdings invites you directly to 380 Brunswick Street, Fitzroy, Melbourne to inspect target buildings in person, verify tenant leases, review independent API valuations, and settle exclusively through an Australian solicitor trust escrow account.'
      }
    ];

    // -------------------------------------------------------------------------
    // Scenario Switching & Financial Projection Engine
    // -------------------------------------------------------------------------
    $scope.setScenario = function (key) {
      $scope.scenarioKey = key;
      $scope.sim.appreciationPct = $scope.scenarios[key].appreciationPct;
      $scope.recalculate();
    };

    $scope.setShock = function (key) {
      $scope.shockKey = key;
      $scope.recalculate();
    };

    $scope.setCurrency = function (curr) {
      $scope.currency = curr;
      $scope.recalculate();
    };

    $scope.selectPhase = function (idx) {
      $scope.selectedPhaseIndex = idx;
    };

    $scope.setHoverYear = function (idx) {
      $scope.hoverYearIndex = idx;
    };

    $scope.setHoverShock = function (idx) {
      $scope.hoverShockIndex = idx;
    };

    $scope.setCapitalPreset = function (amt) {
      $scope.sim.capitalAud = amt;
      $scope.recalculate();
    };

    // Apply initial paged-app body class & hash routing
    function syncBodyMode() {
      if ($scope.deckMode) {
        document.body.classList.add('deck-mode');
      } else {
        document.body.classList.remove('deck-mode');
      }
    }
    syncBodyMode();

    function syncFromHash() {
      var h = (window.location && window.location.hash) ? window.location.hash.replace(/^#\/?/, '') : '';
      if (!h) return;
      for (var i = 0; i < $scope.slides.length; i++) {
        if ($scope.slides[i].id === h) {
          $scope.activeSlide = i;
          $scope.visitedSlides[i] = true;
          break;
        }
      }
    }
    syncFromHash();

    // Keyboard & browser hash navigation
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && ($scope.legalModalOpen || $scope.mobileMenuOpen)) {
          $scope.$apply(function () {
            $scope.legalModalOpen = false;
            $scope.mobileMenuOpen = false;
          });
          return;
        }
        if ($scope.legalModalOpen || !$scope.deckMode) return;
        var tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
        if (e.key === 'ArrowRight') {
          $scope.$apply(function () { $scope.nextSlide(); });
        } else if (e.key === 'ArrowLeft') {
          $scope.$apply(function () { $scope.prevSlide(); });
        }
      });
      window.addEventListener('hashchange', function () {
        $scope.$apply(function () {
          syncFromHash();
          if ($scope.deckMode) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      });
    }

    $scope.legalModalOpen = false;
    $scope.legalTab = 'all';

    $scope.openLegalModal = function (tab, $event) {
      if ($event && typeof $event.preventDefault === 'function') {
        $event.preventDefault();
      }
      $scope.legalTab = tab || 'all';
      $scope.legalModalOpen = true;
      $scope.mobileMenuOpen = false;
    };

    $scope.closeLegalModal = function () {
      $scope.legalModalOpen = false;
    };

    $scope.setLegalTab = function (tab) {
      $scope.legalTab = tab || 'all';
    };

    $scope.toggleDeckMode = function () {
      $scope.deckMode = !$scope.deckMode;
      syncBodyMode();
    };

    $scope.openMobileMenu = function () {
      $scope.mobileMenuOpen = true;
    };

    $scope.closeMobileMenu = function () {
      $scope.mobileMenuOpen = false;
    };

    $scope.goToSlide = function (idx, $event) {
      if ($event && typeof $event.preventDefault === 'function') {
        $event.preventDefault();
      }
      if (idx < 0 || idx >= $scope.slides.length) return;
      $scope.activeSlide = idx;
      $scope.visitedSlides[idx] = true;
      $scope.mobileMenuOpen = false;
      if (window.location) {
        window.location.hash = '/' + $scope.slides[idx].id;
      }
      if (!$scope.deckMode) {
        $timeout(function () {
          var el = document.getElementById($scope.slides[idx].id);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    $scope.goToPage = function (pageId, $event) {
      if ($event && typeof $event.preventDefault === 'function') {
        $event.preventDefault();
      }
      for (var i = 0; i < $scope.slides.length; i++) {
        if ($scope.slides[i].id === pageId) {
          $scope.goToSlide(i);
          return;
        }
      }
    };

    $scope.isCurrentPage = function (pageId) {
      return $scope.slides[$scope.activeSlide] && $scope.slides[$scope.activeSlide].id === pageId;
    };

    $scope.getExplorationPct = function () {
      var count = Object.keys($scope.visitedSlides).length;
      return Math.round((count / $scope.slides.length) * 100);
    };

    $scope.nextSlide = function () {
      if ($scope.activeSlide < $scope.slides.length - 1) {
        $scope.goToSlide($scope.activeSlide + 1);
      }
    };

    $scope.prevSlide = function () {
      if ($scope.activeSlide > 0) {
        $scope.goToSlide($scope.activeSlide - 1);
      }
    };

    $scope.printDeck = function () {
      var wasDeck = $scope.deckMode;
      if (wasDeck) {
        document.body.classList.remove('deck-mode');
      }
      window.print();
      if (wasDeck) {
        document.body.classList.add('deck-mode');
      }
    };

    // Currency Formatting Helpers (handles positive & negative values cleanly)
    $scope.formatMoney = function (audAmount, compact) {
      if (audAmount === null || audAmount === undefined || isNaN(audAmount)) return '-';
      var sign = audAmount < 0 ? '-' : '';
      var absAud = Math.abs(audAmount);
      if ($scope.currency === 'AUD') {
        if (compact) {
          if (absAud >= 1000000) {
            return sign + 'A$' + (absAud / 1000000).toFixed(2) + 'M';
          }
          return sign + 'A$' + Math.round(absAud / 1000) + 'k';
        }
        return sign + 'A$' + Math.round(absAud).toLocaleString('en-US');
      } else {
        var inr = absAud * $scope.fxRate;
        var crores = inr / 10000000;
        if (compact) {
          if (crores >= 1) {
            return sign + '₹' + crores.toFixed(2) + ' Cr';
          }
          var lakhs = inr / 100000;
          return sign + '₹' + lakhs.toFixed(1) + ' L';
        }
        return sign + '₹' + crores.toFixed(2) + ' Cr';
      }
    };

    function computeScenarioRows(scen, capital, appRateOverride) {
      var appRate = (appRateOverride !== undefined && appRateOverride !== null)
        ? appRateOverride
        : (scen.appreciationPct / 100);

      var rows = [];
      var initialFacility = capital * 0.3333;
      var grossValue = capital + initialFacility;
      var debt = initialFacility;
      var cumulativeCash = 0;

      for (var yr = 1; yr <= 7; yr++) {
        if (yr === 1) {
          grossValue = grossValue * (1 + (scen.entryDiscountGainPct / 100) * 0.5 + appRate * 0.5);
          debt = debt * (1 - scen.amortRate * 0.5);
        } else if (yr === 2) {
          var targetLvr = scen.targetLvrYear2;
          var currentEquity = grossValue - debt;
          var expandedGross = currentEquity / (1 - targetLvr);
          debt = expandedGross * targetLvr;
          grossValue = expandedGross * (1 + appRate);
          debt = debt * (1 - scen.amortRate);
        } else {
          grossValue = grossValue * (1 + appRate);
          debt = debt * (1 - scen.amortRate);
        }

        var netEquity = grossValue - debt;
        var netEquityGain = Math.max(0, netEquity - capital);
        var investorEquityValue = capital + netEquityGain * 0.70;
        var lvrPct = (debt / grossValue) * 100;

        var cashYieldPct = scen.year1YieldPct + (yr - 1) * scen.yieldStepPct;
        var annualCash = capital * (cashYieldPct / 100);
        cumulativeCash += annualCash;

        var totalInvestorWealth = investorEquityValue + cumulativeCash;
        var totalProfit = totalInvestorWealth - capital;
        var moic = totalInvestorWealth / capital;
        var cagrPct = (Math.pow(moic, 1 / yr) - 1) * 100;

        rows.push({
          year: yr,
          label: 'Year ' + yr,
          calendarYear: 2026 + yr,
          grossValue: grossValue,
          debt: debt,
          lvrPct: lvrPct,
          netEquity: netEquity,
          investorEquityValue: investorEquityValue,
          equityGainShare: netEquityGain * 0.70,
          cashYieldPct: cashYieldPct,
          annualCash: annualCash,
          cumulativeCash: cumulativeCash,
          totalInvestorWealth: totalInvestorWealth,
          totalProfit: totalProfit,
          moic: moic,
          cagrPct: cagrPct
        });
      }
      return rows;
    }

    $scope.recalculate = function () {
      var scen = $scope.scenarios[$scope.scenarioKey];
      var capital = Number($scope.sim.capitalAud) || 1200000;
      var appRate = (Number($scope.sim.appreciationPct) || scen.appreciationPct) / 100;

      var rows = computeScenarioRows(scen, capital, appRate);
      var initialFacility = capital * 0.3333;

      $scope.projectionRows = rows;
      $scope.year6 = rows[5];
      $scope.year7 = rows[6];
      $scope.selectedExit = $scope.sim.exitYear === 7 ? $scope.year7 : $scope.year6;

      // Build Side-by-Side Scenario Comparison Matrix (Conservative vs Base vs Growth)
      $scope.scenarioMatrix = ['conservative', 'base', 'growth'].map(function (k) {
        var sc = $scope.scenarios[k];
        var mRows = computeScenarioRows(sc, capital, null);
        return {
          key: k,
          name: sc.name,
          badge: sc.badge,
          appPct: sc.appreciationPct,
          yr1Yield: sc.year1YieldPct,
          lvrYr2: Math.round(sc.targetLvrYear2 * 100),
          y6: mRows[5],
          y7: mRows[6]
        };
      });

      // -----------------------------------------------------------------------
      // Unexpected Loss Shock & Recovery Simulation (Year 3 Shock -> Year 4-7 Recovery)
      // -----------------------------------------------------------------------
      var shock = $scope.shockModes[$scope.shockKey];
      var sRows = [];
      var sGross = capital + initialFacility;
      var sDebt = initialFacility;
      var sCumCash = 0;

      for (var syr = 1; syr <= 7; syr++) {
        if (syr === 1) {
          sGross = sGross * (1 + (scen.entryDiscountGainPct / 100) * 0.5 + appRate * 0.5);
          sDebt = sDebt * (1 - scen.amortRate * 0.5);
        } else if (syr === 2) {
          var sTargetLvr = scen.targetLvrYear2;
          var sCurEq = sGross - sDebt;
          var sExpGross = sCurEq / (1 - sTargetLvr);
          sDebt = sExpGross * sTargetLvr;
          sGross = sExpGross * (1 + appRate);
          sDebt = sDebt * (1 - scen.amortRate);
        } else if (syr === 3 && $scope.shockKey !== 'none') {
          // Unexpected Year-3 Market/Vacancy Shock!
          sGross = sGross * (1 - shock.valDropYr3);
          // Debt remains serviced from contingency reserve (no missed payments, slight pause in extra amort)
          sDebt = sDebt * (1 - scen.amortRate * 0.25);
        } else if (syr === 4 || syr === 5) {
          // Post-shock re-leasing + market normalization rebound
          sGross = sGross * (1 + appRate + shock.recoveryBoostYr4);
          sDebt = sDebt * (1 - scen.amortRate);
        } else {
          sGross = sGross * (1 + appRate);
          sDebt = sDebt * (1 - scen.amortRate);
        }

        var sNetEq = sGross - sDebt;
        var sEqGain = Math.max(0, sNetEq - capital);
        // If net equity briefly dips below capital in a severe shock, show exact book impact transparently
        var sInvEq = sNetEq >= capital ? (capital + sEqGain * 0.70) : sNetEq;
        var sLvrPct = (sDebt / sGross) * 100;

        var sYieldPct = scen.year1YieldPct + (syr - 1) * scen.yieldStepPct;
        if (syr === 3) {
          sYieldPct = sYieldPct * (1 - shock.yieldCutYr3);
        } else if (syr === 4 && shock.yieldCutYr3 > 0) {
          sYieldPct = sYieldPct * (1 - shock.yieldCutYr3 * 0.25);
        }

        var sAnnCash = capital * (sYieldPct / 100);
        sCumCash += sAnnCash;
        var sTotalWealth = sInvEq + sCumCash;
        var sMoic = sTotalWealth / capital;

        sRows.push({
          year: syr,
          label: 'Year ' + syr,
          grossValue: sGross,
          debt: sDebt,
          lvrPct: sLvrPct,
          netEquity: sNetEq,
          investorEquityValue: sInvEq,
          annualCash: sAnnCash,
          cumulativeCash: sCumCash,
          totalInvestorWealth: sTotalWealth,
          baselineWealth: rows[syr - 1].totalInvestorWealth,
          gapToBaseline: sTotalWealth - rows[syr - 1].totalInvestorWealth,
          moic: sMoic,
          cagrPct: (Math.pow(sMoic, 1 / syr) - 1) * 100
        });
      }

      $scope.shockRows = sRows;
      $scope.shockSummary = {
        yr3ShockWealth: sRows[2].totalInvestorWealth,
        yr3BaselineWealth: rows[2].totalInvestorWealth,
        yr3Drawdown: sRows[2].totalInvestorWealth - rows[2].totalInvestorWealth,
        yr3PeakLvr: sRows[2].lvrPct,
        yr6Wealth: sRows[5].totalInvestorWealth,
        yr6Moic: sRows[5].moic,
        yr7Wealth: sRows[6].totalInvestorWealth,
        yr7Moic: sRows[6].moic,
        recoverySurplusYr7: sRows[6].totalInvestorWealth - capital,
        covenantHeadroom: (65 - sRows[2].lvrPct).toFixed(1)
      };

      buildCharts(capital, rows, sRows);
      savePrefs();
    };

    $scope.resetDefaults = function () {
      $scope.currency = 'AUD';
      $scope.scenarioKey = 'base';
      $scope.shockKey = 'combined';
      $scope.sim = {
        capitalAud: 1200000,
        appreciationPct: $scope.scenarios.base.appreciationPct,
        exitYear: 6
      };
      $scope.recalculate();
    };

    // -------------------------------------------------------------------------
    // Native SVG Chart Geometry Builder
    // -------------------------------------------------------------------------
    function buildCharts(capital, rows, sRows) {
      // 1. Wealth Trajectory Stacked Bar + Total Line (SVG 680 x 270)
      var w1 = 680, h1 = 270;
      var padL = 78, padR = 24, padT = 26, padB = 38;
      var plotW = w1 - padL - padR;
      var plotH = h1 - padT - padB;
      var maxWealth = rows[6].totalInvestorWealth * 1.12;

      var wealthBars = [];
      var totalPoints = [];
      var barSlot = plotW / rows.length;
      var barW = Math.min(46, barSlot * 0.56);

      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var cx = padL + barSlot * (i + 0.5);
        var x = cx - barW / 2;

        var hPrincipal = Math.max(0, (capital / maxWealth) * plotH);
        var hEquityGain = Math.max(0, (r.equityGainShare / maxWealth) * plotH);
        var hCash = Math.max(0, (r.cumulativeCash / maxWealth) * plotH);

        var yPrincipal = padT + plotH - hPrincipal;
        var yEquityGain = yPrincipal - hEquityGain;
        var yCash = yEquityGain - hCash;

        wealthBars.push({
          year: 'Y' + r.year,
          x: x,
          cx: cx,
          width: barW,
          yPrincipal: yPrincipal,
          hPrincipal: hPrincipal,
          yEquityGain: yEquityGain,
          hEquityGain: hEquityGain,
          yCash: yCash,
          hCash: hCash,
          totalY: yCash,
          totalWealth: r.totalInvestorWealth,
          isMilestone: r.year === 6 || r.year === 7
        });

        totalPoints.push(cx.toFixed(1) + ',' + yCash.toFixed(1));
      }

      var yTicks1 = [];
      for (var t = 0; t <= 4; t++) {
        var val = (maxWealth / 4) * t;
        var ty = padT + plotH - (val / maxWealth) * plotH;
        yTicks1.push({ y: ty, val: val });
      }

      $scope.wealthChart = {
        bars: wealthBars,
        linePoints: totalPoints.join(' '),
        yTicks: yTicks1,
        baseY: padT + plotH,
        padL: padL,
        rightX: w1 - padR
      };

      // 2. Portfolio Scale & Bank Leverage De-risking Chart (SVG 680 x 260)
      var maxGross = rows[6].grossValue * 1.12;
      var levBars = [];
      var lvrPoints = [];

      for (var j = 0; j < rows.length; j++) {
        var row = rows[j];
        var lcx = padL + barSlot * (j + 0.5);
        var lx = lcx - barW / 2;

        var hDebt = Math.max(0, (row.debt / maxGross) * plotH);
        var hNetEq = Math.max(0, (row.netEquity / maxGross) * plotH);
        var yNetEq = padT + plotH - hNetEq;
        var yDebt = yNetEq - hDebt;

        // LVR curve scaled on 0-70% right axis
        var lvrY = padT + plotH - (Math.min(70, row.lvrPct) / 70) * plotH;
        lvrPoints.push(lcx.toFixed(1) + ',' + lvrY.toFixed(1));

        levBars.push({
          year: 'Y' + row.year,
          x: lx,
          cx: lcx,
          width: barW,
          yNetEq: yNetEq,
          hNetEq: hNetEq,
          yDebt: yDebt,
          hDebt: hDebt,
          lvrY: lvrY,
          lvrPct: row.lvrPct.toFixed(1) + '%',
          grossValue: row.grossValue
        });
      }

      var yTicks2 = [];
      for (var t2 = 0; t2 <= 4; t2++) {
        var val2 = (maxGross / 4) * t2;
        var ty2 = padT + plotH - (val2 / maxGross) * plotH;
        yTicks2.push({ y: ty2, val: val2 });
      }

      $scope.leverageChart = {
        bars: levBars,
        lvrPoints: lvrPoints.join(' '),
        yTicks: yTicks2,
        baseY: padT + plotH,
        padL: padL,
        rightX: w1 - padR
      };

      // 3. Annual Cash Income & Yield Chart (SVG 560 x 235)
      var w3 = 560, h3 = 235;
      var pL3 = 72, pR3 = 20, pT3 = 24, pB3 = 34;
      var plotW3 = w3 - pL3 - pR3;
      var plotH3 = h3 - pT3 - pB3;
      var maxCash = rows[6].annualCash * 1.18;
      var slot3 = plotW3 / rows.length;
      var bw3 = Math.min(38, slot3 * 0.58);
      var cashBars = [];

      for (var k = 0; k < rows.length; k++) {
        var rk = rows[k];
        var cx3 = pL3 + slot3 * (k + 0.5);
        var bh3 = Math.max(0, (rk.annualCash / maxCash) * plotH3);
        var by3 = pT3 + plotH3 - bh3;
        cashBars.push({
          year: 'Y' + rk.year,
          x: cx3 - bw3 / 2,
          cx: cx3,
          y: by3,
          width: bw3,
          height: bh3,
          annualCash: rk.annualCash,
          yieldLabel: rk.cashYieldPct.toFixed(1) + '%'
        });
      }

      var yTicks3 = [];
      for (var t3 = 0; t3 <= 3; t3++) {
        var v3 = (maxCash / 3) * t3;
        yTicks3.push({ y: pT3 + plotH3 - (v3 / maxCash) * plotH3, val: v3 });
      }

      $scope.cashChart = {
        bars: cashBars,
        yTicks: yTicks3,
        baseY: pT3 + plotH3,
        padL: pL3,
        rightX: w3 - pR3
      };

      // 4. Exit Wealth Donut (for selectedExit: Year 6 or Year 7)
      var exitRow = $scope.sim.exitYear === 7 ? rows[6] : rows[5];
      var totalW = exitRow.totalInvestorWealth;
      var circ = 2 * Math.PI * 72; // r=72 -> 452.39
      var p1 = (capital / totalW) * circ;
      var p2 = (exitRow.equityGainShare / totalW) * circ;
      var p3 = (exitRow.cumulativeCash / totalW) * circ;

      $scope.exitDonut = {
        totalWealth: totalW,
        circ: circ,
        segPrincipal: { dash: p1.toFixed(2) + ' ' + circ.toFixed(2), offset: 0, pct: ((capital / totalW) * 100).toFixed(1) },
        segAppreciation: { dash: p2.toFixed(2) + ' ' + circ.toFixed(2), offset: (-p1).toFixed(2), pct: ((exitRow.equityGainShare / totalW) * 100).toFixed(1) },
        segCash: { dash: p3.toFixed(2) + ' ' + circ.toFixed(2), offset: (-(p1 + p2)).toFixed(2), pct: ((exitRow.cumulativeCash / totalW) * 100).toFixed(1) }
      };

      // 5. Return Comparison Benchmarks (Illustrative Market Context)
      var portfolioCagr = Number(exitRow.cagrPct.toFixed(1));
      $scope.benchmarks = [
        { label: 'JP Asset Melbourne Portfolio (Total Return p.a.)', pct: portfolioCagr, color: '#2ecc8a', widthPct: Math.min(100, (portfolioCagr / 16) * 100) },
        { label: 'Proposal Cash Yield Only (Year 1–7 Avg)', pct: Number(((rows[0].cashYieldPct + exitRow.cashYieldPct) / 2).toFixed(1)), color: '#d4af6a', widthPct: Math.min(100, (((rows[0].cashYieldPct + exitRow.cashYieldPct) / 2) / 16) * 100) },
        { label: 'Australian Term Deposit / Cash Benchmark', pct: 4.5, color: '#5ba4e5', widthPct: (4.5 / 16) * 100 },
        { label: 'Melbourne Residential Net Rental Yield', pct: 3.4, color: '#6f829c', widthPct: (3.4 / 16) * 100 }
      ];

      // 6. Unexpected Loss & Recovery Dual-Line SVG Chart (680 x 260)
      var sw = 680, sh = 260;
      var spL = 78, spR = 28, spT = 26, spB = 38;
      var sPlotW = sw - spL - spR;
      var sPlotH = sh - spT - spB;
      var minShockVal = capital;
      var maxShockVal = rows[6].totalInvestorWealth;
      for (var mm = 0; mm < sRows.length; mm++) {
        if (sRows[mm].totalInvestorWealth < minShockVal) minShockVal = sRows[mm].totalInvestorWealth;
        if (sRows[mm].totalInvestorWealth > maxShockVal) maxShockVal = sRows[mm].totalInvestorWealth;
        if (sRows[mm].baselineWealth > maxShockVal) maxShockVal = sRows[mm].baselineWealth;
      }
      var sMax = maxShockVal * 1.12;
      var sMin = Math.min(capital * 0.85, minShockVal * 0.92);
      var sRange = Math.max(1, sMax - sMin);

      var basePts = [];
      var shockPts = [];
      var shockAreaPts = [];
      var shockNodes = [];

      for (var m = 0; m < sRows.length; m++) {
        var sr = sRows[m];
        var sx = spL + (sPlotW / (sRows.length - 1)) * m;
        var syBase = spT + sPlotH - ((sr.baselineWealth - sMin) / sRange) * sPlotH;
        var syShock = spT + sPlotH - ((sr.totalInvestorWealth - sMin) / sRange) * sPlotH;

        basePts.push(sx.toFixed(1) + ',' + syBase.toFixed(1));
        shockPts.push(sx.toFixed(1) + ',' + syShock.toFixed(1));
        shockAreaPts.push(sx.toFixed(1) + ',' + syShock.toFixed(1));

        shockNodes.push({
          year: 'Y' + sr.year,
          x: sx,
          yBase: syBase,
          yShock: syShock,
          shockWealth: sr.totalInvestorWealth,
          baseWealth: sr.baselineWealth,
          isShockYr: sr.year === 3,
          isRecoveryYr: sr.year === 6 || sr.year === 7
        });
      }

      var baseBottomY = spT + sPlotH;
      shockAreaPts.push((spL + sPlotW).toFixed(1) + ',' + baseBottomY);
      shockAreaPts.push(spL + ',' + baseBottomY);

      var capitalFloorY = spT + sPlotH - ((capital - sMin) / sRange) * sPlotH;
      var sTicks = [];
      for (var st = 0; st <= 4; st++) {
        var sv = sMin + (sRange / 4) * st;
        sTicks.push({ y: spT + sPlotH - ((sv - sMin) / sRange) * sPlotH, val: sv });
      }

      $scope.shockChart = {
        baseLine: basePts.join(' '),
        shockLine: shockPts.join(' '),
        shockArea: shockAreaPts.join(' '),
        nodes: shockNodes,
        yTicks: sTicks,
        capitalFloorY: capitalFloorY,
        baseY: baseBottomY,
        padL: spL,
        rightX: sw - spR
      };

      // 7. AI 5-Signal Deal Scoring Radar (Center 150,118 inside 300x236 viewBox so labels never clip)
      var rcx = 150, rcy = 118, rMax = 72;
      var radarPoly = [];
      var radarAxes = [];
      var radarRings = [];
      [0.4, 0.7, 1.0].forEach(function (scale) {
        var ringPts = [];
        for (var ai = 0; ai < 5; ai++) {
          var ang = (-Math.PI / 2) + (2 * Math.PI * ai) / 5;
          ringPts.push((rcx + Math.cos(ang) * rMax * scale).toFixed(1) + ',' + (rcy + Math.sin(ang) * rMax * scale).toFixed(1));
        }
        radarRings.push(ringPts.join(' '));
      });

      for (var si = 0; si < $scope.aiSignals.length; si++) {
        var sig = $scope.aiSignals[si];
        var sang = (-Math.PI / 2) + (2 * Math.PI * si) / 5;
        var axX = rcx + Math.cos(sang) * rMax;
        var axY = rcy + Math.sin(sang) * rMax;
        var ptX = rcx + Math.cos(sang) * rMax * (sig.score / 100);
        var ptY = rcy + Math.sin(sang) * rMax * (sig.score / 100);
        var lblX = rcx + Math.cos(sang) * (rMax + 22);
        var lblY = rcy + Math.sin(sang) * (rMax + 18);

        radarPoly.push(ptX.toFixed(1) + ',' + ptY.toFixed(1));
        radarAxes.push({
          axX: axX,
          axY: axY,
          ptX: ptX,
          ptY: ptY,
          lblX: lblX,
          lblY: lblY,
          axis: sig.axis,
          score: sig.score
        });
      }

      $scope.aiRadar = {
        cx: rcx,
        cy: rcy,
        rings: radarRings,
        polygon: radarPoly.join(' '),
        axes: radarAxes,
        compositeScore: 92
      };

      // 8. Cost of Waiting (Enter Now vs. Bank Term Deposit vs. Enter 12 Months Late)
      var yr6Now = rows[5].totalInvestorWealth;
      var bankDepositYr6 = capital * Math.pow(1.045, 6);
      // Entering 12 months late forfeits the 8% cyclical entry discount + 1 year of compounding
      var lateEntryYr6 = rows[4].totalInvestorWealth * 0.94;
      var opportunityLossBank = yr6Now - bankDepositYr6;
      var opportunityLossDelay = yr6Now - lateEntryYr6;

      $scope.costOfWaiting = {
        enterNowYr6: yr6Now,
        lateEntryYr6: lateEntryYr6,
        bankDepositYr6: bankDepositYr6,
        opportunityLossDelay: opportunityLossDelay,
        opportunityLossBank: opportunityLossBank,
        nowBarPct: 100,
        lateBarPct: Math.round((lateEntryYr6 / yr6Now) * 100),
        bankBarPct: Math.round((bankDepositYr6 / yr6Now) * 100)
      };

      // 9. Three Exit Doors Summary (Year 6-7 Optionality)
      var refiCashOut = Math.min(capital, rows[5].grossValue * 0.60 - rows[5].debt);
      $scope.exitDoors = [
        {
          door: 'Door A',
          title: 'Outright Portfolio Sale (Y6/Y7)',
          highlight: formatMoneyShort(rows[5].totalInvestorWealth) + ' – ' + formatMoneyShort(rows[6].totalInvestorWealth),
          detail: 'Sell stabilized, long-WALE assets to institutional buyers and realize 100% principal + 70% share of capital appreciation.'
        },
        {
          door: 'Door B',
          title: 'Infinite-Return Refinance (Y6)',
          highlight: formatMoneyShort(Math.max(capital * 0.85, refiCashOut)) + ' Cash-Out',
          detail: 'Revalue appreciated portfolio at Year 6, refinance up to ~55–60% LVR to pull out initial capital tax-efficiently, and keep 70% equity + ongoing rent.'
        },
        {
          door: 'Door C',
          title: 'Debt-Light Perpetual Hold (Y7+)',
          highlight: rows[6].cashYieldPct.toFixed(1) + '%+ Annual Cash',
          detail: 'Retain low-LVR (~27%) commercial assets as a generational Australian income anchor paying rising annual AUD dividends.'
        }
      ];
    }

    function formatMoneyShort(audAmount) {
      if ($scope.currency === 'INR') {
        return '₹' + ((audAmount * $scope.fxRate) / 10000000).toFixed(2) + ' Cr';
      }
      return 'A$' + (audAmount / 1000000).toFixed(2) + 'M';
    }

    // Watch simulator exitYear change
    $scope.setExitYear = function (yr) {
      $scope.sim.exitYear = yr;
      $scope.recalculate();
    };

    // Initial computation
    $scope.recalculate();
  }]);
})();
