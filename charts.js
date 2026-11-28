/**
 * YeşilAnaliz — Yeşil Tonlu Akademik SVG Grafik Motoru
 */
window.SurveyCharts = (function () {
  "use strict";

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderHistogramSVG(values, title) {
    if (!values || values.length < 2) return "";
    const width = 360;
    const height = 210;
    const pad = { top: 24, right: 18, bottom: 38, left: 38 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const min = Math.min(...values);
    const max = Math.max(...values);
    const binsCount = Math.min(10, Math.max(4, Math.ceil(Math.sqrt(values.length))));
    const span = max - min || 1;
    const step = span / binsCount;
    const bins = new Array(binsCount).fill(0);

    for (const v of values) {
      let idx = Math.floor((v - min) / step);
      if (idx >= binsCount) idx = binsCount - 1;
      if (idx < 0) idx = 0;
      bins[idx]++;
    }

    const maxCount = Math.max(...bins, 1);
    const barW = plotW / binsCount;

    let barsSvg = "";
    bins.forEach((cnt, i) => {
      const h = (cnt / maxCount) * plotH;
      const x = pad.left + i * barW + 2;
      const y = pad.top + plotH - h;
      const bw = Math.max(4, barW - 4);
      const lowLabel = (min + i * step).toFixed(1);
      barsSvg += `
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="#16a34a" opacity="0.88">
          <title>${lowLabel}: ${cnt} gözlem</title>
        </rect>
        <text x="${(x + bw / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="9" fill="#14532d">${cnt > 0 ? cnt : ""}</text>
      `;
    });

    return `
      <svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${esc(title)} histogramı">
        <line x1="${pad.left}" y1="${pad.top + plotH}" x2="${pad.left + plotW}" y2="${pad.top + plotH}" stroke="#99cbb0" stroke-width="1.5"/>
        <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + plotH}" stroke="#99cbb0" stroke-width="1.5"/>
        ${barsSvg}
        <text x="${pad.left}" y="${height - 12}" font-size="10" fill="#466654">${min.toFixed(1)}</text>
        <text x="${pad.left + plotW}" y="${height - 12}" text-anchor="end" font-size="10" fill="#466654">${max.toFixed(1)}</text>
        <text x="${pad.left + plotW / 2}" y="${height - 12}" text-anchor="middle" font-size="10" font-weight="600" fill="#14532d">${esc(title)}</text>
      </svg>
    `;
  }

  function renderBarChartSVG(items) {
    if (!items || !items.length) return "";
    const shown = items.slice(0, 8);
    const barH = 26;
    const gap = 8;
    const labelW = 125;
    const width = 420;
    const height = shown.length * (barH + gap) + 18;
    const maxPct = Math.max(...shown.map((i) => i.validPct), 1);
    const availW = width - labelW - 72;

    const palette = ["#14532d", "#15803d", "#16a34a", "#22c55e", "#4ade80", "#166534", "#10b981", "#059669"];
    let rowsSvg = "";

    shown.forEach((it, idx) => {
      const y = 8 + idx * (barH + gap);
      const w = (it.validPct / maxPct) * availW;
      const label = it.label.length > 16 ? it.label.slice(0, 15) + "…" : it.label;
      rowsSvg += `
        <text x="${labelW - 8}" y="${y + 17}" text-anchor="end" font-size="11" fill="#0d2818">${esc(label)}</text>
        <rect x="${labelW}" y="${y + 2}" width="${Math.max(3, w).toFixed(1)}" height="${barH - 6}" rx="4" fill="${palette[idx % palette.length]}"/>
        <text x="${(labelW + Math.max(3, w) + 6).toFixed(1)}" y="${y + 17}" font-size="10.5" font-weight="600" fill="#14532d">%${it.validPct.toFixed(1)} (${it.count})</text>
      `;
    });

    return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img">${rowsSvg}</svg>`;
  }

  function renderHeatmapSVG(cols, rMatrix, pMatrix) {
    const n = cols.length;
    const cell = Math.max(46, Math.min(68, Math.floor(380 / n)));
    const labelPad = 110;
    const width = labelPad + n * cell + 20;
    const height = labelPad + n * cell + 20;

    function colorForR(r) {
      if (Number.isNaN(r)) return "#f3f4f6";
      if (r >= 0) {
        const t = Math.min(1, r);
        const red = Math.round(240 - t * (240 - 20));
        const green = Math.round(253 - t * (253 - 83));
        const blue = Math.round(244 - t * (244 - 45));
        return `rgb(${red},${green},${blue})`;
      } else {
        const t = Math.min(1, -r);
        const red = Math.round(240 - t * (240 - 180));
        const green = Math.round(253 - t * (253 - 83));
        const blue = Math.round(244 - t * (244 - 9));
        return `rgb(${red},${green},${blue})`;
      }
    }

    let svg = "";
    for (let i = 0; i < n; i++) {
      const shortRow = cols[i].length > 14 ? cols[i].slice(0, 13) + "…" : cols[i];
      svg += `<text x="${labelPad - 8}" y="${labelPad + i * cell + cell / 2 + 4}" text-anchor="end" font-size="10.5" fill="#0d2818">${esc(shortRow)}</text>`;
      svg += `<text x="${labelPad + i * cell + cell / 2}" y="${labelPad - 8}" text-anchor="start" font-size="10.5" fill="#0d2818" transform="rotate(-38, ${labelPad + i * cell + cell / 2}, ${labelPad - 8})">${esc(shortRow)}</text>`;

      for (let j = 0; j < n; j++) {
        const r = rMatrix[i][j];
        const p = pMatrix[i][j];
        const bg = colorForR(r);
        const txtColor = Math.abs(r) > 0.55 ? "#ffffff" : "#052e16";
        const x = labelPad + j * cell;
        const y = labelPad + i * cell;
        const star = i === j ? "" : p < 0.001 ? "***" : p < 0.01 ? "**" : p < 0.05 ? "*" : "";
        svg += `
          <rect x="${x}" y="${y}" width="${cell - 2}" height="${cell - 2}" rx="5" fill="${bg}" stroke="#cde4d4"/>
          <text x="${x + cell / 2}" y="${y + cell / 2 + 3}" text-anchor="middle" font-size="11" font-weight="700" fill="${txtColor}">${Number.isNaN(r) ? "—" : r.toFixed(2)}${star}</text>
        `;
      }
    }

    return `<svg viewBox="0 0 ${width} ${height}" width="100%" style="max-width:560px" role="img">${svg}</svg>`;
  }

  function renderGroupMeansSVG(groups, yLabel) {
    if (!groups || !groups.length) return "";
    const width = 440;
    const height = 240;
    const pad = { top: 24, right: 20, bottom: 48, left: 48 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const maxVal = Math.max(...groups.map((g) => g.mean + g.sd), 1);
    const minVal = Math.min(0, ...groups.map((g) => g.mean - g.sd));
    const span = maxVal - minVal || 1;
    const slotW = plotW / groups.length;
    const barW = Math.min(48, slotW * 0.56);

    const yFor = (v) => pad.top + plotH - ((v - minVal) / span) * plotH;
    const zeroY = yFor(0);

    let itemsSvg = "";
    groups.forEach((g, i) => {
      const cx = pad.left + i * slotW + slotW / 2;
      const topY = yFor(g.mean);
      const h = Math.max(2, Math.abs(zeroY - topY));
      const barY = Math.min(topY, zeroY);
      const errTop = yFor(g.mean + g.sd);
      const errBot = yFor(g.mean - g.sd);
      const lbl = g.name.length > 12 ? g.name.slice(0, 11) + "…" : g.name;

      itemsSvg += `
        <rect x="${(cx - barW / 2).toFixed(1)}" y="${barY.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="#15803d" opacity="0.86"/>
        <line x1="${cx.toFixed(1)}" y1="${errTop.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${errBot.toFixed(1)}" stroke="#052e16" stroke-width="1.8"/>
        <line x1="${(cx - 6).toFixed(1)}" y1="${errTop.toFixed(1)}" x2="${(cx + 6).toFixed(1)}" y2="${errTop.toFixed(1)}" stroke="#052e16" stroke-width="1.8"/>
        <line x1="${(cx - 6).toFixed(1)}" y1="${errBot.toFixed(1)}" x2="${(cx + 6).toFixed(1)}" y2="${errBot.toFixed(1)}" stroke="#052e16" stroke-width="1.8"/>
        <text x="${cx.toFixed(1)}" y="${(errTop - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#052e16">${g.mean.toFixed(2)}</text>
        <text x="${cx.toFixed(1)}" y="${height - 16}" text-anchor="middle" font-size="10" fill="#14532d">${esc(lbl)} (n=${g.n})</text>
      `;
    });

    return `
      <svg viewBox="0 0 ${width} ${height}" width="100%" role="img">
        <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + plotH}" stroke="#99cbb0" stroke-width="1.5"/>
        <line x1="${pad.left}" y1="${zeroY.toFixed(1)}" x2="${pad.left + plotW}" y2="${zeroY.toFixed(1)}" stroke="#99cbb0" stroke-width="1.5"/>
        <text x="12" y="${pad.top + plotH / 2}" transform="rotate(-90, 12, ${pad.top + plotH / 2})" text-anchor="middle" font-size="10" fill="#466654">${esc(yLabel)}</text>
        ${itemsSvg}
      </svg>
    `;
  }

  function renderScatterSVG(xs, ys, xLabel, yLabel) {
    if (!xs || xs.length < 3) return "";
    const width = 420;
    const height = 240;
    const pad = { top: 20, right: 20, bottom: 40, left: 46 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = maxX - minX || 1;
    const spanY = maxY - minY || 1;

    const px = (x) => pad.left + ((x - minX) / spanX) * plotW;
    const py = (y) => pad.top + plotH - ((y - minY) / spanY) * plotH;

    // Basit OLS regresyon doğrusu
    const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
    const my = ys.reduce((a, b) => a + b, 0) / ys.length;
    let num = 0;
    let den = 0;
    for (let i = 0; i < xs.length; i++) {
      num += (xs[i] - mx) * (ys[i] - my);
      den += (xs[i] - mx) ** 2;
    }
    const slope = den > 0 ? num / den : 0;
    const intercept = my - slope * mx;

    const dots = xs
      .map(
        (x, i) =>
          `<circle cx="${px(x).toFixed(1)}" cy="${py(ys[i]).toFixed(1)}" r="4" fill="#16a34a" opacity="0.58" stroke="#052e16" stroke-width="0.6"/>`
      )
      .join("");

    const y1 = slope * minX + intercept;
    const y2 = slope * maxX + intercept;

    return `
      <svg viewBox="0 0 ${width} ${height}" width="100%" role="img">
        <line x1="${pad.left}" y1="${pad.top + plotH}" x2="${pad.left + plotW}" y2="${pad.top + plotH}" stroke="#99cbb0" stroke-width="1.5"/>
        <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + plotH}" stroke="#99cbb0" stroke-width="1.5"/>
        ${dots}
        <line x1="${px(minX).toFixed(1)}" y1="${py(y1).toFixed(1)}" x2="${px(maxX).toFixed(1)}" y2="${py(y2).toFixed(1)}" stroke="#052e16" stroke-width="2" stroke-dasharray="5 3"/>
        <text x="${pad.left + plotW / 2}" y="${height - 10}" text-anchor="middle" font-size="10.5" fill="#14532d">${esc(xLabel)}</text>
        <text x="14" y="${pad.top + plotH / 2}" transform="rotate(-90, 14, ${pad.top + plotH / 2})" text-anchor="middle" font-size="10.5" fill="#14532d">${esc(yLabel)}</text>
      </svg>
    `;
  }

  return {
    renderHistogramSVG,
    renderBarChartSVG,
    renderHeatmapSVG,
    renderGroupMeansSVG,
    renderScatterSVG
  };
})();
