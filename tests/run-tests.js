'use strict';

var assert = require('assert');
var DATA = require('../js/data/proposalData.js');
var Engine = require('../js/services/financialEngine.js');

var checks = 0;
function check(cond, msg) {
  checks++;
  assert.strictEqual(Boolean(cond), true, msg);
}

// 1. Structural & Slide Integrity
check(Array.isArray(DATA.SLIDES) && DATA.SLIDES.length === 12, 'Expected 12 portal slides');
var slideIds = {};
DATA.SLIDES.forEach(function (s) {
  check(s.id && !slideIds[s.id], 'Duplicate or empty slide id: ' + s.id);
  slideIds[s.id] = true;
});
check(slideIds.structure === true, 'Expected SPV structure page');
check(slideIds.scenarios === true, 'Expected scenarios & ledger page');
check(DATA.DILIGENCE_CHECKLIST.length === 6, 'Expected 6 diligence checklist items');
check(DATA.DEAL_TERMS_SPEC.length === 8, 'Expected 8 executive term sheet rows');

// 2. Scenario Engine & Stress-Test Sweep across Capitals & Regimes
var capitals = [500000, 1200000, 2000000, 3000000];
var scenKeys = Object.keys(DATA.SCENARIOS);
var shockKeys = Object.keys(DATA.SHOCK_MODES);

capitals.forEach(function (cap) {
  scenKeys.forEach(function (sk) {
    var scen = DATA.SCENARIOS[sk];
    var rows = Engine.computeScenarioRows(scen, cap, null);
    check(rows.length === 7, '7 projection rows expected for ' + sk);
    check(rows[0].cashYieldPct >= 5.0 && rows[0].cashYieldPct <= 6.0, 'Year 1 yield must match 5-6% mandate');
    check(rows[5].totalInvestorWealth > cap, 'Year 6 wealth exceeds capital in ' + sk);
    check(rows[6].totalInvestorWealth > rows[5].totalInvestorWealth, 'Year 7 wealth exceeds Year 6 in ' + sk);
    rows.forEach(function (r) {
      check(Number.isFinite(r.grossValue) && Number.isFinite(r.lvrPct) && r.lvrPct < 60, 'LVR must stay <60% without shock');
    });

    shockKeys.forEach(function (shk) {
      var shockOut = Engine.computeShockRecovery(scen, DATA.SHOCK_MODES[shk], shk, cap, scen.appreciationPct / 100, rows);
      check(shockOut.rows.length === 7, '7 shock rows expected');
      check(shockOut.summary.yr3PeakLvr < 65, 'Peak LVR must remain below 65% bank breach line under ' + shk + ' in ' + sk);
      check(shockOut.summary.yr7Wealth > cap, 'Portfolio must recover above principal by Year 7 under ' + shk + ' in ' + sk);

      var charts = Engine.buildChartsGeometry({
        capital: cap,
        rows: rows,
        shockRows: shockOut.rows,
        exitYear: 6,
        aiSignals: DATA.AI_SIGNALS,
        currency: 'AUD',
        fxRate: DATA.FX_RATE_PROPOSAL
      });

      check(charts.wealthChart.bars.length === 7, 'Wealth bars length === 7');
      check(charts.leverageChart.bars.length === 7, 'Leverage bars length === 7');
      check(charts.cashChart.bars.length === 7, 'Cash bars length === 7');
      check(charts.exitDoors.length === 3, 'Exit doors === 3');

      charts.aiRadar.axes.forEach(function (ax) {
        check(ax.lblX > 0 && ax.lblX < 300, 'Radar label X in viewBox bounds');
        check(ax.lblY > 0 && ax.lblY < 236, 'Radar label Y in viewBox bounds');
      });
    });

    // CSV & Money formatting check
    var csvAud = Engine.buildLedgerCsv(rows, scen.name, 'AUD', DATA.FX_RATE_PROPOSAL);
    var csvInr = Engine.buildLedgerCsv(rows, scen.name, 'INR', DATA.FX_RATE_PROPOSAL);
    check(csvAud.split('\n').length === 8, 'CSV header + 7 rows');
    check(csvAud.indexOf('AUD') !== -1 && csvInr.indexOf('INR') !== -1, 'CSV respects AUD/INR units');
    check(Engine.formatMoney(1200000, 'AUD', DATA.FX_RATE_PROPOSAL, true) === 'A$1.20M', 'AUD compact check');
    check(Engine.formatMoney(1200000, 'INR', DATA.FX_RATE_PROPOSAL, true) === '₹8.50 Cr', 'INR compact parity check');
  });
});

console.log('ALL TESTS PASSED (' + checks + ' assertions, 0 failures)');
