/**
 * YeşilAnaliz — Akademik İstatistik Motoru
 * Betimsel, Frekans, Cronbach's Alpha, Normallik, Korelasyon, t-Testi, ANOVA,
 * Mann-Whitney U, Kruskal-Wallis, Ki-Kare ve Doğrusal Regresyon
 */
window.SurveyStats = (function () {
  "use strict";

  // --- ÖZEL MATEMATİKSEL DAĞILIM FONKSİYONLARI ---
  function logGamma(z) {
    const p = [
      676.5203681218851, -1259.1392167224028, 771.32342877765313,
      -176.61502916214059, 12.507343278686905, -0.13857109526572012,
      9.9843695780195716e-6, 1.5056327351493116e-7
    ];
    if (z < 0.5) {
      return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
    }
    z -= 1;
    let x = 0.99999999999980993;
    for (let i = 0; i < p.length; i++) {
      x += p[i] / (z + i + 1);
    }
    const t = z + p.length - 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }

  function betacf(a, b, x) {
    const MAXIT = 200;
    const EPS = 3e-12;
    const FPMIN = 1e-30;
    const qab = a + b;
    const qap = a + 1;
    const qam = a - 1;
    let c = 1;
    let d = 1 - (qab * x) / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= MAXIT; m++) {
      const m2 = 2 * m;
      let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
      d = 1 + aa * d;
      if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c;
      if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      h *= d * c;
      aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
      d = 1 + aa * d;
      if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c;
      if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  }

  function regularizedIncompleteBeta(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(
      logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
    );
    if (x < (a + 1) / (a + b + 2)) {
      return (bt * betacf(a, b, x)) / a;
    }
    return 1 - (bt * betacf(b, a, 1 - x)) / b;
  }

  function tPValueTwoTailed(t, df) {
    if (!Number.isFinite(t) || df <= 0) return 1;
    const x = df / (df + t * t);
    return Math.min(1, Math.max(0, regularizedIncompleteBeta(x, df / 2, 0.5)));
  }

  function fPValue(f, df1, df2) {
    if (!Number.isFinite(f) || f <= 0 || df1 <= 0 || df2 <= 0) return 1;
    const x = df2 / (df2 + df1 * f);
    return Math.min(1, Math.max(0, regularizedIncompleteBeta(x, df2 / 2, df1 / 2)));
  }

  function erf(x) {
    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y =
      1 -
      (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
        t *
        Math.exp(-x * x));
    return sign * y;
  }

  function normalCDF(z) {
    return 0.5 * (1 + erf(z / Math.SQRT2));
  }

  function normalPValueTwoTailed(z) {
    return Math.min(1, Math.max(0, 2 * (1 - normalCDF(Math.abs(z)))));
  }

  function gammaQ(a, x) {
    if (x <= 0) return 1;
    if (x < a + 1) {
      let sum = 1 / a;
      let del = sum;
      let ap = a;
      for (let n = 1; n <= 200; n++) {
        ap += 1;
        del *= x / ap;
        sum += del;
        if (Math.abs(del) < Math.abs(sum) * 1e-12) break;
      }
      return 1 - sum * Math.exp(-x + a * Math.log(x) - logGamma(a));
    }
    let b = x + 1 - a;
    let c = 1 / 1e-30;
    let d = 1 / b;
    let h = d;
    for (let i = 1; i <= 200; i++) {
      const an = -i * (i - a);
      b += 2;
      d = an * d + b;
      if (Math.abs(d) < 1e-30) d = 1e-30;
      c = b + an / c;
      if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 1e-12) break;
    }
    return Math.min(1, Math.max(0, Math.exp(-x + a * Math.log(x) - logGamma(a)) * h));
  }

  function chiSquarePValue(chi2, df) {
    if (!Number.isFinite(chi2) || chi2 <= 0 || df <= 0) return 1;
    return gammaQ(df / 2, chi2 / 2);
  }

  // --- YARDIMCI İSTATİSTİK FONKSİYONLARI ---
  function getNumericValues(rows, col) {
    const out = [];
    for (const r of rows) {
      const v = r[col];
      if (typeof v === "number" && Number.isFinite(v)) {
        out.push(v);
      }
    }
    return out;
  }

  function mean(arr) {
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  function variance(arr, ddof = 1) {
    if (arr.length <= ddof) return 0;
    const m = mean(arr);
    return arr.reduce((s, x) => s + (x - m) ** 2, 0) / (arr.length - ddof);
  }

  function stdDev(arr) {
    return Math.sqrt(variance(arr, 1));
  }

  function quantile(sorted, q) {
    const pos = (sorted.length - 1) * q;
    const base = Math.floor(pos);
    const rest = pos - base;
    if (sorted[base + 1] !== undefined) {
      return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
    }
    return sorted[base];
  }

  function rankWithTies(arr) {
    const indexed = arr.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
    const ranks = new Array(arr.length);
    let tieSum = 0;
    let i = 0;
    while (i < indexed.length) {
      let j = i;
      while (j + 1 < indexed.length && indexed[j + 1].v === indexed[i].v) {
        j++;
      }
      const avgRank = (i + 1 + j + 1) / 2;
      const count = j - i + 1;
      if (count > 1) tieSum += count ** 3 - count;
      for (let k = i; k <= j; k++) {
        ranks[indexed[k].i] = avgRank;
      }
      i = j + 1;
    }
    return { ranks, tieSum };
  }

  function fmtP(p) {
    if (p < 0.001) return "< 0.001";
    return p.toFixed(4);
  }

  function sigStars(p) {
    if (p < 0.001) return "***";
    if (p < 0.01) return "**";
    if (p < 0.05) return "*";
    return "ad";
  }

  // --- 1. BETİMSEL İSTATİSTİKLER ---
  function descriptiveStats(rows, cols) {
    const results = [];
    for (const col of cols) {
      const vals = getNumericValues(rows, col);
      if (vals.length === 0) continue;
      const sorted = [...vals].sort((a, b) => a - b);
      const n = vals.length;
      const m = mean(vals);
      const sd = stdDev(vals);
      const vr = variance(vals, 1);
      const q1 = quantile(sorted, 0.25);
      const med = quantile(sorted, 0.5);
      const q3 = quantile(sorted, 0.75);

      // Mod
      const freq = new Map();
      let modeVal = vals[0];
      let modeCnt = 0;
      for (const v of vals) {
        const c = (freq.get(v) || 0) + 1;
        freq.set(v, c);
        if (c > modeCnt) {
          modeCnt = c;
          modeVal = v;
        }
      }

      // Çarpıklık ve Basıklık (Fisher-Pearson örneklem düzeltmeli)
      let skew = 0;
      let kurt = 0;
      if (n >= 3 && sd > 0) {
        const m3 = vals.reduce((s, x) => s + ((x - m) / sd) ** 3, 0);
        skew = (n / ((n - 1) * (n - 2))) * m3;
      }
      if (n >= 4 && sd > 0) {
        const m4 = vals.reduce((s, x) => s + ((x - m) / sd) ** 4, 0);
        kurt =
          ((n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3))) * m4 -
          (3 * (n - 1) ** 2) / ((n - 2) * (n - 3));
      }

      results.push({
        column: col,
        n,
        mean: m,
        sd,
        variance: vr,
        median: med,
        mode: modeVal,
        min: sorted[0],
        max: sorted[n - 1],
        q1,
        q3,
        iqr: q3 - q1,
        skewness: skew,
        kurtosis: kurt,
        values: vals
      });
    }
    return results;
  }

  // --- 2. FREKANS ANALİZİ ---
  function frequencyAnalysis(rows, cols) {
    const tables = [];
    for (const col of cols) {
      const counts = new Map();
      let validN = 0;
      let missingN = 0;
      for (const r of rows) {
        const raw = r[col];
        if (raw === null || raw === undefined || String(raw).trim() === "") {
          missingN++;
        } else {
          validN++;
          const key = String(raw);
          counts.set(key, (counts.get(key) || 0) + 1);
        }
      }
      const items = Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([label, count]) => ({ label, count }));

      let cum = 0;
      const formatted = items.map((it) => {
        const totalPct = rows.length ? (it.count / rows.length) * 100 : 0;
        const validPct = validN ? (it.count / validN) * 100 : 0;
        cum += validPct;
        return {
          label: it.label,
          count: it.count,
          totalPct,
          validPct,
          cumPct: Math.min(100, cum)
        };
      });

      tables.push({ column: col, totalN: rows.length, validN, missingN, items: formatted });
    }
    return tables;
  }

  // --- 3. GÜVENİRLİK ANALİZİ (CRONBACH'S ALPHA) ---
  function cronbachAlpha(rows, cols) {
    if (cols.length < 2) {
      return { error: "Güvenirlik analizi için en az 2 ölçek maddesi seçilmelidir." };
    }
    const validRows = rows.filter((r) =>
      cols.every((c) => typeof r[c] === "number" && Number.isFinite(r[c]))
    );
    const n = validRows.length;
    const k = cols.length;
    if (n < 3) {
      return { error: "Cronbach's Alpha hesabı için tüm maddeleri eksiksiz yanıtlayan en az 3 katılımcı gerekir." };
    }

    function calcAlpha(subCols) {
      const m = subCols.length;
      const itemVars = subCols.map((c) => variance(validRows.map((r) => r[c]), 1));
      const sumItemVars = itemVars.reduce((a, b) => a + b, 0);
      const totals = validRows.map((r) => subCols.reduce((s, c) => s + r[c], 0));
      const totalVar = variance(totals, 1);
      if (totalVar === 0) return 0;
      return (m / (m - 1)) * (1 - sumItemVars / totalVar);
    }

    const alpha = calcAlpha(cols);

    // Madde istatistikleri
    const itemStats = cols.map((col, idx) => {
      const restCols = cols.filter((_, j) => j !== idx);
      const itemVals = validRows.map((r) => r[col]);
      const restTotals = validRows.map((r) => restCols.reduce((s, c) => s + r[c], 0));
      const corr = pearsonPair(itemVals, restTotals).r;
      const alphaIfDeleted = restCols.length >= 2 ? calcAlpha(restCols) : NaN;
      return {
        column: col,
        mean: mean(itemVals),
        sd: stdDev(itemVals),
        correctedItemTotalCorr: corr,
        alphaIfDeleted
      };
    });

    let level = "Kabul Edilemez (Düşük Güvenirlik)";
    if (alpha >= 0.9) level = "Mükemmel Güvenirlik";
    else if (alpha >= 0.8) level = "İyi (Yüksek) Güvenirlik";
    else if (alpha >= 0.7) level = "Kabul Edilebilir Güvenirlik";
    else if (alpha >= 0.6) level = "Sınırda / Şüpheli Güvenirlik";

    return { n, k, alpha, level, itemStats };
  }

  // --- 4. NORMALLİK TESTİ ---
  function normalityTest(rows, cols) {
    const desc = descriptiveStats(rows, cols);
    return desc.map((d) => {
      const n = d.n;
      const seSkew = n >= 3 ? Math.sqrt((6 * n * (n - 1)) / ((n - 2) * (n + 1) * (n + 3))) : NaN;
      const seKurt = n >= 4 ? Math.sqrt((24 * n * (n - 1) ** 2) / ((n - 3) * (n - 2) * (n + 3) * (n + 5))) : NaN;
      const zSkew = seSkew ? d.skewness / seSkew : NaN;
      const zKurt = seKurt ? d.kurtosis / seKurt : NaN;

      // Jarque-Bera (örneklem popülasyon bazlı çarpıklık/basıklık)
      const vals = d.values;
      const m = d.mean;
      const m2 = vals.reduce((s, x) => s + (x - m) ** 2, 0) / n;
      const m3 = vals.reduce((s, x) => s + (x - m) ** 3, 0) / n;
      const m4 = vals.reduce((s, x) => s + (x - m) ** 4, 0) / n;
      const sPop = m2 > 0 ? m3 / m2 ** 1.5 : 0;
      const kPop = m2 > 0 ? m4 / m2 ** 2 - 3 : 0;
      const jb = (n / 6) * (sPop ** 2 + (kPop ** 2) / 4);
      const jbP = chiSquarePValue(jb, 2);

      // Akademik pratikte Tabachnick & Fidell (±1.5) + JB birlikte değerlendirilir
      const practicalNormal = Math.abs(d.skewness) <= 1.5 && Math.abs(d.kurtosis) <= 1.5;
      const strictNormal = jbP >= 0.05;

      return {
        column: d.column,
        n,
        skewness: d.skewness,
        kurtosis: d.kurtosis,
        zSkew,
        zKurt,
        jb,
        jbP,
        practicalNormal,
        strictNormal,
        recommendation: practicalNormal
          ? "Parametrik testler (t-Testi, ANOVA, Pearson) kullanılabilir"
          : "Non-parametrik testler (Mann-Whitney U, Kruskal-Wallis, Spearman) önerilir"
      };
    });
  }

  // --- 5. KORELASYON ANALİZİ ---
  function pearsonPair(xs, ys) {
    const n = xs.length;
    if (n < 3) return { n, r: NaN, t: NaN, p: 1 };
    const mx = mean(xs);
    const my = mean(ys);
    let num = 0;
    let dx2 = 0;
    let dy2 = 0;
    for (let i = 0; i < n; i++) {
      const dx = xs[i] - mx;
      const dy = ys[i] - my;
      num += dx * dy;
      dx2 += dx * dx;
      dy2 += dy * dy;
    }
    const denom = Math.sqrt(dx2 * dy2);
    if (denom === 0) return { n, r: 0, t: 0, p: 1 };
    const r = Math.max(-1, Math.min(1, num / denom));
    if (Math.abs(r) >= 0.9999999) return { n, r, t: Infinity, p: 0 };
    const t = r * Math.sqrt((n - 2) / (1 - r * r));
    const p = tPValueTwoTailed(t, n - 2);
    return { n, r, t, p };
  }

  function correlationAnalysis(rows, cols, method = "pearson") {
    if (cols.length < 2) {
      return { error: "Korelasyon matrisi için en az 2 sayısal değişken seçilmelidir." };
    }
    const k = cols.length;
    const rMatrix = Array.from({ length: k }, () => new Array(k).fill(1));
    const pMatrix = Array.from({ length: k }, () => new Array(k).fill(0));
    const nMatrix = Array.from({ length: k }, () => new Array(k).fill(0));
    const pairs = [];

    for (let i = 0; i < k; i++) {
      nMatrix[i][i] = getNumericValues(rows, cols[i]).length;
      for (let j = i + 1; j < k; j++) {
        const xs = [];
        const ys = [];
        for (const row of rows) {
          const vx = row[cols[i]];
          const vy = row[cols[j]];
          if (typeof vx === "number" && Number.isFinite(vx) && typeof vy === "number" && Number.isFinite(vy)) {
            xs.push(vx);
            ys.push(vy);
          }
        }
        let res;
        if (method === "spearman") {
          const rx = rankWithTies(xs).ranks;
          const ry = rankWithTies(ys).ranks;
          res = pearsonPair(rx, ry);
        } else {
          res = pearsonPair(xs, ys);
        }
        rMatrix[i][j] = res.r;
        rMatrix[j][i] = res.r;
        pMatrix[i][j] = res.p;
        pMatrix[j][i] = res.p;
        nMatrix[i][j] = res.n;
        nMatrix[j][i] = res.n;

        if (!Number.isNaN(res.r)) {
          pairs.push({
            var1: cols[i],
            var2: cols[j],
            r: res.r,
            p: res.p,
            n: res.n,
            xs,
            ys
          });
        }
      }
    }

    // En güçlü anlamlı korelasyonu bul (saçılım grafiği için)
    pairs.sort((a, b) => Math.abs(b.r) - Math.abs(a.r));
    return { method, cols, rMatrix, pMatrix, nMatrix, topPair: pairs[0] || null, pairs };
  }

  // --- 6. GRUP KARŞILAŞTIRMA TESTLERİ ---
  function leveneBrownForsythe(groupsVals) {
    // Medyan merkezli Brown-Forsythe testi (sağlam Levene testi)
    const devGroups = groupsVals.map((vals) => {
      const sorted = [...vals].sort((a, b) => a - b);
      const med = quantile(sorted, 0.5);
      return vals.map((v) => Math.abs(v - med));
    });
    return computeAnovaCore(devGroups);
  }

  function computeAnovaCore(groupsVals) {
    const k = groupsVals.length;
    const all = groupsVals.flat();
    const N = all.length;
    if (k < 2 || N <= k) return { f: NaN, df1: k - 1, df2: N - k, p: 1, etaSq: 0 };
    const grandMean = mean(all);
    let ssBetween = 0;
    let ssWithin = 0;
    for (const g of groupsVals) {
      const gm = mean(g);
      ssBetween += g.length * (gm - grandMean) ** 2;
      for (const v of g) {
        ssWithin += (v - gm) ** 2;
      }
    }
    const df1 = k - 1;
    const df2 = N - k;
    const msBetween = ssBetween / df1;
    const msWithin = ssWithin / df2;
    const f = msWithin > 0 ? msBetween / msWithin : 0;
    const p = fPValue(f, df1, df2);
    const ssTotal = ssBetween + ssWithin;
    const etaSq = ssTotal > 0 ? ssBetween / ssTotal : 0;
    return { f, df1, df2, p, etaSq, ssBetween, ssWithin, msWithin };
  }

  function groupComparison(rows, catCol, numCol, mode = "auto") {
    const groupMap = new Map();
    for (const r of rows) {
      const gVal = r[catCol];
      const yVal = r[numCol];
      if (gVal === null || gVal === undefined || String(gVal).trim() === "") continue;
      if (typeof yVal !== "number" || !Number.isFinite(yVal)) continue;
      const gKey = String(gVal);
      if (!groupMap.has(gKey)) groupMap.set(gKey, []);
      groupMap.get(gKey).push(yVal);
    }

    const groups = Array.from(groupMap.entries())
      .filter(([, vals]) => vals.length >= 2)
      .map(([name, vals]) => {
        const sorted = [...vals].sort((a, b) => a - b);
        return {
          name,
          n: vals.length,
          mean: mean(vals),
          sd: stdDev(vals),
          median: quantile(sorted, 0.5),
          values: vals
        };
      });

    if (groups.length < 2) {
      return { error: `"${catCol}" sütununda en az 2 geçerli grup (her birinde ≥2 gözlem) bulunamadı.` };
    }

    const result = {
      catCol,
      numCol,
      groupCount: groups.length,
      groups,
      parametric: null,
      nonparametric: null
    };

    const runParam = mode === "auto" || mode === "parametric";
    const runNonParam = mode === "auto" || mode === "nonparametric";

    if (groups.length === 2) {
      const g1 = groups[0];
      const g2 = groups[1];
      const n1 = g1.n;
      const n2 = g2.n;

      if (runParam) {
        const levene = leveneBrownForsythe([g1.values, g2.values]);
        const equalVar = levene.p >= 0.05;
        const v1 = variance(g1.values, 1);
        const v2 = variance(g2.values, 1);

        // Student t
        const sp2 = ((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2);
        const seStudent = Math.sqrt(sp2 * (1 / n1 + 1 / n2));
        const tStudent = seStudent > 0 ? (g1.mean - g2.mean) / seStudent : 0;
        const dfStudent = n1 + n2 - 2;
        const pStudent = tPValueTwoTailed(tStudent, dfStudent);

        // Welch t
        const seWelch = Math.sqrt(v1 / n1 + v2 / n2);
        const tWelch = seWelch > 0 ? (g1.mean - g2.mean) / seWelch : 0;
        const dfWelchNum = (v1 / n1 + v2 / n2) ** 2;
        const dfWelchDen = (v1 / n1) ** 2 / (n1 - 1) + (v2 / n2) ** 2 / (n2 - 1);
        const dfWelch = dfWelchDen > 0 ? dfWelchNum / dfWelchDen : dfStudent;
        const pWelch = tPValueTwoTailed(tWelch, dfWelch);

        const cohenD = sp2 > 0 ? Math.abs(g1.mean - g2.mean) / Math.sqrt(sp2) : 0;

        result.parametric = {
          testName: equalVar ? "Bağımsız Örneklem t-Testi (Student)" : "Bağımsız Örneklem t-Testi (Welch Düzeltmeli)",
          leveneF: levene.f,
          leveneP: levene.p,
          equalVar,
          t: equalVar ? tStudent : tWelch,
          df: equalVar ? dfStudent : dfWelch,
          p: equalVar ? pStudent : pWelch,
          cohenD
        };
      }

      if (runNonParam) {
        const combined = [...g1.values, ...g2.values];
        const { ranks, tieSum } = rankWithTies(combined);
        const r1 = ranks.slice(0, n1).reduce((a, b) => a + b, 0);
        const u1 = n1 * n2 + (n1 * (n1 + 1)) / 2 - r1;
        const u2 = n1 * n2 - u1;
        const u = Math.min(u1, u2);
        const N = n1 + n2;
        const mu = (n1 * n2) / 2;
        const tieTerm = tieSum / (N * (N - 1));
        const sigma = Math.sqrt(((n1 * n2) / 12) * (N + 1 - tieTerm));
        const z = sigma > 0 ? (u - mu) / sigma : 0;
        const p = normalPValueTwoTailed(z);
        const rEffect = Math.abs(z) / Math.sqrt(N);

        result.nonparametric = {
          testName: "Mann-Whitney U Testi",
          u,
          z,
          p,
          meanRank1: r1 / n1,
          meanRank2: (ranks.slice(n1).reduce((a, b) => a + b, 0)) / n2,
          rEffect
        };
      }
    } else {
      // 3+ Grup
      if (runParam) {
        const levene = leveneBrownForsythe(groups.map((g) => g.values));
        const anova = computeAnovaCore(groups.map((g) => g.values));

        // Bonferroni ikili karşılaştırmalar
        const postHoc = [];
        const numPairs = (groups.length * (groups.length - 1)) / 2;
        for (let i = 0; i < groups.length; i++) {
          for (let j = i + 1; j < groups.length; j++) {
            const gi = groups[i];
            const gj = groups[j];
            const diff = gi.mean - gj.mean;
            const se = Math.sqrt(anova.msWithin * (1 / gi.n + 1 / gj.n));
            const tVal = se > 0 ? diff / se : 0;
            const pRaw = tPValueTwoTailed(tVal, anova.df2);
            const pBonf = Math.min(1, pRaw * numPairs);
            postHoc.push({
              g1: gi.name,
              g2: gj.name,
              meanDiff: diff,
              pBonf
            });
          }
        }

        result.parametric = {
          testName: "Tek Yönlü Varyans Analizi (One-Way ANOVA)",
          leveneF: levene.f,
          leveneP: levene.p,
          f: anova.f,
          df1: anova.df1,
          df2: anova.df2,
          p: anova.p,
          etaSq: anova.etaSq,
          postHoc
        };
      }

      if (runNonParam) {
        const combined = groups.flatMap((g) => g.values);
        const N = combined.length;
        const { ranks, tieSum } = rankWithTies(combined);
        let offset = 0;
        let hSum = 0;
        const meanRanks = [];
        for (const g of groups) {
          const gRanks = ranks.slice(offset, offset + g.n);
          offset += g.n;
          const rSum = gRanks.reduce((a, b) => a + b, 0);
          const mr = rSum / g.n;
          meanRanks.push({ name: g.name, meanRank: mr });
          hSum += (rSum * rSum) / g.n;
        }
        let H = (12 / (N * (N + 1))) * hSum - 3 * (N + 1);
        const tieCorrection = 1 - tieSum / (N ** 3 - N);
        if (tieCorrection > 0) H /= tieCorrection;
        const df = groups.length - 1;
        const p = chiSquarePValue(H, df);
        const epsSq = N > groups.length ? (H - df) / (N - groups.length) : 0;

        result.nonparametric = {
          testName: "Kruskal-Wallis H Testi",
          h: H,
          df,
          p,
          epsSq: Math.max(0, epsSq),
          meanRanks
        };
      }
    }

    return result;
  }

  // --- 7. Kİ-KARE BAĞIMSIZLIK TESTİ ---
  function chiSquareTest(rows, col1, col2) {
    if (col1 === col2) {
      return { error: "Ki-Kare testi için iki farklı kategorik değişken seçilmelidir." };
    }
    const rCats = new Set();
    const cCats = new Set();
    const pairs = [];
    for (const r of rows) {
      const v1 = r[col1];
      const v2 = r[col2];
      if (v1 === null || v1 === undefined || String(v1).trim() === "") continue;
      if (v2 === null || v2 === undefined || String(v2).trim() === "") continue;
      const s1 = String(v1);
      const s2 = String(v2);
      rCats.add(s1);
      cCats.add(s2);
      pairs.push([s1, s2]);
    }
    const rowLabels = Array.from(rCats).sort();
    const colLabels = Array.from(cCats).sort();
    if (rowLabels.length < 2 || colLabels.length < 2) {
      return { error: "Her iki değişkende de en az 2 farklı kategori bulunmalıdır." };
    }

    const matrix = Array.from({ length: rowLabels.length }, () => new Array(colLabels.length).fill(0));
    const rIdx = Object.fromEntries(rowLabels.map((l, i) => [l, i]));
    const cIdx = Object.fromEntries(colLabels.map((l, i) => [l, i]));

    for (const [s1, s2] of pairs) {
      matrix[rIdx[s1]][cIdx[s2]]++;
    }

    const N = pairs.length;
    const rowTotals = matrix.map((r) => r.reduce((a, b) => a + b, 0));
    const colTotals = colLabels.map((_, j) => matrix.reduce((s, r) => s + r[j], 0));

    let chi2 = 0;
    let lowExpectedCells = 0;
    for (let i = 0; i < rowLabels.length; i++) {
      for (let j = 0; j < colLabels.length; j++) {
        const expected = (rowTotals[i] * colTotals[j]) / N;
        if (expected < 5) lowExpectedCells++;
        if (expected > 0) {
          chi2 += ((matrix[i][j] - expected) ** 2) / expected;
        }
      }
    }

    const df = (rowLabels.length - 1) * (colLabels.length - 1);
    const p = chiSquarePValue(chi2, df);
    const minDim = Math.min(rowLabels.length - 1, colLabels.length - 1);
    const cramersV = minDim > 0 && N > 0 ? Math.sqrt(chi2 / (N * minDim)) : 0;

    return {
      col1,
      col2,
      n: N,
      rowLabels,
      colLabels,
      matrix,
      rowTotals,
      colTotals,
      chi2,
      df,
      p,
      cramersV,
      lowExpectedCells
    };
  }

  // --- 8. DOĞRUSAL REGRESYON ANALİZİ ---
  function invertMatrix(M) {
    const n = M.length;
    const A = M.map((row, i) => [
      ...row,
      ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
    ]);

    for (let i = 0; i < n; i++) {
      let maxRow = i;
      for (let k = i + 1; k < n; k++) {
        if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) maxRow = k;
      }
      [A[i], A[maxRow]] = [A[maxRow], A[i]];
      const pivot = A[i][i];
      if (Math.abs(pivot) < 1e-12) return null;
      for (let j = 0; j < 2 * n; j++) A[i][j] /= pivot;
      for (let k = 0; k < n; k++) {
        if (k === i) continue;
        const factor = A[k][i];
        for (let j = 0; j < 2 * n; j++) {
          A[k][j] -= factor * A[i][j];
        }
      }
    }
    return A.map((row) => row.slice(n));
  }

  function linearRegression(rows, yCol, xCols) {
    const cleanX = xCols.filter((c) => c !== yCol);
    if (cleanX.length === 0) {
      return { error: "Bağımlı değişkenden (Y) farklı en az 1 bağımsız değişken (X) seçilmelidir." };
    }

    const validRows = rows.filter(
      (r) =>
        typeof r[yCol] === "number" &&
        Number.isFinite(r[yCol]) &&
        cleanX.every((x) => typeof r[x] === "number" && Number.isFinite(r[x]))
    );

    const n = validRows.length;
    const pParams = cleanX.length + 1;
    if (n <= pParams + 1) {
      return { error: "Regresyon modeli için yeterli eksiksiz gözlem sayısı bulunmuyor." };
    }

    const X = validRows.map((r) => [1, ...cleanX.map((c) => r[c])]);
    const Y = validRows.map((r) => r[yCol]);

    // X^T X ve X^T Y
    const XtX = Array.from({ length: pParams }, () => new Array(pParams).fill(0));
    const XtY = new Array(pParams).fill(0);

    for (let i = 0; i < n; i++) {
      for (let a = 0; a < pParams; a++) {
        XtY[a] += X[i][a] * Y[i];
        for (let b = 0; b < pParams; b++) {
          XtX[a][b] += X[i][a] * X[i][b];
        }
      }
    }

    const inv = invertMatrix(XtX);
    if (!inv) {
      return { error: "Bağımsız değişkenler arasında tam çoklu doğrusallık (multicollinearity) tespit edildi." };
    }

    const beta = inv.map((row) => row.reduce((s, val, j) => s + val * XtY[j], 0));
    const yMean = mean(Y);

    let ssRes = 0;
    let ssTot = 0;
    for (let i = 0; i < n; i++) {
      const yHat = X[i].reduce((s, xij, j) => s + xij * beta[j], 0);
      ssRes += (Y[i] - yHat) ** 2;
      ssTot += (Y[i] - yMean) ** 2;
    }

    const dfModel = cleanX.length;
    const dfRes = n - pParams;
    const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;
    const adjR2 = 1 - ((1 - r2) * (n - 1)) / dfRes;
    const msRes = ssRes / dfRes;
    const msReg = (ssTot - ssRes) / dfModel;
    const fStat = msRes > 0 ? msReg / msRes : 0;
    const fP = fPValue(fStat, dfModel, dfRes);
    const rmse = Math.sqrt(ssRes / n);

    const names = ["Sabit (Intercept)", ...cleanX];
    const coefficients = names.map((name, j) => {
      const se = Math.sqrt(Math.max(0, msRes * inv[j][j]));
      const tVal = se > 0 ? beta[j] / se : 0;
      const pVal = tPValueTwoTailed(tVal, dfRes);
      return {
        name,
        b: beta[j],
        se,
        t: tVal,
        p: pVal
      };
    });

    return {
      yCol,
      xCols: cleanX,
      n,
      r2,
      adjR2,
      fStat,
      dfModel,
      dfRes,
      fP,
      rmse,
      coefficients
    };
  }

  return {
    descriptiveStats,
    frequencyAnalysis,
    cronbachAlpha,
    normalityTest,
    correlationAnalysis,
    groupComparison,
    chiSquareTest,
    linearRegression,
    fmtP,
    sigStars
  };
})();
