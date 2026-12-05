(function () {
  'use strict';

  var app = angular.module('jpInvestorApp');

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

  app.controller('PresentationCtrl', [
    '$scope',
    '$timeout',
    'PROPOSAL_DATA',
    'FinancialEngineService',
    function ($scope, $timeout, PROPOSAL_DATA, FinancialEngineService) {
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
              investorName: $scope.eoi.investorName,
              diligenceChecks: $scope.diligenceChecks
            }));
          }
        } catch (e) { /* ignore storage quota/privacy errors */ }
      }

      var saved = loadSavedPrefs();

      // Core UI State & Institutional Reference Data
      $scope.fxRate = PROPOSAL_DATA.FX_RATE_PROPOSAL;
      $scope.slides = PROPOSAL_DATA.SLIDES;
      $scope.scenarios = PROPOSAL_DATA.SCENARIOS;
      $scope.shockModes = PROPOSAL_DATA.SHOCK_MODES;
      $scope.recoveryLayers = PROPOSAL_DATA.RECOVERY_LAYERS;
      $scope.waterfallSteps = PROPOSAL_DATA.WATERFALL_STEPS;
      $scope.roadmapPhases = PROPOSAL_DATA.ROADMAP_PHASES;
      $scope.marketPillars = PROPOSAL_DATA.MARKET_PILLARS;
      $scope.companyPillars = PROPOSAL_DATA.COMPANY_PILLARS;
      $scope.aiSignals = PROPOSAL_DATA.AI_SIGNALS;
      $scope.investorFaqs = PROPOSAL_DATA.INVESTOR_FAQS;
      $scope.spvGovernancePillars = PROPOSAL_DATA.SPV_GOVERNANCE_PILLARS;
      $scope.dealTermsSpec = PROPOSAL_DATA.DEAL_TERMS_SPEC;
      $scope.diligenceChecklist = PROPOSAL_DATA.DILIGENCE_CHECKLIST;

      $scope.currency = (saved && (saved.currency === 'AUD' || saved.currency === 'INR')) ? saved.currency : 'AUD';
      $scope.scenarioKey = (saved && saved.scenarioKey && $scope.scenarios[saved.scenarioKey]) ? saved.scenarioKey : 'base';
      $scope.shockKey = (saved && saved.shockKey && $scope.shockModes[saved.shockKey]) ? saved.shockKey : 'combined';
      $scope.diligenceChecks = (saved && saved.diligenceChecks && typeof saved.diligenceChecks === 'object') ? saved.diligenceChecks : {};

      $scope.deckMode = true;
      $scope.activeSlide = 0;
      $scope.mobileMenuOpen = false;
      $scope.legalModalOpen = false;
      $scope.legalTab = 'all';
      $scope.selectedPhaseIndex = 0;
      $scope.hoverYearIndex = 5;
      $scope.hoverShockIndex = 2;
      $scope.visitedSlides = { 0: true };
      $scope.csvExported = false;

      $scope.eoi = {
        investorName: (saved && saved.investorName) ? saved.investorName : '',
        tourWindow: 'January 2027 (Fitzroy HQ)',
        preferredDoor: 'Door A: Year 6–7 Portfolio Sale',
        reserved: false
      };

      $scope.sim = {
        capitalAud: (saved && saved.sim && saved.sim.capitalAud) ? Number(saved.sim.capitalAud) : 1200000,
        appreciationPct: (saved && saved.sim && saved.sim.appreciationPct) ? Number(saved.sim.appreciationPct) : $scope.scenarios[$scope.scenarioKey].appreciationPct,
        exitYear: (saved && saved.sim && (saved.sim.exitYear === 6 || saved.sim.exitYear === 7)) ? saved.sim.exitYear : 6
      };

      // Mode & Navigation Synchronization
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

      // Navigation & Modal Controls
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
        return Math.round((Object.keys($scope.visitedSlides).length / $scope.slides.length) * 100);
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

      // Due Diligence Readiness Controls
      $scope.toggleDiligenceCheck = function (itemId) {
        $scope.diligenceChecks[itemId] = !$scope.diligenceChecks[itemId];
        savePrefs();
      };

      $scope.getDiligencePct = function () {
        var total = $scope.diligenceChecklist.length;
        if (!total) return 0;
        var completed = 0;
        for (var i = 0; i < total; i++) {
          if ($scope.diligenceChecks[$scope.diligenceChecklist[i].id]) {
            completed++;
          }
        }
        return Math.round((completed / total) * 100);
      };

      // Currency & Model Parameter Mutators
      $scope.formatMoney = function (audAmount, compact) {
        return FinancialEngineService.formatMoney(audAmount, $scope.currency, $scope.fxRate, compact);
      };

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

      $scope.setExitYear = function (yr) {
        $scope.sim.exitYear = yr;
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

      $scope.saveInvestorName = function () {
        savePrefs();
      };

      $scope.reserveAllocation = function () {
        $scope.eoi.reserved = true;
        $scope.copiedBrief = false;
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

      // Financial Recomputation Pipeline
      $scope.recalculate = function () {
        var scen = $scope.scenarios[$scope.scenarioKey];
        var capital = Number($scope.sim.capitalAud) || 1200000;
        var appRate = (Number($scope.sim.appreciationPct) || scen.appreciationPct) / 100;

        var rows = FinancialEngineService.computeScenarioRows(scen, capital, appRate);
        $scope.projectionRows = rows;
        $scope.year6 = rows[5];
        $scope.year7 = rows[6];
        $scope.selectedExit = $scope.sim.exitYear === 7 ? $scope.year7 : $scope.year6;

        $scope.scenarioMatrix = ['conservative', 'base', 'growth'].map(function (k) {
          var sc = $scope.scenarios[k];
          var mRows = FinancialEngineService.computeScenarioRows(sc, capital, null);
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

        var shock = $scope.shockModes[$scope.shockKey];
        var shockOut = FinancialEngineService.computeShockRecovery(scen, shock, $scope.shockKey, capital, appRate, rows);
        $scope.shockRows = shockOut.rows;
        $scope.shockSummary = shockOut.summary;

        var charts = FinancialEngineService.buildChartsGeometry({
          capital: capital,
          rows: rows,
          shockRows: shockOut.rows,
          exitYear: $scope.sim.exitYear,
          aiSignals: $scope.aiSignals,
          currency: $scope.currency,
          fxRate: $scope.fxRate
        });

        $scope.wealthChart = charts.wealthChart;
        $scope.leverageChart = charts.leverageChart;
        $scope.cashChart = charts.cashChart;
        $scope.exitDonut = charts.exitDonut;
        $scope.benchmarks = charts.benchmarks;
        $scope.shockChart = charts.shockChart;
        $scope.aiRadar = charts.aiRadar;
        $scope.costOfWaiting = charts.costOfWaiting;
        $scope.exitDoors = charts.exitDoors;

        savePrefs();
      };

      // Export & Sharing Actions
      $scope.exportLedgerCsv = function () {
        var scen = $scope.scenarios[$scope.scenarioKey];
        var csv = FinancialEngineService.buildLedgerCsv($scope.projectionRows, scen.name, $scope.currency, $scope.fxRate);
        try {
          var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          var url = URL.createObjectURL(blob);
          var link = document.createElement('a');
          link.setAttribute('href', url);
          link.setAttribute('download', 'jp-asset-melbourne-' + $scope.scenarioKey + '-ledger.csv');
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
          $scope.csvExported = true;
          $timeout(function () { $scope.csvExported = false; }, 3200);
        } catch (e) { /* fallback silent */ }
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
          'Office: 380 Brunswick Street, Fitzroy, Melbourne, VIC 3065',
          'Note: Illustrative projections only; returns are not guaranteed.'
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

      // Initialize Engine
      $scope.recalculate();
    }
  ]);
})();
