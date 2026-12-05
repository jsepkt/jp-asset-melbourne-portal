(function (root) {
  'use strict';

  function formatMoney(audAmount, currency, fxRate, compact) {
    if (audAmount === null || audAmount === undefined || isNaN(audAmount)) return '-';
    var sign = audAmount < 0 ? '-' : '';
    var absAud = Math.abs(audAmount);
    if (currency !== 'INR') {
      if (compact) {
        if (absAud >= 1000000) {
          return sign + 'A$' + (absAud / 1000000).toFixed(2) + 'M';
        }
        return sign + 'A$' + Math.round(absAud / 1000) + 'k';
      }
      return sign + 'A$' + Math.round(absAud).toLocaleString('en-US');
    } else {
      var inr = absAud * fxRate;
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
  }

  function formatMoneyShort(audAmount, currency, fxRate) {
    if (currency === 'INR') {
      return '₹' + ((audAmount * fxRate) / 10000000).toFixed(2) + ' Cr';
    }
    return 'A$' + (audAmount / 1000000).toFixed(2) + 'M';
  }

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

  function computeShockRecovery(scen, shock, shockKey, capital, appRate, baselineRows) {
    var sRows = [];
    var initialFacility = capital * 0.3333;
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
      } else if (syr === 3 && shockKey !== 'none') {
        sGross = sGross * (1 - shock.valDropYr3);
        sDebt = sDebt * (1 - scen.amortRate * 0.25);
      } else if (syr === 4 || syr === 5) {
        sGross = sGross * (1 + appRate + shock.recoveryBoostYr4);
        sDebt = sDebt * (1 - scen.amortRate);
      } else {
        sGross = sGross * (1 + appRate);
        sDebt = sDebt * (1 - scen.amortRate);
      }

      var sNetEq = sGross - sDebt;
      var sEqGain = Math.max(0, sNetEq - capital);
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
        baselineWealth: baselineRows[syr - 1].totalInvestorWealth,
        gapToBaseline: sTotalWealth - baselineRows[syr - 1].totalInvestorWealth,
        moic: sMoic,
        cagrPct: (Math.pow(sMoic, 1 / syr) - 1) * 100
      });
    }

    return {
      rows: sRows,
      summary: {
        yr3ShockWealth: sRows[2].totalInvestorWealth,
        yr3BaselineWealth: baselineRows[2].totalInvestorWealth,
        yr3Drawdown: sRows[2].totalInvestorWealth - baselineRows[2].totalInvestorWealth,
        yr3PeakLvr: sRows[2].lvrPct,
        yr6Wealth: sRows[5].totalInvestorWealth,
        yr6Moic: sRows[5].moic,
        yr7Wealth: sRows[6].totalInvestorWealth,
        yr7Moic: sRows[6].moic,
        recoverySurplusYr7: sRows[6].totalInvestorWealth - capital,
        covenantHeadroom: (65 - sRows[2].lvrPct).toFixed(1)
      }
    };
  }

  function buildChartsGeometry(params) {
    var capital = params.capital;
    var rows = params.rows;
    var sRows = params.shockRows;
    var exitYear = params.exitYear;
    var aiSignals = params.aiSignals;
    var currency = params.currency;
    var fxRate = params.fxRate;

    // 1. Wealth Trajectory Stacked Bar + Total Line (SVG 680 x 270)
    var w1 = 680, h1 = 270;
    var padL = 78, padR = 24, padT = 26, padB = 38;
    var plotW = w1 - padL - padR;
    var plotH = h1 - padT - padB;
    var maxWealth = rows[6].totalInvestorWealth * 1.12;
    var barSlot = plotW / rows.length;
    var barW = Math.min(46, barSlot * 0.56);

    var wealthBars = [];
    var totalPoints = [];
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
      yTicks1.push({ y: padT + plotH - (val / maxWealth) * plotH, val: val });
    }

    var wealthChart = {
      bars: wealthBars,
      linePoints: totalPoints.join(' '),
      yTicks: yTicks1,
      baseY: padT + plotH,
      padL: padL,
      rightX: w1 - padR
    };

    // 2. Leverage Chart (SVG 680 x 270)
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
      yTicks2.push({ y: padT + plotH - (val2 / maxGross) * plotH, val: val2 });
    }

    var leverageChart = {
      bars: levBars,
      lvrPoints: lvrPoints.join(' '),
      yTicks: yTicks2,
      baseY: padT + plotH,
      padL: padL,
      rightX: w1 - padR
    };

    // 3. Annual Cash Chart (SVG 560 x 235)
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

    var cashChart = {
      bars: cashBars,
      yTicks: yTicks3,
      baseY: pT3 + plotH3,
      padL: pL3,
      rightX: w3 - pR3
    };

    // 4. Exit Wealth Donut
    var exitRow = exitYear === 7 ? rows[6] : rows[5];
    var totalW = exitRow.totalInvestorWealth;
    var circ = 2 * Math.PI * 72;
    var p1 = (capital / totalW) * circ;
    var p2 = (exitRow.equityGainShare / totalW) * circ;
    var p3 = (exitRow.cumulativeCash / totalW) * circ;

    var exitDonut = {
      totalWealth: totalW,
      circ: circ,
      segPrincipal: { dash: p1.toFixed(2) + ' ' + circ.toFixed(2), offset: 0, pct: ((capital / totalW) * 100).toFixed(1) },
      segAppreciation: { dash: p2.toFixed(2) + ' ' + circ.toFixed(2), offset: (-p1).toFixed(2), pct: ((exitRow.equityGainShare / totalW) * 100).toFixed(1) },
      segCash: { dash: p3.toFixed(2) + ' ' + circ.toFixed(2), offset: (-(p1 + p2)).toFixed(2), pct: ((exitRow.cumulativeCash / totalW) * 100).toFixed(1) }
    };

    // 5. Return Benchmarks
    var portfolioCagr = Number(exitRow.cagrPct.toFixed(1));
    var avgYield = Number(((rows[0].cashYieldPct + exitRow.cashYieldPct) / 2).toFixed(1));
    var benchmarks = [
      { label: 'JP Asset Melbourne Portfolio (Total Return p.a.)', pct: portfolioCagr, color: '#2ecc8a', widthPct: Math.min(100, (portfolioCagr / 16) * 100) },
      { label: 'Proposal Cash Yield Only (Year 1–7 Avg)', pct: avgYield, color: '#d4af6a', widthPct: Math.min(100, (avgYield / 16) * 100) },
      { label: 'Australian Term Deposit / Cash Benchmark', pct: 4.5, color: '#5ba4e5', widthPct: (4.5 / 16) * 100 },
      { label: 'Melbourne Residential Net Rental Yield', pct: 3.4, color: '#6f829c', widthPct: (3.4 / 16) * 100 }
    ];

    // 6. Shock Recovery Dual-Line SVG (680 x 260)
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

    var shockChart = {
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

    // 7. AI 5-Signal Radar (300 x 236)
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

    for (var si = 0; si < aiSignals.length; si++) {
      var sig = aiSignals[si];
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

    var aiRadar = {
      cx: rcx,
      cy: rcy,
      rings: radarRings,
      polygon: radarPoly.join(' '),
      axes: radarAxes,
      compositeScore: 92
    };

    // 8. Cost of Waiting Comparison
    var yr6Now = rows[5].totalInvestorWealth;
    var bankDepositYr6 = capital * Math.pow(1.045, 6);
    var lateEntryYr6 = rows[4].totalInvestorWealth * 0.94;
    var costOfWaiting = {
      enterNowYr6: yr6Now,
      lateEntryYr6: lateEntryYr6,
      bankDepositYr6: bankDepositYr6,
      opportunityLossDelay: yr6Now - lateEntryYr6,
      opportunityLossBank: yr6Now - bankDepositYr6,
      nowBarPct: 100,
      lateBarPct: Math.round((lateEntryYr6 / yr6Now) * 100),
      bankBarPct: Math.round((bankDepositYr6 / yr6Now) * 100)
    };

    // 9. Three Exit Doors
    var refiCashOut = Math.min(capital, rows[5].grossValue * 0.60 - rows[5].debt);
    var exitDoors = [
      {
        door: 'Door A',
        title: 'Outright Portfolio Sale (Y6/Y7)',
        highlight: formatMoneyShort(rows[5].totalInvestorWealth, currency, fxRate) + ' – ' + formatMoneyShort(rows[6].totalInvestorWealth, currency, fxRate),
        detail: 'Sell stabilized, long-WALE assets to institutional buyers and realize 100% principal + 70% share of capital appreciation.'
      },
      {
        door: 'Door B',
        title: 'Infinite-Return Refinance (Y6)',
        highlight: formatMoneyShort(Math.max(capital * 0.85, refiCashOut), currency, fxRate) + ' Cash-Out',
        detail: 'Revalue appreciated portfolio at Year 6, refinance up to ~55–60% LVR to pull out initial capital tax-efficiently, and keep 70% equity + ongoing rent.'
      },
      {
        door: 'Door C',
        title: 'Debt-Light Perpetual Hold (Y7+)',
        highlight: rows[6].cashYieldPct.toFixed(1) + '%+ Annual Cash',
        detail: 'Retain low-LVR (~27%) commercial assets as a generational Australian income anchor paying rising annual AUD dividends.'
      }
    ];

    return {
      wealthChart: wealthChart,
      leverageChart: leverageChart,
      cashChart: cashChart,
      exitDonut: exitDonut,
      benchmarks: benchmarks,
      shockChart: shockChart,
      aiRadar: aiRadar,
      costOfWaiting: costOfWaiting,
      exitDoors: exitDoors
    };
  }

  function buildLedgerCsv(rows, scenarioName, currency, fxRate) {
    var factor = currency === 'INR' ? fxRate : 1;
    var unit = currency === 'INR' ? 'INR' : 'AUD';
    var header = [
      'Year',
      'Calendar Year',
      'Scenario',
      'Unit',
      'Gross Portfolio Value',
      'Bank Debt',
      'LVR %',
      'Net Equity',
      'Investor Equity (70% Upside)',
      'Cash Yield %',
      'Annual Cash Distribution',
      'Cumulative Cash',
      'Total Investor Wealth',
      'MOIC',
      'CAGR %'
    ].join(',');

    var lines = rows.map(function (r) {
      return [
        '"' + r.label + '"',
        r.calendarYear,
        '"' + scenarioName.replace(/"/g, '""') + '"',
        unit,
        Math.round(r.grossValue * factor),
        Math.round(r.debt * factor),
        r.lvrPct.toFixed(2),
        Math.round(r.netEquity * factor),
        Math.round(r.investorEquityValue * factor),
        r.cashYieldPct.toFixed(2),
        Math.round(r.annualCash * factor),
        Math.round(r.cumulativeCash * factor),
        Math.round(r.totalInvestorWealth * factor),
        r.moic.toFixed(3),
        r.cagrPct.toFixed(2)
      ].join(',');
    });

    return [header].concat(lines).join('\n');
  }

  var api = {
    formatMoney: formatMoney,
    formatMoneyShort: formatMoneyShort,
    computeScenarioRows: computeScenarioRows,
    computeShockRecovery: computeShockRecovery,
    buildChartsGeometry: buildChartsGeometry,
    buildLedgerCsv: buildLedgerCsv
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.JPFinancialEngine = api;
  }
  if (typeof angular !== 'undefined') {
    var mod;
    try {
      mod = angular.module('jpInvestorApp');
    } catch (e) {
      mod = angular.module('jpInvestorApp', []);
    }
    mod.factory('FinancialEngineService', function () {
      return api;
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
