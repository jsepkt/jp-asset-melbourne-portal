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

// 3. Multi-Page HTML, Asset, JSON-LD, CSS & Dead-Code Audit
var fs = require('fs');
var path = require('path');
var rootDir = path.resolve(__dirname, '..');

['index.html', 'privacy-policy.html', 'legal.html'].forEach(function (file) {
  var html = fs.readFileSync(path.join(rootDir, file), 'utf8');
  check(html.indexOf('`') === -1, file + ' must have 0 stray backticks');

  var refMatches = html.match(/(?:src|href)="([^"]+)"/g) || [];
  refMatches.forEach(function (raw) {
    var val = raw.replace(/^(?:src|href)="|"$|/g, '');
    if (/^(https?:|mailto:|tel:|data:|#|\{\{)/.test(val)) return;
    var clean = val.split('#')[0].split('?')[0];
    if (clean) {
      check(fs.existsSync(path.join(rootDir, clean)), file + ' missing referenced asset: ' + clean);
    }
  });

  if (file !== 'index.html') {
    refMatches.forEach(function (raw) {
      var val = raw.replace(/^(?:src|href)="|"$/g, '');
      if (val.charAt(0) === '#' && val.length > 1) {
        check(html.indexOf('id="' + val.slice(1) + '"') !== -1, file + ' broken local anchor: ' + val);
      }
    });
  }

  var idMatches = html.match(/\sid="([^"]+)"/g) || [];
  var seenIds = {};
  idMatches.forEach(function (idAttr) {
    var idVal = idAttr.replace(/^\sid="|"$/g, '');
    check(!seenIds[idVal], file + ' duplicate element id: ' + idVal);
    seenIds[idVal] = true;
  });
});

var idxHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
var secMatches = idxHtml.match(/<section id="([^"]+)"/g) || [];
var secIds = secMatches.map(function (s) { return s.replace(/^<section id="|"$/g, ''); });
var slideIdsList = DATA.SLIDES.map(function (s) { return s.id; });
check(JSON.stringify(secIds) === JSON.stringify(slideIdsList), 'index.html section sequence must match DATA.SLIDES');
check(!/openLegalModal|legalModalOpen|desktop-subnav/.test(idxHtml), 'Dead modal/subnav markup removed');

var ldMatches = idxHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || [];
check(ldMatches.length === 1, 'Expected JSON-LD structured data block in index.html');
ldMatches.forEach(function (blk) {
  var jsonStr = blk.replace(/^<script[^>]*>|<\/script>$/g, '');
  var parsed = JSON.parse(jsonStr);
  check(Array.isArray(parsed['@graph']) && parsed['@graph'].length === 3, 'JSON-LD @graph must have 3 entities');
});

var cssText = fs.readFileSync(path.join(rootDir, 'css/styles.css'), 'utf8');
var openBraces = (cssText.match(/\{/g) || []).length;
var closeBraces = (cssText.match(/\}/g) || []).length;
check(openBraces === closeBraces, 'CSS braces balanced (' + openBraces + ' vs ' + closeBraces + ')');

var sitemapXml = fs.readFileSync(path.join(rootDir, 'sitemap.xml'), 'utf8');
check(sitemapXml.indexOf('privacy-policy.html') !== -1 && sitemapXml.indexOf('legal.html') !== -1, 'sitemap.xml includes legal & privacy pages');

console.log('ALL TESTS PASSED (' + checks + ' assertions, 0 failures)');
