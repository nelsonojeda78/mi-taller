/* Gráficos SVG propios. Sin librerías externas: funcionan sin internet. */
window.MT = window.MT || {};

MT.charts = (() => {
  const C = {
    teal: "#0f766e",
    amber: "#f59e0b",
    red: "#ef4444",
    green: "#16a34a",
    slate: "#64748b",
    ink: "#0f172a",
    line: "#e2e8f0",
    soft: "#f8fafc"
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const money = v => {
    const n = Number(v) || 0;
    const s = Math.abs(n).toLocaleString("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n < 0 ? "-$" : "$") + s;
  };
  const moneyShort = v => {
    const n = Number(v) || 0;
    const abs = Math.abs(n);
    const sign = n < 0 ? "-" : "";
    if (abs >= 1000) return sign + "$" + (abs / 1000).toFixed(abs >= 10000 ? 0 : 1) + "k";
    return sign + "$" + Math.round(abs);
  };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  function ring(pct, size = 58, color = C.teal) {
    const p = clamp(Number(pct) || 0, 0, 100);
    const r = 32, c = 2 * Math.PI * r;
    return `<div class="ring" style="width:${size}px;height:${size}px">
      <svg viewBox="0 0 80 80" width="${size}" height="${size}" aria-hidden="true">
        <circle cx="40" cy="40" r="${r}" fill="none" stroke="#e9eef5" stroke-width="9"></circle>
        <circle cx="40" cy="40" r="${r}" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"
          stroke-dasharray="${(p / 100) * c} ${c}" transform="rotate(-90 40 40)"></circle>
      </svg>
      <span class="ring-num">${Math.round(p)}%</span>
    </div>`;
  }

  function progressBar(pct, color = C.teal) {
    const p = clamp(Number(pct) || 0, 0, 100);
    return `<div class="bar"><span style="width:${p}%;background:${color}"></span></div>`;
  }

  function gaugeBase() {
    return `<svg viewBox="0 0 260 170" class="gauge-svg" role="img">`;
  }

  function arcPath() {
    return "M 30 130 A 100 100 0 0 1 230 130";
  }

  function coverageGauge(coverage) {
    const max = 150;
    const shown = clamp(Number(coverage) || 0, 0, max);
    const ratio = shown / max;
    const color = coverage >= 100 ? C.green : coverage >= 80 ? C.amber : C.red;
    const x = 30 + 200 * ratio;
    const y = 130 - 100 * Math.sin(Math.PI * ratio);
    const label = coverage >= 100 ? "Cubres" : coverage >= 80 ? "Casi" : "Falta";
    return `<div class="gauge-wrap">
      <svg viewBox="0 0 260 170" class="gauge-svg" role="img" aria-label="Cobertura ${Math.round(coverage)} por ciento">
        <path d="${arcPath()}" fill="none" stroke="#e9eef5" stroke-width="15" stroke-linecap="round"></path>
        <path d="${arcPath()}" fill="none" stroke="${color}" stroke-width="15" stroke-linecap="round" pathLength="100"
          stroke-dasharray="${(shown / max) * 100} 100"></path>
        <circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="8" fill="#fff" stroke="${color}" stroke-width="4"></circle>
        <text x="30" y="153" text-anchor="middle" class="gauge-tick">0%</text>
        <text x="163" y="19" text-anchor="middle" class="gauge-tick">100%</text>
        <text x="230" y="153" text-anchor="middle" class="gauge-tick">150%</text>
        <text x="130" y="104" text-anchor="middle" class="gauge-value" fill="${color}">${Math.round(coverage)}%</text>
        <text x="130" y="126" text-anchor="middle" class="gauge-sub">${label}</text>
      </svg>
      <div class="gauge-foot">Servicios planeados ÷ punto de equilibrio</div>
    </div>`;
  }

  function flowGauge(value) {
    const min = -300, max = 300;
    const v = clamp(Number(value) || 0, min, max);
    const ratio = (v - min) / (max - min);
    const x = 30 + 200 * ratio;
    const y = 130 - 100 * Math.sin(Math.PI * ratio);
    const color = v >= 0 ? C.green : C.red;
    const label = v >= 0 ? "Alcanza para crecer" : "Falta cubrir";
    return `<div class="gauge-wrap">
      <svg viewBox="0 0 260 170" class="gauge-svg" role="img" aria-label="Flujo mensual ${money(value)}">
        <path d="${arcPath()}" fill="none" stroke="#e9eef5" stroke-width="15" stroke-linecap="round"></path>
        <path d="${arcPath()}" fill="none" stroke="${C.red}" stroke-width="15" stroke-linecap="round" pathLength="100"
          stroke-dasharray="50 50" stroke-dashoffset="0"></path>
        <path d="${arcPath()}" fill="none" stroke="${C.green}" stroke-width="15" stroke-linecap="round" pathLength="100"
          stroke-dasharray="50 50" stroke-dashoffset="-50"></path>
        <circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="8" fill="#fff" stroke="${color}" stroke-width="4"></circle>
        <text x="30" y="153" text-anchor="middle" class="gauge-tick">-$300</text>
        <text x="130" y="19" text-anchor="middle" class="gauge-tick">$0</text>
        <text x="230" y="153" text-anchor="middle" class="gauge-tick">+$300</text>
        <text x="130" y="104" text-anchor="middle" class="gauge-value" fill="${color}">${money(value)}</text>
        <text x="130" y="126" text-anchor="middle" class="gauge-sub">${label}</text>
      </svg>
      <div class="gauge-foot">Tu flujo mensual después de crédito y sueldo</div>
    </div>`;
  }

  function donut(segments, centerTitle = "", centerSub = "") {
    const total = segments.reduce((s, x) => s + Math.max(0, Number(x.value) || 0), 0);
    if (total <= 0) return `<div class="empty-chart">Sin datos todavía.</div>`;
    const r = 54, circ = 2 * Math.PI * r;
    let offset = 0;
    const circles = segments.filter(s => Number(s.value) > 0).map(s => {
      const len = (Number(s.value) / total) * circ;
      const html = `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${s.color}" stroke-width="18"
        stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 80 80)"></circle>`;
      offset += len;
      return html;
    }).join("");
    const legend = segments.map(s => {
      const pct = total > 0 ? (Number(s.value) || 0) / total * 100 : 0;
      return `<div class="legend-row"><span class="dot" style="background:${s.color}"></span>
        <span class="legend-name">${esc(s.label)}</span>
        <span class="legend-val">${money(s.value)} · ${Math.round(pct)}%</span></div>`;
    }).join("");
    return `<div class="donut-wrap">
      <div class="donut-svg">
        <svg viewBox="0 0 160 160" role="img" aria-label="Distribución">
          <circle cx="80" cy="80" r="${r}" fill="none" stroke="#eef2f7" stroke-width="18"></circle>
          ${circles}
        </svg>
        <div class="donut-center"><strong>${esc(centerTitle)}</strong><span>${esc(centerSub)}</span></div>
      </div>
      <div class="legend">${legend}</div>
    </div>`;
  }

  function scenarioBars(scenarios) {
    const maxAbs = Math.max(1, ...scenarios.map(s => Math.abs(Number(s.value) || 0)));
    const baseline = 105;
    const scale = 68 / maxAbs;
    const barW = 50;
    const gap = 38;
    const x0 = 36;
    const bars = scenarios.map((s, i) => {
      const v = Number(s.value) || 0;
      const h = Math.abs(v) * scale;
      const x = x0 + i * (barW + gap);
      const y = v >= 0 ? baseline - h : baseline;
      const color = v >= 0 ? C.green : C.red;
      const valY = v >= 0 ? y - 7 : y + h + 15;
      return `<rect x="${x}" y="${y}" width="${barW}" height="${Math.max(1, h)}" rx="7" fill="${color}" opacity=".9"></rect>
        <text x="${x + barW / 2}" y="${valY}" text-anchor="middle" class="bar-val">${moneyShort(v)}</text>
        <text x="${x + barW / 2}" y="166" text-anchor="middle" class="bar-label">${esc(s.label)}</text>`;
    }).join("");
    return `<svg viewBox="0 0 380 180" class="bars-svg" role="img" aria-label="Escenarios de flujo mensual">
      <line x1="20" y1="${baseline}" x2="360" y2="${baseline}" stroke="${C.line}" stroke-width="1"></line>
      ${bars}
    </svg>`;
  }

  function cashLine(values) {
    const vals = values.map(v => Number(v) || 0);
    const n = vals.length;
    if (!n) return "";
    const minRaw = Math.min(...vals), maxRaw = Math.max(...vals);
    const pad = Math.max(1, (maxRaw - minRaw) * 0.18);
    const min = minRaw - pad, max = maxRaw + pad;
    const x0 = 34, x1 = 356, y0 = 22, y1 = 132;
    const xOf = i => x0 + (i / Math.max(1, n - 1)) * (x1 - x0);
    const yOf = v => y1 - ((v - min) / (max - min)) * (y1 - y0);
    const pts = vals.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
    const area = `M ${xOf(0).toFixed(1)},${y1} L ${pts.replace(/ /g, " L ")} L ${xOf(n - 1).toFixed(1)},${y1} Z`;
    const dots = vals.map((v, i) => `<circle cx="${xOf(i).toFixed(1)}" cy="${yOf(v).toFixed(1)}" r="2.8" fill="${C.teal}"></circle>`).join("");
    const labels = [1, 3, 6, 9, 12].filter(i => i <= n - 1).map(i => `<text x="${xOf(i).toFixed(1)}" y="154" text-anchor="middle" class="line-tick">M${i}</text>`).join("");
    const zero = (min < 0 && max > 0) ? `<line x1="${x0}" y1="${yOf(0).toFixed(1)}" x2="${x1}" y2="${yOf(0).toFixed(1)}" stroke="${C.line}" stroke-dasharray="4 4"></line>` : "";
    return `<svg viewBox="0 0 380 165" class="line-svg" role="img" aria-label="Caja mes a mes">
      <defs><linearGradient id="cashFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${C.teal}" stop-opacity=".22"></stop>
        <stop offset="100%" stop-color="${C.teal}" stop-opacity=".02"></stop>
      </linearGradient></defs>
      ${zero}
      <path d="${area}" fill="url(#cashFill)"></path>
      <polyline points="${pts}" fill="none" stroke="${C.teal}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"></polyline>
      ${dots}
      ${labels}
      <text x="10" y="18" class="line-tick">${moneyShort(max)}</text>
      <text x="10" y="137" class="line-tick">${moneyShort(min)}</text>
    </svg>`;
  }

  return { C, clamp, money, moneyShort, esc, ring, progressBar, coverageGauge, flowGauge, donut, scenarioBars, cashLine };
})();
