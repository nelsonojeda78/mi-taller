/* Mi Taller — lógica de la app
   Estado en localStorage. Sin backend. */
(() => {
  "use strict";

  const MT = window.MT;
  const CH = MT.charts;
  const esc = CH.esc;
  const money = CH.money;
  const moneyShort = CH.moneyShort;
  const STORE = "mi-taller-v1";
  const C = CH.C;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const n = v => {
    const x = Number(v);
    return Number.isFinite(x) ? x : 0;
  };
  const num = (v, d = 0) => n(v).toLocaleString("es-EC", { minimumFractionDigits: d, maximumFractionDigits: d });
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const uid = p => p + Math.random().toString(36).slice(2, 8);

  const IC = {
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16z"/><path d="M8 7h8"/><path d="M8 11h5"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg>'
  };

  const VIEW_TITLES = {
    hoy: "Hoy", ruta: "Ruta", mercado: "Mercado", numeros: "Números",
    aprender: "Aprender", negocio: "Mi negocio", guia: "Guía"
  };

  let state;
  let currentView = "hoy";
  let marketTab = "comp";
  let toastTimer = null;

  // ---------- state ----------
  function defaultState() {
    return JSON.parse(JSON.stringify(MT.DEFAULT_STATE));
  }

  function normalizeState(obj) {
    const base = defaultState();
    if (!obj || typeof obj !== "object") return base;
    const s = {
      ...base,
      ...obj,
      profile: { ...base.profile, ...(obj.profile || {}) },
      idea: { ...base.idea, ...(obj.idea || {}) },
      assumptions: {
        ...base.assumptions,
        ...(obj.assumptions || {}),
        fixedCosts: {
          ...base.assumptions.fixedCosts,
          ...((obj.assumptions && obj.assumptions.fixedCosts) || {})
        }
      }
    };
    const savedTasks = new Map((obj.tasks || []).map(t => [t.id, t]));
    s.tasks = base.tasks.map(t => ({ ...t, ...(savedTasks.get(t.id) || {}) }));
    const savedTraining = new Map((obj.training || []).map(t => [t.id, t]));
    s.training = base.training.map(t => ({ ...t, ...(savedTraining.get(t.id) || {}) }));
    s.competitors = Array.isArray(obj.competitors) ? obj.competitors.map(c => ({ ...c })) : base.competitors;
    s.prices = Array.isArray(obj.prices) ? obj.prices.map(p => ({ ...p, sources: Array.isArray(p.sources) ? p.sources.slice(0, 3) : [null, null, null] })) : base.prices;
    s.interviews = Array.isArray(obj.interviews) ? obj.interviews : [];
    s.pilot = Array.isArray(obj.pilot) ? obj.pilot : [];
    return s;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE);
      return raw ? normalizeState(JSON.parse(raw)) : defaultState();
    } catch (err) {
      console.warn("No se pudo leer el estado guardado", err);
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
    } catch (err) {
      console.warn("No se pudo guardar", err);
    }
  }

  function getPath(obj, path) {
    return path.split(".").reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
  }

  function setPath(obj, path, value) {
    const parts = path.split(".");
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] == null || typeof cur[parts[i]] !== "object") cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }

  // ---------- finance ----------
  function pmt(annualRate, months, principal) {
    const P = n(principal), m = Math.max(0, Math.floor(n(months))), r = n(annualRate);
    if (P <= 0 || m <= 0) return 0;
    if (r <= 0) return P / m;
    const mr = Math.pow(1 + r, 1 / 12) - 1;
    if (mr <= 0) return P / m;
    return P * mr / (1 - Math.pow(1 + mr, -m));
  }

  function compute(s = state) {
    const a = s.assumptions;
    const fixed = Object.values(a.fixedCosts).reduce((sum, v) => sum + n(v), 0);
    const ticket = n(a.ticket), variable = n(a.variableCost);
    const contribution = ticket - variable;
    const services = n(a.services);
    const restorations = n(a.restorations);
    const gross = services * contribution + restorations * n(a.restorationMargin);
    const operating = gross - fixed;
    const loanPayment = pmt(a.annualRate, a.termMonths, a.loan);
    const ownerDraw = n(a.ownerDraw);
    const supportMonths = Math.max(0, Math.floor(n(a.supportMonths)));
    const net13 = operating - loanPayment;
    const net4 = operating - loanPayment - ownerDraw;
    const tools = n(a.tools), adaptation = n(a.adaptation), permits = n(a.permits);
    const inventory = n(a.inventory), workingCapital = n(a.workingCapital);
    const own = n(a.ownCapital), loan = n(a.loan);
    const investment = tools + adaptation + permits + inventory + workingCapital;
    const funding = own + loan;
    const buffer = funding - investment;
    const cash0 = funding - (tools + adaptation + permits + inventory);
    const contingency = investment * 0.2;
    const gap = contingency - buffer;
    const beWithRest = contribution > 0
      ? (fixed + loanPayment + ownerDraw - restorations * n(a.restorationMargin)) / contribution
      : null;
    const beNoRest = contribution > 0 ? (fixed + loanPayment + ownerDraw) / contribution : null;
    const coverage = beWithRest && beWithRest > 0 ? (services / beWithRest) * 100 : 0;
    const cashByMonth = [];
    let cash = cash0;
    for (let m = 1; m <= 12; m++) {
      cash += (m <= supportMonths ? net13 : net4);
      cashByMonth.push(cash);
    }
    const annualNet = supportMonths * net13 + (12 - supportMonths) * net4;
    const cash12 = cashByMonth[11];
    const monthlyCosts = variable * services + fixed + loanPayment + ownerDraw;
    const inflow = services * ticket + restorations * n(a.restorationMargin);
    const deficit = Math.max(0, monthlyCosts - inflow);
    const surplus = Math.max(0, inflow - monthlyCosts);
    const scenarios = [
      { label: "Conservador", services: 40, restorations: 0 },
      { label: "Base", services: 45, restorations: 0.5 },
      { label: "Objetivo", services: 54, restorations: 0.5 },
      { label: "Objetivo+", services: 60, restorations: 1 }
    ].map(sc => {
      const g = sc.services * contribution + sc.restorations * n(a.restorationMargin);
      const op = g - fixed;
      const net = op - loanPayment - ownerDraw;
      const c12 = cash0 + supportMonths * (op - loanPayment) + (12 - supportMonths) * net;
      return { ...sc, gross: g, net, cash12: c12 };
    });
    const investmentSegments = [
      { label: "Herramientas", value: tools, color: C.teal },
      { label: "Adecuación", value: adaptation, color: C.amber },
      { label: "Permisos", value: permits, color: "#a78bfa" },
      { label: "Inventario", value: inventory, color: "#38bdf8" },
      { label: "Capital de trabajo", value: workingCapital, color: "#94a3b8" }
    ];
    const costSegments = [
      { label: "Repuestos e insumos", value: variable * services, color: C.amber },
      { label: "Costos fijos", value: fixed, color: C.slate },
      { label: "Crédito", value: loanPayment, color: "#8b5cf6" },
      { label: "Tu sueldo", value: ownerDraw, color: C.teal }
    ];
    return {
      fixed, contribution, gross, operating, loanPayment, ownerDraw, supportMonths,
      net13, net4, investment, funding, buffer, cash0, contingency, gap,
      beWithRest, beNoRest, coverage, cashByMonth, annualNet, cash12,
      monthlyCosts, inflow, deficit, surplus, scenarios,
      investmentSegments, costSegments,
      services, ticket, variable, restorations,
      servicesPerDay: services / 22,
      tools, adaptation, permits, inventory, workingCapital, own, loan
    };
  }

  function trainingStats() {
    const done = state.training.filter(t => t.status === 2).length;
    const started = state.training.filter(t => t.status >= 1).length;
    const progress = state.training.length ? (state.training.reduce((s, t) => s + t.status / 2, 0) / state.training.length) * 100 : 0;
    const totalHours = state.training.reduce((s, t) => s + n(t.hours), 0);
    const doneHours = state.training.filter(t => t.status === 2).reduce((s, t) => s + n(t.hours), 0);
    return { done, started, progress, totalHours, doneHours, total: state.training.length };
  }

  function progressStats() {
    const done = state.tasks.filter(t => t.done).length;
    const total = state.tasks.length;
    const route = total ? (done / total) * 100 : 0;
    const visited = state.competitors.filter(c => c.visited).length;
    const pricesComplete = state.prices.filter(p => Array.isArray(p.sources) && p.sources.filter(v => n(v) > 0).length === 3).length;
    const interviews = state.interviews.length;
    const pilot = state.pilot.length;
    const compPct = clamp((visited / 5) * 100, 0, 100);
    const pricePct = clamp((pricesComplete / 3) * 100, 0, 100);
    const interviewPct = clamp((interviews / 15) * 100, 0, 100);
    const pilotPct = clamp((pilot / 10) * 100, 0, 100);
    const market = (compPct + pricePct + interviewPct + pilotPct) / 4;
    const train = trainingStats();
    const overall = 0.45 * route + 0.30 * market + 0.25 * train.progress;
    return { done, total, route, visited, pricesComplete, interviews, pilot, compPct, pricePct, interviewPct, pilotPct, market, training: train, overall };
  }

  function gates() {
    const st = progressStats();
    const permit = !!state.tasks.find(t => t.id === "t1" && t.done);
    const market = st.visited >= 5 && st.pricesComplete >= 3 && st.interviews >= 15;
    const mentorTask = !!state.tasks.find(t => t.id === "t7" && t.done);
    const training = mentorTask || st.training.done >= 2;
    const pilot = st.pilot >= 10;
    return {
      permit, market, training, pilot,
      ready: permit && market && training && pilot,
      marketCounts: st
    };
  }

  function nextTasks(limit = 3) {
    return state.tasks.filter(t => !t.done).slice(0, limit);
  }

  function nextTask() {
    return state.tasks.find(t => !t.done) || null;
  }

  function priceMedian(p) {
    const vals = (p.sources || []).map(n).filter(v => v > 0).sort((a, b) => a - b);
    if (vals.length < 3) return null;
    return vals[1];
  }

  function priceMargin(p) {
    const median = priceMedian(p);
    const price = n(p.yourPrice), cost = n(p.yourCost);
    if (!price || !cost) return null;
    return { amount: price - cost, pct: price > 0 ? ((price - cost) / price) * 100 : 0 };
  }

  function initials(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "Tú";
    return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
  }

  function welcomeName() {
    const raw = String(state.profile.ownerName || "").trim();
    if (!raw) return "";
    return raw.split(/\s+/)[0];
  }

  // ---------- UI helpers ----------
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  function openModal(html, dismissible = true) {
    const root = $("#modalRoot");
    root.innerHTML = `<div class="modal-backdrop" data-modal-close="${dismissible ? "1" : "0"}">
      <div class="modal" role="dialog" aria-modal="true">${html}</div>
    </div>`;
    document.body.style.overflow = "hidden";
    if (dismissible) {
      const modal = $(".modal", root);
      if (modal && !modal.querySelector(".modal-close")) {
        // el contenido decide su cabecera; no forzamos un botón aquí
      }
    }
  }

  function closeModal() {
    const root = $("#modalRoot");
    if (root) root.innerHTML = "";
    document.body.style.overflow = "";
  }

  function modalHead(title, sub = "", dismissible = true) {
    return `<div class="modal-head">
      <div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ""}</div>
      ${dismissible ? `<button class="btn-icon" type="button" data-action="close-modal" aria-label="Cerrar">${IC.x}</button>` : ""}
    </div>`;
  }

  function inputField(label, path, value, opts = {}) {
    const {
      type = "number", step = "0.01", min = "", max = "", hint = "",
      percent = false, placeholder = "", textarea = false
    } = opts;
    const shown = percent ? (n(value) * 100) : value;
    const attrs = [
      type !== "textarea" ? `type="${esc(type)}"` : "",
      step !== "" && type === "number" ? `step="${esc(step)}"` : "",
      min !== "" ? `min="${esc(min)}"` : "",
      max !== "" ? `max="${esc(max)}"` : "",
      `data-model="${esc(path)}"`,
      percent ? 'data-percent="1"' : "",
      placeholder ? `placeholder="${esc(placeholder)}"` : ""
    ].filter(Boolean).join(" ");
    if (textarea) {
      return `<div class="field"><label>${esc(label)}</label>
        <textarea ${attrs} rows="2">${esc(value ?? "")}</textarea>
        ${hint ? `<span class="hint">${esc(hint)}</span>` : ""}</div>`;
    }
    return `<div class="field"><label>${esc(label)}</label>
      <input ${attrs} value="${esc(shown ?? "")}">
      ${hint ? `<span class="hint">${esc(hint)}</span>` : ""}</div>`;
  }

  function textField(label, path, value, hint = "") {
    return inputField(label, path, value, { type: "text", step: "", hint });
  }

  function slider(path, label, value, min, max, step, display) {
    return `<div class="sim-card">
      <div class="slider-row"><label for="r-${esc(path.replace(/\W/g, "-"))}">${esc(label)}</label>
        <span class="slider-value" data-slider-value="${esc(path)}">${display}</span></div>
      <input id="r-${esc(path.replace(/\W/g, "-"))}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-model="${esc(path)}" aria-label="${esc(label)}">
    </div>`;
  }

  function sliderText(path, value) {
    if (path.endsWith("services")) return String(Math.round(n(value)));
    if (path.endsWith("ticket")) return money(value);
    if (path.endsWith("variableCost")) return money(value);
    if (path.endsWith("restorations")) return num(value, 1);
    if (path.endsWith("ownerDraw")) return money(value);
    return String(value);
  }

  function updateSliderLabels() {
    $$("[data-slider-value]").forEach(el => {
      const path = el.dataset.sliderValue;
      el.textContent = sliderText(path, getPath(state, path));
    });
  }

  function kpiCard(label, value, note, tone = "") {
    return `<div class="kpi ${tone}">
      <div class="k-label">${esc(label)}</div>
      <div class="k-value ${tone}">${value}</div>
      <div class="k-note">${esc(note)}</div>
    </div>`;
  }

  function summaryCard(label, value, note, pct, color) {
    return `<div class="sum-card">
      <div class="s-num">${esc(value)}</div>
      <div class="s-lab">${esc(label)}</div>
      ${CH.progressBar(pct, color)}
      <div class="tiny muted" style="margin-top:5px">${esc(note)}</div>
    </div>`;
  }

  function gateItem(ok, label, detail) {
    return `<div class="gate-item">
      <span class="gate-dot ${ok ? "ok" : ""}">${ok ? IC.check : ""}</span>
      <div><b>${esc(label)}</b><span>${esc(detail)}</span></div>
    </div>`;
  }

  // ---------- views ----------
  function renderHoy() {
    const m = compute();
    const st = progressStats();
    const g = gates();
    const nm = nextTask();
    const name = welcomeName();
    const business = state.profile.businessName || "Mi taller";
    const idea = state.idea;
    const toneCoverage = m.coverage >= 100 ? "good" : m.coverage >= 80 ? "warn" : "bad";
    const toneFlow = m.net4 >= 0 ? "good" : "bad";
    const toneCash = m.cash12 >= 0 ? "good" : "bad";
    const beText = m.beWithRest ? num(m.beWithRest, 1) : "—";
    const missing = [];
    if (!g.permit) missing.push("uso de suelo");
    if (!g.market) missing.push("mercado");
    if (!g.training) missing.push("capacitación");
    if (!g.pilot) missing.push("piloto");

    return `<div class="view-head">
      <div><h1>Hoy</h1><p>Tu taller, paso a paso. Lo importante de hoy, sin ruido.</p></div>
    </div>

    <section class="hero">
      <div class="row between wrap" style="gap:14px">
        <div style="min-width:250px;flex:1">
          <span class="pill">${esc(state.profile.stage || "Validando")}</span>
          <h1>${name ? `Hola, ${esc(name)}` : "Hola"}</h1>
          <p>${esc(business)} · ${esc(state.profile.city || "La Libertad")}. ${esc(idea.what || "")}</p>
        </div>
        <div style="text-align:center">
          ${CH.ring(st.overall, 82, "#fbbf24")}
          <div class="tiny" style="color:#c8efea;margin-top:2px">Tu avance</div>
        </div>
      </div>
      <div class="hero-meta">
        <span><strong>Ruta</strong> ${Math.round(st.route)}%</span>
        <span><strong>Mercado</strong> ${Math.round(st.market)}%</span>
        <span><strong>Capacitación</strong> ${Math.round(st.training.progress)}%</span>
        <span><strong>Servicios</strong> ${num(m.services, 0)}/mes</span>
      </div>
    </section>

    ${nm ? `<section class="next-card mt16">
      <div class="eyebrow">Tu próximo paso</div>
      <h3>${esc(nm.title)}</h3>
      <p>${esc(nm.detail)}</p>
      <div class="row wrap mt12">
        <button class="btn primary" type="button" data-action="toggle-task" data-id="${esc(nm.id)}">${IC.check} Marcar hecho</button>
        <button class="btn ghost" type="button" data-view="ruta">Ver la ruta</button>
      </div>
    </section>` : `<section class="next-card mt16">
      <div class="eyebrow">Ruta completa</div>
      <h3>Ya hiciste las tareas de la ruta</h3>
      <p>Ahora revisa tus números, el piloto y decide con calma si pides el crédito.</p>
      <div class="row wrap mt12"><button class="btn primary" type="button" data-view="numeros">Ver mis números</button></div>
    </section>`}

    <section class="card mt16">
      <div class="card-head">
        <div><h2 class="card-title">Para pedir el crédito</h2><p class="card-sub">No es solo tener ganas: primero se juntan cuatro bases.</p></div>
        <span class="pill ${g.ready ? "ok" : "warn"}">${g.ready ? "Listo" : "Aún no"}</span>
      </div>
      <div class="gate-list">
        ${gateItem(g.permit, "Uso de suelo", "El GAD confirma que tu local permite taller mecánico.")}
        ${gateItem(g.market, "Mercado", `${st.visited}/5 competidores · ${st.interviews}/15 entrevistas · ${st.pricesComplete}/3 precios`)}
        ${gateItem(g.training, "Capacitación", "Mentor o al menos 2 módulos hechos.")}
        ${gateItem(g.pilot, "Piloto", `${st.pilot}/10 servicios reales.`)}
      </div>
      ${g.ready
        ? `<div class="callout teal mt12"><b>Las cuatro bases están.</b> Ahora sí tiene sentido conversar con el banco o la cooperativa. La aprobación depende de ellos, no de esta app.</div>`
        : `<div class="callout mt12"><b>Aún no pidas el crédito.</b> Te falta: ${esc(missing.join(", ")) || "completar el piloto"}. El crédito es para escalar lo que ya probaste, no para descubrir si funciona.</div>`}
    </section>

    <div class="kpi-grid mt16">
      ${kpiCard("Cobertura", `${Math.round(m.coverage)}%`, m.beWithRest ? `${num(m.services, 0)} de ${num(m.beWithRest, 1)} servicios/mes` : "Revisa el ticket y el costo", toneCoverage)}
      ${kpiCard("Flujo mensual", money(m.net4), "Después del crédito y tu sueldo", toneFlow)}
      ${kpiCard("Caja al mes 12", money(m.cash12), "Inicio del negocio + 12 meses", toneCash)}
      ${kpiCard("Punto de equilibrio", beText, "Servicios/mes con 0,5 restauración", "")}
    </div>

    <section class="card mt16">
      <div class="card-head"><div><h2 class="card-title">Tu idea en una frase</h2><p class="card-sub">Esto es lo que vas a decir cuando alguien pregunte qué haces.</p></div></div>
      <p class="mt0" style="font-size:17px;line-height:1.35;font-weight:700;letter-spacing:-.2px">${esc(idea.what || "Todavía no escribiste tu idea.")}</p>
      <p class="small muted">${esc(idea.who || "")}</p>
      <div class="row wrap mt12"><button class="btn ghost small" type="button" data-view="negocio">Editar mi idea</button></div>
    </section>

    <section class="card mt16" style="background:linear-gradient(145deg,#f0fdfa,#fff)">
      <div class="card-head">
        <div><h2 class="card-title">¿Dudas? La guía está en español simple</h2><p class="card-sub">El plan base, el mercado, el local, el dinero y la ruta de 90 días.</p></div>
        <button class="btn soft" type="button" data-view="guia">${IC.book} Abrir guía</button>
      </div>
    </section>`;
  }

  function phaseProgress(phase) {
    const tasks = state.tasks.filter(t => t.phase === phase);
    const done = tasks.filter(t => t.done).length;
    return { total: tasks.length, done, pct: tasks.length ? (done / tasks.length) * 100 : 0 };
  }

  function renderRuta() {
    const st = progressStats();
    const phases = MT.TASK_PHASES;
    return `<div class="view-head">
      <div><h1>Ruta de 90 días</h1><p>${st.done} de ${st.total} tareas hechas. Una cosa a la vez; la ruta está ordenada por semanas.</p></div>
    </div>

    <section class="card mb0" style="margin-bottom:16px">
      <div class="row between wrap">
        <div class="row" style="gap:12px">
          ${CH.ring(st.route, 62)}
          <div><b style="font-size:15px">Avance de la ruta</b><div class="small muted">${st.done} tareas completadas de ${st.total}</div></div>
        </div>
        <span class="pill ${st.route >= 100 ? "ok" : "teal"}">${st.route >= 100 ? "Ruta completa" : "En marcha"}</span>
      </div>
    </section>

    <div class="stack">
      ${phases.map(phase => {
        const tasks = state.tasks.filter(t => t.phase === phase);
        if (!tasks.length) return "";
        const p = phaseProgress(phase);
        return `<section class="phase-card">
          <div class="phase-head">
            <div><div class="phase-title">${esc(phase)}</div><div class="phase-sub">${p.done}/${p.total} tareas</div></div>
            <div style="width:120px">${CH.progressBar(p.pct, C.teal)}</div>
          </div>
          ${tasks.map(t => `<div class="task ${t.done ? "done" : ""}">
            <input type="checkbox" data-task="${esc(t.id)}" ${t.done ? "checked" : ""} aria-label="${esc(t.title)}">
            <div class="task-main">
              <div class="task-title">${esc(t.title)}</div>
              <div class="task-detail">${esc(t.detail)}</div>
            </div>
          </div>`).join("")}
        </section>`;
      }).join("")}
    </div>`;
  }

  function renderMercado() {
    const st = progressStats();
    const g = gates();
    const tabs = [
      ["comp", "Competencia", `${st.visited}/5`],
      ["precios", "Precios", `${st.pricesComplete}/3`],
      ["clientes", "Clientes", `${st.interviews}/15`],
      ["piloto", "Piloto", `${st.pilot}/10`]
    ];
    return `<div class="view-head">
      <div><h1>Mercado</h1><p>Lo que tienes que averiguar en la calle, sin adivinar. Cada visita y cada entrevista te acercan.</p></div>
    </div>

    <div class="summary-grid" style="margin-bottom:16px">
      ${summaryCard("Competidores visitados", `${st.visited}/5`, "Visita y pregunta como cliente", st.compPct, C.teal)}
      ${summaryCard("Precios con 3 fuentes", `${st.pricesComplete}/3`, "Tres talleres por servicio", st.pricePct, C.amber)}
      ${summaryCard("Entrevistas", `${st.interviews}/15`, "Dueños de moto reales", st.interviewPct, "#8b5cf6")}
      ${summaryCard("Servicios del piloto", `${st.pilot}/10`, "Cobra y registra", st.pilotPct, C.green)}
    </div>

    ${!g.market && !g.pilot ? `<div class="callout" style="margin-bottom:14px"><b>Lo que falta:</b> ${!g.market ? "completa competencia, precios y entrevistas." : ""} ${!g.pilot ? "Después, haz el piloto de 10 servicios." : ""}</div>` : ""}
    ${g.market && g.pilot ? `<div class="callout teal" style="margin-bottom:14px"><b>Mercado y piloto listos.</b> Ya tienes evidencia para conversar con el banco.</div>` : ""}

    <div class="tabs" role="tablist">
      ${tabs.map(([id, label, count]) => `<button class="tab ${marketTab === id ? "active" : ""}" type="button" data-tab="${id}">${esc(label)} <span class="count">${count}</span></button>`).join("")}
    </div>

    ${marketTab === "comp" ? renderCompTab() : ""}
    ${marketTab === "precios" ? renderPriceTab() : ""}
    ${marketTab === "clientes" ? renderClientsTab() : ""}
    ${marketTab === "piloto" ? renderPilotTab() : ""}`;
  }

  function renderCompTab() {
    return `<div class="row between wrap" style="margin-bottom:10px">
      <p class="small muted" style="margin:0;max-width:680px">Toca un taller para abrirlo. Pregunta con una moto 150 cc: aceite y filtro, pastillas de freno y afinación. Anota tiempo, garantía y horario.</p>
      <button class="btn primary small" type="button" data-action="add-competitor">${IC.plus} Agregar competidor</button>
    </div>
    <div class="stack">
      ${state.competitors.map(c => {
        const open = c.visited || [c.priceOil, c.priceBrakes, c.priceTune, c.wait, c.warranty].some(v => v !== null && v !== "" && v !== undefined);
        return `<details class="comp-card" ${open ? "open" : ""}>
          <summary>
            <div style="min-width:0"><div class="comp-name">${esc(c.name || "Competidor sin nombre")}</div>
              <div class="comp-meta">${esc([c.brands, c.address].filter(Boolean).join(" · "))}</div></div>
            <span class="pill ${c.visited ? "ok" : "warn"}">${c.visited ? "Visitado" : "Pendiente"}</span>
          </summary>
          <div class="comp-body">
            <label class="checkline" style="margin:10px 0 12px"><input type="checkbox" data-visited="${esc(c.id)}" ${c.visited ? "checked" : ""}> Ya lo visité</label>
            <div class="field-grid">
              ${textField("Nombre", `competitors.${state.competitors.indexOf(c)}.name`, c.name)}
              ${textField("Marcas", `competitors.${state.competitors.indexOf(c)}.brands`, c.brands || "", "Suzuki, Bajaj, multimarca…")}
              ${textField("Dirección", `competitors.${state.competitors.indexOf(c)}.address`, c.address || "")}
              ${textField("Teléfono", `competitors.${state.competitors.indexOf(c)}.phone`, c.phone || "")}
            </div>
            <div class="field-grid three mt12">
              ${inputField("Aceite y filtro ($)", `competitors.${state.competitors.indexOf(c)}.priceOil`, c.priceOil, { min: "0", step: "0.5" })}
              ${inputField("Pastillas de freno ($)", `competitors.${state.competitors.indexOf(c)}.priceBrakes`, c.priceBrakes, { min: "0", step: "0.5" })}
              ${inputField("Afinación ($)", `competitors.${state.competitors.indexOf(c)}.priceTune`, c.priceTune, { min: "0", step: "0.5" })}
              ${inputField("Espera (días/horas)", `competitors.${state.competitors.indexOf(c)}.wait`, c.wait, { min: "0", step: "1", hint: "Ej.: 2 horas, 1 día" })}
              ${textField("Garantía", `competitors.${state.competitors.indexOf(c)}.warranty`, c.warranty || "", "Qué promete si algo falla")}
            </div>
            <div class="field mt12">${inputField("Notas", `competitors.${state.competitors.indexOf(c)}.notes`, c.notes || "", { textarea: true })}</div>
            <div class="row between wrap mt12">
              <span class="tiny muted">Anota la fecha de tu visita en las notas.</span>
              <button class="btn danger small" type="button" data-action="remove-competitor" data-id="${esc(c.id)}">${IC.trash} Quitar</button>
            </div>
          </div>
        </details>`;
      }).join("")}
    </div>`;
  }

  function renderPriceTab() {
    return `<p class="small muted" style="margin:0 0 12px">Tres fuentes distintas por servicio. La app calcula la mediana. No uses el precio de un solo taller como verdad.</p>
    <div class="stack">
      ${state.prices.map((p, idx) => {
        const median = priceMedian(p);
        const m = priceMargin(p);
        return `<div class="price-card">
          <div class="row between wrap">
            <div><b>${esc(p.name)}</b><div class="tiny muted">${esc(p.hint || "")}</div></div>
            <span class="pill ${median ? "teal" : "warn"}">${median ? "Mediana lista" : "Faltan fuentes"}</span>
          </div>
          <div class="price-sources">
            ${[0, 1, 2].map(i => `<div class="field"><label>Fuente ${i + 1} ($)</label>
              <input type="number" min="0" step="0.5" value="${esc((p.sources || [])[i] ?? "")}" data-price-source="${esc(p.id)}" data-idx="${i}" placeholder="Precio"></div>`).join("")}
          </div>
          <div class="price-result">
            <div><div class="tiny muted">Mediana del mercado</div><div class="big">${median ? money(median) : "—"}</div></div>
            <div class="field-grid" style="flex:1;min-width:240px">
              ${inputField("Tu precio ($)", `prices.${idx}.yourPrice`, p.yourPrice, { min: "0", step: "0.5" })}
              ${inputField("Tu costo ($)", `prices.${idx}.yourCost`, p.yourCost, { min: "0", step: "0.5" })}
            </div>
          </div>
          ${m ? `<div class="tiny" style="margin-top:8px;color:${m.amount >= 0 ? "#166534" : "#991b1b"}"><b>Margen: ${money(m.amount)} (${Math.round(m.pct)}%)</b> por servicio, sin contar costos fijos.</div>` : ""}
        </div>`;
      }).join("")}
    </div>`;
  }

  function renderClientsTab() {
    return `<div class="row between wrap" style="margin-bottom:10px">
      <p class="small muted" style="margin:0;max-width:680px">Pregunta por lo que hacen hoy, no por lo que “les gustaría”. No pidas datos personales sensibles.</p>
      <button class="btn primary small" type="button" data-action="add-interview">${IC.plus} Nueva entrevista</button>
    </div>
    ${state.interviews.length ? `<div class="card flush">
      ${state.interviews.map((it, idx) => `<div class="list-item" style="padding:13px 16px">
        <div>
          <div class="li-title">${esc(it.code || `E${idx + 1}`)} · ${esc(it.bike || "Moto")} ${it.use ? `· ${esc(it.use)}` : ""}</div>
          <div class="li-sub">${esc(it.currentShop || "Sin taller fijo")} · ${esc(it.frequency || "")} ${it.spend ? `· ${money(it.spend)}/mes` : ""}</div>
          ${it.pain ? `<div class="li-sub">“${esc(it.pain)}”</div>` : ""}
          <div class="task-meta">
            ${it.pickup === "Sí" ? `<span class="pill ok">Recogida/entrega</span>` : ""}
            ${it.restoration === "Sí" ? `<span class="pill teal">Restauración</span>` : ""}
          </div>
        </div>
        <button class="btn danger small" type="button" data-action="remove-interview" data-id="${esc(it.id)}" aria-label="Quitar entrevista">${IC.trash}</button>
      </div>`).join("")}
    </div>` : `<div class="empty">Todavía no hay entrevistas. Empieza con 3 dueños de moto que conozcas.</div>`}`;
  }

  function renderPilotTab() {
    return `<div class="row between wrap" style="margin-bottom:10px">
      <p class="small muted" style="margin:0;max-width:680px">Cobra aunque sea precio de lanzamiento. Registra cada servicio; mide satisfacción, recompra y margen.</p>
      <button class="btn primary small" type="button" data-action="add-pilot">${IC.plus} Nuevo servicio</button>
    </div>
    ${state.pilot.length ? `<div class="card flush">
      ${state.pilot.map((it, idx) => `<div class="list-item" style="padding:13px 16px">
        <div>
          <div class="li-title">${esc(it.service || "Servicio")} · ${money(it.price)}</div>
          <div class="li-sub">${esc(it.date || "")} · ${esc(it.client || `C${idx + 1}`)} · costo ${money(it.cost)} ${it.hours ? `· ${num(it.hours, 1)} h` : ""}</div>
          <div class="task-meta">
            ${it.satisfied === "Sí" ? `<span class="pill ok">Satisfecho</span>` : ""}
            ${it.wouldReturn === "Sí" ? `<span class="pill teal">Volvería</span>` : ""}
          </div>
        </div>
        <button class="btn danger small" type="button" data-action="remove-pilot" data-id="${esc(it.id)}" aria-label="Quitar servicio">${IC.trash}</button>
      </div>`).join("")}
    </div>` : `<div class="empty">Todavía no hay servicios del piloto. Registra el primero cuando cobres.</div>`}`;
  }

  // ---------- numbers ----------
  function renderNumbersView() {
    const a = state.assumptions;
    return `<div class="view-head">
      <div><h1>Números</h1><p>Mueve los controles y mira qué pasa con tu taller. Los números son hipótesis hasta que los reemplaces con datos reales.</p></div>
    </div>

    <section class="card">
      <div class="card-head">
        <div><h2 class="card-title">Simulador</h2><p class="card-sub">Toca y desliza. El dashboard se actualiza al instante.</p></div>
        <span class="pill" data-sim-pill>${state.assumptions.services} servicios/mes</span>
      </div>
      <div class="sim-grid">
        ${slider("assumptions.services", "Servicios al mes", a.services, 10, 100, 1, sliderText("assumptions.services", a.services))}
        ${slider("assumptions.ticket", "Ticket promedio", a.ticket, 10, 60, 1, sliderText("assumptions.ticket", a.ticket))}
        ${slider("assumptions.variableCost", "Costo de repuestos por servicio", a.variableCost, 0, 30, 0.5, sliderText("assumptions.variableCost", a.variableCost))}
        ${slider("assumptions.restorations", "Restauraciones al mes", a.restorations, 0, 2, 0.1, sliderText("assumptions.restorations", a.restorations))}
        ${slider("assumptions.ownerDraw", "Tu sueldo mensual", a.ownerDraw, 0, 800, 50, sliderText("assumptions.ownerDraw", a.ownerDraw))}
      </div>
    </section>

    <div id="numbersDashboard" class="mt16">${renderNumbersDashboard(compute())}</div>

    <details class="card more mt16">
      <summary><span>Ajustar más</span><span class="tiny muted">Crédito, inversión, costos fijos y apoyo</span></summary>
      <div class="more-body">
        <h3>Crédito</h3>
        <div class="field-grid three">
          ${inputField("Monto del crédito ($)", "assumptions.loan", a.loan, { min: "0", step: "100" })}
          ${inputField("Tasa efectiva anual (%)", "assumptions.annualRate", a.annualRate, { min: "0", step: "0.01", percent: true, hint: "CONAFIPS joven: hasta 13,5%. BanEcuador: ~18,39%." })}
          ${inputField("Plazo (meses)", "assumptions.termMonths", a.termMonths, { min: "1", step: "1" })}
        </div>
        <h3>Inversión</h3>
        <div class="field-grid three">
          ${inputField("Herramientas ($)", "assumptions.tools", a.tools, { min: "0", step: "50" })}
          ${inputField("Adecuación ($)", "assumptions.adaptation", a.adaptation, { min: "0", step: "50" })}
          ${inputField("Permisos ($)", "assumptions.permits", a.permits, { min: "0", step: "10" })}
          ${inputField("Inventario inicial ($)", "assumptions.inventory", a.inventory, { min: "0", step: "50" })}
          ${inputField("Capital de trabajo ($)", "assumptions.workingCapital", a.workingCapital, { min: "0", step: "50" })}
          ${inputField("Aporte propio ($)", "assumptions.ownCapital", a.ownCapital, { min: "0", step: "50" })}
        </div>
        <h3>Operación</h3>
        <div class="field-grid three">
          ${inputField("Margen por restauración ($)", "assumptions.restorationMargin", a.restorationMargin, { min: "0", step: "10" })}
          ${inputField("Apoyo familiar mensual ($)", "assumptions.supportMonthly", a.supportMonthly, { min: "0", step: "50", hint: "Es dinero personal, no entra a la caja del negocio." })}
          ${inputField("Meses de apoyo familiar", "assumptions.supportMonths", a.supportMonths, { min: "0", max: "12", step: "1", hint: "Desde el mes siguiente, el negocio paga tu sueldo." })}
        </div>
        <h3>Costos fijos mensuales</h3>
        <div class="field-grid three">
          ${MT.FIXED_COST_LABELS.map(([key, label]) => inputField(label + " ($)", `assumptions.fixedCosts.${key}`, a.fixedCosts[key], { min: "0", step: "5" })).join("")}
        </div>
        <div class="row between wrap mt16">
          <span class="tiny muted">Los valores base salen del plan. Cámbialos con tus cotizaciones reales.</span>
          <button class="btn ghost small" type="button" data-action="reset-assumptions">Restablecer base</button>
        </div>
      </div>
    </details>`;
  }

  function renderNumbersDashboard(m) {
    const toneCoverage = m.coverage >= 100 ? "good" : m.coverage >= 80 ? "warn" : "bad";
    const toneFlow = m.net4 >= 0 ? "good" : "bad";
    const toneCash = m.cash12 >= 0 ? "good" : "bad";
    const toneGap = m.gap <= 0 ? "good" : "warn";
    const rec = recommendationText(m);
    return `<div class="kpi-top">
      <div class="card"><h3 class="card-title">Cobertura del equilibrio</h3><p class="card-sub">Servicios planeados ÷ servicios de equilibrio.</p>${CH.coverageGauge(m.coverage)}</div>
      <div class="card"><h3 class="card-title">Flujo mensual</h3><p class="card-sub">Después de costos, crédito y tu sueldo (mes 4 en adelante).</p>${CH.flowGauge(m.net4)}</div>
    </div>

    <div class="kpi-grid">
      ${kpiCard("Caja al mes 12", money(m.cash12), "Inicio + 12 meses", toneCash)}
      ${kpiCard("Punto de equilibrio", m.beWithRest ? num(m.beWithRest, 1) : "—", "Servicios/mes con 0,5 restauración", "")}
      ${kpiCard("Cuota del crédito", money(m.loanPayment), "Mensual, según tasa y plazo", "")}
      ${kpiCard("Colchón vs 20%", m.gap <= 0 ? "Alcanza" : money(m.gap) + " faltan", `Colchón actual: ${money(m.buffer)}`, toneGap)}
    </div>

    <div class="dash-grid mt16">
      <section class="card">
        <div class="card-head"><div><h2 class="card-title">¿A dónde se va la inversión?</h2><p class="card-sub">Total: ${money(m.investment)}</p></div></div>
        ${CH.donut(m.investmentSegments, money(m.investment), "Inversión")}
      </section>
      <section class="card">
        <div class="card-head"><div><h2 class="card-title">¿A dónde se va la plata cada mes?</h2><p class="card-sub">Gastos: ${money(m.monthlyCosts)}</p></div></div>
        ${CH.donut(m.costSegments, money(m.monthlyCosts), "Gastos")}
        ${m.deficit > 0 ? `<div class="tiny" style="color:#991b1b;margin-top:8px"><b>Falta cubrir ${money(m.deficit)}</b> este mes con estos supuestos.</div>` : `<div class="tiny" style="color:#166534;margin-top:8px"><b>Quedan ${money(m.surplus)}</b> después de todo.</div>`}
      </section>
      <section class="card">
        <div class="card-head"><div><h2 class="card-title">Escenarios</h2><p class="card-sub">Flujo mensual desde el mes 4.</p></div></div>
        ${CH.scenarioBars(m.scenarios.map(s => ({ label: s.label, value: s.net })))}
        <div class="mini-note">Verde: te queda dinero. Rojo: falta cubrir. El escenario Base es tu plan actual.</div>
      </section>
      <section class="card">
        <div class="card-head"><div><h2 class="card-title">Caja mes a mes</h2><p class="card-sub">Si la línea se acerca a cero, cuidado.</p></div></div>
        ${CH.cashLine([m.cash0, ...m.cashByMonth])}
        <div class="mini-note">Empieza con ${money(m.cash0)} de caja. Al mes 12: ${money(m.cash12)}.</div>
      </section>
    </div>

    <section class="card mt16">
      <div class="card-head"><div><h2 class="card-title">¿Qué significa?</h2><p class="card-sub">En palabras simples.</p></div></div>
      <div class="stack">
        <div class="callout ${m.coverage >= 100 ? "teal" : ""}"><b>${m.coverage >= 100 ? "Cubres el punto de equilibrio." : "Todavía no cubres el punto de equilibrio."}</b> Con ${num(m.services, 0)} servicios/mes y 0,5 restauraciones, necesitas ${m.beWithRest ? num(m.beWithRest, 1) : "—"} servicios/mes. ${m.coverage >= 100 ? "Estás por encima." : "Estás por debajo: sube servicios, ticket o margen."}</div>
        <div class="callout ${m.net4 >= 0 ? "teal" : "red"}"><b>${m.net4 >= 0 ? "Tu flujo mensual alcanza." : "Tu flujo mensual no alcanza."}</b> Después de costos, crédito y sueldo, ${m.net4 >= 0 ? `te quedan ${money(m.net4)}` : `te faltan ${money(Math.abs(m.net4))}`} al mes desde el mes 4.</div>
        <div class="callout ${m.gap <= 0 ? "teal" : ""}"><b>${m.gap <= 0 ? "Tienes colchón para imprevistos." : "Te falta colchón."}</b> Se recomienda un 20% de contingencia (${money(m.contingency)}). Tu colchón actual es ${money(m.buffer)}; ${m.gap <= 0 ? "alcanza." : `faltan ${money(m.gap)}.`}</div>
        ${rec}
      </div>
    </section>`;
  }

  function recommendationText(m) {
    const items = [];
    if (m.coverage < 80) {
      items.push(`Tu meta inmediata es subir a ${m.beWithRest ? Math.ceil(m.beWithRest) : "más"} servicios/mes o mejorar el ticket.`);
    } else if (m.coverage < 100) {
      items.push("Estás cerca del equilibrio. Prueba subir 3–5 servicios/mes o un ticket un poco mejor.");
    }
    if (m.net4 < 0 && m.coverage >= 100) {
      items.push("Cubres gastos, pero tu sueldo mensual aún no: revisa el sueldo, los costos fijos o el ticket.");
    }
    if (m.gap > 0) {
      items.push("Antes de pedir el crédito, resuelve el colchón: reduce alcance o aumenta el aporte propio.");
    }
    if (m.cash12 < 0) {
      items.push("La caja no aguanta 12 meses con estos números. No pidas el crédito todavía.");
    }
    if (m.net4 >= 0 && m.coverage >= 100 && m.gap <= 0) {
      items.push("Con estos números, el taller cubre crédito, sueldo y colchón. Sigue midiendo y no bajes la guardia.");
    }
    if (!items.length) {
      items.push("Sigue midiendo: el dashboard cambia con cada servicio y cada precio que registres.");
    }
    return `<div class="callout teal"><b>Recomendación:</b> ${items.map(esc).join(" ")}</div>`;
  }

  function refreshNumbers() {
    const m = compute();
    const dash = $("#numbersDashboard");
    if (dash) dash.innerHTML = renderNumbersDashboard(m);
    updateSliderLabels();
    const simPill = $("[data-sim-pill]");
    if (simPill) simPill.textContent = `${Math.round(n(state.assumptions.services))} servicios/mes`;
  }

  // ---------- aprender ----------
  function renderAprender() {
    const t = trainingStats();
    const statusLabels = ["No iniciado", "En curso", "Hecho"];
    return `<div class="view-head">
      <div><h1>Aprender</h1><p>Lo que necesitas saber para cobrar bien, no para llenar un examen. Marca tu avance.</p></div>
    </div>

    <section class="card">
      <div class="card-head">
        <div><h2 class="card-title">Tu capacitación</h2><p class="card-sub">Electricidad e inyección son la prioridad. Con un mentor, 1–2 meses.</p></div>
        <div style="text-align:center">${CH.ring(t.progress, 58, C.teal)}<div class="tiny muted">${t.doneHours}/${t.totalHours} h</div></div>
      </div>
      <div class="card-sub" style="margin-bottom:8px">${t.done} de ${t.total} módulos hechos · ${t.started} en curso</div>
      ${state.training.map(item => `<div class="module">
        <div class="module-icon">${String(state.training.indexOf(item) + 1).padStart(2, "0")}</div>
        <div class="module-main"><div class="module-title">${esc(item.title)}</div><div class="module-sub">${esc(item.detail)} · ${item.hours} h</div></div>
        <button class="status-btn s${item.status}" type="button" data-action="cycle-training" data-id="${esc(item.id)}" title="Toca para cambiar el estado">${statusLabels[item.status]}</button>
      </div>`).join("")}
    </section>

    <h2 class="section-label">Conceptos clave</h2>
    <div class="grid three">
      ${MT.CONCEPTS.map(c => `<div class="concept"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></div>`).join("")}
    </div>

    <section class="card mt16" style="background:linear-gradient(145deg,#f0fdfa,#fff)">
      <div class="card-head"><div><h2 class="card-title">La guía completa</h2><p class="card-sub">El plan base en español simple; también puedes descargar el PDF y el Excel.</p></div>
        <button class="btn soft" type="button" data-view="guia">${IC.book} Abrir guía</button></div>
    </section>`;
  }

  // ---------- negocio ----------
  function nameWarning(name) {
    const s = String(name || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (s.includes("servicio motorizado andres")) return "Ese nombre ya existe en La Libertad: es un competidor con Suzuki autorizado. Mejor elige otro.";
    if (/(suzuki|bajaj|honda|yamaha|kawasaki)/.test(s)) return "No uses marcas de motos en el nombre: podría confundir y no estás autorizado por ellas.";
    return "";
  }

  function renderNegocio() {
    const p = state.profile;
    const warning = nameWarning(p.businessName);
    return `<div class="view-head">
      <div><h1>Mi negocio</h1><p>Tu taller, tu nombre, tus reglas. Puedes cambiar todo cuando quieras.</p></div>
    </div>

    <section class="profile-hero">
      <div class="avatar">${esc(initials(p.ownerName))}</div>
      <div style="min-width:0"><h2>${esc(p.businessName || "Mi taller")}</h2><p>${esc(p.city || "La Libertad")} · ${esc(p.stage || "Validando")} · ${esc(p.businessType || "Taller de motos")}</p></div>
    </section>

    <section class="card mt16">
      <div class="card-head"><div><h2 class="card-title">Tu ficha</h2><p class="card-sub">Esto es lo que verás en el encabezado y en el plan.</p></div></div>
      <div class="field-grid">
        ${textField("Tu nombre", "profile.ownerName", p.ownerName, "Solo para saludarte.")}
        ${textField("Nombre del taller", "profile.businessName", p.businessName, "Debe ser distinto de “Servicio Motorizado Andrés”.")}
        ${textField("Ciudad", "profile.city", p.city)}
        <div class="field"><label>Etapa</label><select data-model="profile.stage">
          ${["Solo idea", "Validando", "Abriendo", "Vendiendo"].map(st => `<option ${p.stage === st ? "selected" : ""}>${st}</option>`).join("")}
        </select></div>
        ${textField("Oficio", "profile.businessType", p.businessType, "La ruta está armada para un taller de motos; si cambias de oficio, ajusta los servicios y precios.")}
      </div>
      ${warning ? `<div class="callout red mt12"><b>Revisa el nombre.</b> ${esc(warning)}</div>` : ""}
    </section>

    <section class="card mt16">
      <div class="card-head"><div><h2 class="card-title">Tu idea en una frase</h2><p class="card-sub">Si no puedes explicarlo simple, todavía no está listo.</p></div></div>
      <div class="field-grid">
        ${inputField("¿Qué vendes exactamente?", "idea.what", state.idea.what, { type: "text", step: "", textarea: true })}
        ${inputField("¿A quién?", "idea.who", state.idea.who, { type: "text", step: "", textarea: true })}
        ${inputField("¿Por qué te comprarían a ti?", "idea.why", state.idea.why, { type: "text", step: "", textarea: true })}
        ${inputField("¿Cómo sabes que funcionó?", "idea.how", state.idea.how, { type: "text", step: "", textarea: true })}
      </div>
    </section>

    <section class="card mt16">
      <div class="card-head"><div><h2 class="card-title">¿Sin nombre? Ideas</h2><p class="card-sub">Toca “Usar” y luego cámbialo si quieres. Verifica Google, Facebook y SRI antes de imprimir.</p></div></div>
      <div class="stack">
        ${MT.NAME_IDEAS.map(idea => {
          const active = (p.businessName || "").trim().toLowerCase() === idea.name.toLowerCase();
          return `<div class="name-card ${active ? "active" : ""}">
            <div><b>${esc(idea.name)}</b><p>${esc(idea.why)}</p></div>
            <button class="btn small ${active ? "soft" : "ghost"}" type="button" data-action="use-name" data-name="${esc(idea.name)}">${active ? "En uso" : "Usar"}</button>
          </div>`;
        }).join("")}
      </div>
    </section>

    <section class="card mt16">
      <div class="card-head"><div><h2 class="card-title">Tus datos</h2><p class="card-sub">Todo se guarda en este dispositivo. Puedes exportarlo o importarlo.</p></div></div>
      <div class="data-actions">
        <button class="btn" type="button" data-action="export">${IC.down} Exportar datos</button>
        <button class="btn" type="button" data-action="import">Importar datos</button>
        <button class="btn danger" type="button" data-action="reset">Reiniciar todo</button>
      </div>
      <p class="privacy mt16">Nada de lo que escribes se envía a internet. No hay cuentas ni servidores. Si borras los datos del navegador, se pierde tu avance; exporta una copia de vez en cuando.</p>
    </section>`;
  }

  // ---------- guía ----------
  function renderGuia() {
    return `<div class="view-head">
      <div><h1>Guía del plan</h1><p>El plan base en lenguaje simple. Si quieres el detalle, descarga el PDF o el Excel.</p></div>
    </div>

    <section class="card" style="background:linear-gradient(145deg,#f0fdfa,#fff)">
      <div class="card-head">
        <div><h2 class="card-title">Plan base: Taller de Motos La Libertad</h2><p class="card-sub">El PDF incluye el plan completo; el Excel tiene el modelo y las plantillas.</p></div>
      </div>
      <div class="data-actions">
        <a class="btn primary" href="./plan.pdf" download>${IC.down} Descargar plan PDF</a>
        <a class="btn" href="./modelo.xlsx" download>${IC.down} Descargar modelo Excel</a>
      </div>
      <p class="tiny muted" style="margin:10px 0 0">El PDF y el Excel son la base de este tablero. La app actualiza los números y el avance con lo que tú escribas.</p>
    </section>

    <h2 class="section-label">El plan, en secciones</h2>
    <div>
      ${MT.GUIDE.map((sec, i) => `<details class="guide" ${i === 0 ? "open" : ""}>
        <summary>${esc(sec.t)}</summary>
        <div class="guide-body"><ul>${sec.b.map(b => `<li>${esc(b)}</li>`).join("")}</ul></div>
      </details>`).join("")}
    </div>

    <section class="card mt16">
      <div class="card-head"><div><h2 class="card-title">Fuentes</h2><p class="card-sub">Datos base del plan.</p></div></div>
      <ul class="small" style="margin:0;padding-left:18px;line-height:1.7">
        <li><a href="https://delegaciones.cne.gob.ec/el-canton-la-libertad-elegira-a-9-concejales-divididos-en-2-circunscripciones-electorales-en-las-elecciones-2027/" target="_blank" rel="noopener">CNE — La Libertad: 112.247 habitantes (Censo 2022)</a></li>
        <li><a href="https://www.cinae.org.ec/wp-content/uploads/2026/02/Parque_autmotor_dic25.pdf" target="_blank" rel="noopener">CINAE — Santa Elena: 22.789 motocicletas (dic-2025)</a></li>
        <li><a href="https://ecuadornegocios.com/info/servicio-motorizado-andres-5954DC1082999CE5" target="_blank" rel="noopener">Ecuador Negocios — competidor “Servicio Motorizado Andrés”</a></li>
        <li><a href="https://nelsonojeda78.github.io/brujula-negocio/" target="_blank" rel="noopener">Brújula de Negocio — categoría Oficios, reparación y mantenimiento</a></li>
      </ul>
    </section>`;
  }

  // ---------- onboarding ----------
  function renderOnboarding() {
    const p = state.profile;
    openModal(`<div class="onboard">
      <div class="onboard-icon">${IC.book}</div>
      <h2>Vamos a armar tu taller</h2>
      <p>Este es tu tablero, no una tarea del colegio. Puedes cambiar el nombre, la ciudad y los números cuando quieras. Nada se envía a internet.</p>
      <form data-form="onboarding">
        <div class="field-grid">
          <div class="field"><label>¿Cómo te llamas?</label><input type="text" name="ownerName" value="${esc(p.ownerName)}" placeholder="Tu nombre"></div>
          <div class="field"><label>Nombre de tu taller</label><input type="text" name="businessName" value="${esc(p.businessName || "Mi taller")}" placeholder="Mi taller"></div>
          <div class="field"><label>Ciudad</label><input type="text" name="city" value="${esc(p.city || "La Libertad")}" placeholder="La Libertad"></div>
          <div class="field"><label>¿En qué etapa estás?</label><select name="stage">
            ${["Solo idea", "Validando", "Abriendo", "Vendiendo"].map(st => `<option ${p.stage === st ? "selected" : ""}>${st}</option>`).join("")}
          </select></div>
        </div>
        <div class="callout mt16">Evita el nombre “Servicio Motorizado Andrés”: ya existe un taller con ese nombre en La Libertad. En <b>Mi negocio</b> tienes ideas si quieres cambiarlo.</div>
        <div class="row between wrap mt16">
          <button class="btn primary" type="submit">${IC.check} Empezar</button>
          <button class="btn ghost" type="button" data-action="skip-onboarding">Después</button>
        </div>
      </form>
    </div>`, false);
  }

  // ---------- modal forms ----------
  function renderAddInterview() {
    openModal(`${modalHead("Nueva entrevista", "15 dueños de moto. Pregunta por lo que hacen hoy, no por intenciones vagas.")}
      <form data-form="interview">
        <div class="field-grid">
          <div class="field"><label>Código (opcional)</label><input type="text" name="code" placeholder="E1"></div>
          <div class="field"><label>Tipo de moto</label><input type="text" name="bike" placeholder="Ej.: 150 cc, Honda"></div>
          <div class="field"><label>Uso principal</label><select name="use">
            <option>Personal</option><option>Trabajo / delivery</option><option>Mototaxi</option><option>Turismo</option><option>Otro</option>
          </select></div>
          <div class="field"><label>¿Dónde lleva su moto hoy?</label><input type="text" name="currentShop" placeholder="Taller, concesionario, no tiene"></div>
          <div class="field"><label>Frecuencia de servicio</label><select name="frequency">
            <option>Semanal</option><option>Quincenal</option><option>Mensual</option><option>Cuando falla</option><option>No sabe</option>
          </select></div>
          <div class="field"><label>Gasto mensual ($)</label><input type="number" name="spend" min="0" step="1" placeholder="0"></div>
          <div class="field"><label>¿Le molesta algo de su taller actual?</label><input type="text" name="pain" placeholder="Demora, precio, trato, distancia…"></div>
          <div class="field"><label>¿Usaría recogida/entrega?</label><select name="pickup"><option>Sí</option><option>No</option><option>Tal vez</option></select></div>
          <div class="field"><label>¿Le interesa restauración?</label><select name="restoration"><option>Sí</option><option>No</option><option>Tal vez</option></select></div>
          <div class="field"><label>Notas</label><input type="text" name="notes"></div>
        </div>
        <div class="modal-foot">
          <button class="btn ghost" type="button" data-action="close-modal">Cancelar</button>
          <button class="btn primary" type="submit">Guardar entrevista</button>
        </div>
      </form>`);
  }

  function renderAddPilot() {
    openModal(`${modalHead("Nuevo servicio del piloto", "Cobra aunque sea precio de lanzamiento. Registra el resultado real.")}
      <form data-form="pilot">
        <div class="field-grid">
          <div class="field"><label>Fecha</label><input type="date" name="date" value="${todayISO()}"></div>
          <div class="field"><label>Cliente (código)</label><input type="text" name="client" placeholder="C1"></div>
          <div class="field"><label>Servicio</label><input type="text" name="service" placeholder="Cambio de aceite, frenos…"></div>
          <div class="field"><label>Precio cobrado ($)</label><input type="number" name="price" min="0" step="0.5"></div>
          <div class="field"><label>Costo del repuesto ($)</label><input type="number" name="cost" min="0" step="0.5"></div>
          <div class="field"><label>Tiempo (horas)</label><input type="number" name="hours" min="0" step="0.5"></div>
          <div class="field"><label>¿Satisfecho?</label><select name="satisfied"><option>Sí</option><option>No</option></select></div>
          <div class="field"><label>¿Volvería?</label><select name="wouldReturn"><option>Sí</option><option>No</option><option>Tal vez</option></select></div>
          <div class="field"><label>Observaciones</label><input type="text" name="notes"></div>
        </div>
        <div class="modal-foot">
          <button class="btn ghost" type="button" data-action="close-modal">Cancelar</button>
          <button class="btn primary" type="submit">Guardar servicio</button>
        </div>
      </form>`);
  }

  // ---------- render core ----------
  function render() {
    const h = $("#viewRoot").innerHTML;
    const map = { hoy: renderHoy, ruta: renderRuta, mercado: renderMercado, numeros: renderNumbersView, aprender: renderAprender, negocio: renderNegocio, guia: renderGuia };
    $("#viewRoot").innerHTML = (map[currentView] || renderHoy)();
    $("#crumbTitle").textContent = state.profile.businessName || "Mi taller";
    $("#topProfile").textContent = initials(state.profile.ownerName);
    $("#topProfile").title = state.profile.businessName || "Mi negocio";
    $$(".nav-item[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === currentView));
    $$(".bnav-item[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === currentView));
    if (currentView === "numeros") updateSliderLabels();
  }

  function setView(view) {
    if (!VIEW_TITLES[view]) return;
    currentView = view;
    closeModal();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- actions ----------
  function cycleTraining(id) {
    const item = state.training.find(t => t.id === id);
    if (!item) return;
    item.status = (item.status + 1) % 3;
    saveState();
    render();
  }

  function toggleTask(id) {
    const t = state.tasks.find(x => x.id === id);
    if (!t) return;
    t.done = !t.done;
    saveState();
    render();
  }

  function removeFrom(list, id) {
    const idx = state[list].findIndex(x => x.id === id);
    if (idx >= 0) {
      state[list].splice(idx, 1);
      saveState();
      render();
    }
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mi-taller-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast("Datos exportados");
  }

  function handleAction(action, el) {
    if (action === "close-modal") {
      closeModal();
      return;
    }
    if (action === "skip-onboarding") {
      state.profile.onboarded = true;
      saveState();
      closeModal();
      render();
      return;
    }
    if (action === "toggle-task") {
      toggleTask(el.dataset.id);
      return;
    }
    if (action === "cycle-training") {
      cycleTraining(el.dataset.id);
      return;
    }
    if (action === "add-competitor") {
      state.competitors.push({ id: uid("cp"), name: "Nuevo competidor", address: "", phone: "", brands: "", notes: "", visited: false, priceOil: null, priceBrakes: null, priceTune: null, wait: null, warranty: "" });
      saveState();
      render();
      return;
    }
    if (action === "remove-competitor") {
      if (confirm("¿Quitar este competidor?")) removeFrom("competitors", el.dataset.id);
      return;
    }
    if (action === "add-interview") {
      renderAddInterview();
      return;
    }
    if (action === "add-pilot") {
      renderAddPilot();
      return;
    }
    if (action === "remove-interview") {
      if (confirm("¿Quitar esta entrevista?")) removeFrom("interviews", el.dataset.id);
      return;
    }
    if (action === "remove-pilot") {
      if (confirm("¿Quitar este servicio del piloto?")) removeFrom("pilot", el.dataset.id);
      return;
    }
    if (action === "use-name") {
      state.profile.businessName = el.dataset.name;
      saveState();
      render();
      toast("Nombre actualizado. Puedes cambiarlo cuando quieras.");
      return;
    }
    if (action === "export") {
      exportData();
      return;
    }
    if (action === "import") {
      $("#fileImport").click();
      return;
    }
    if (action === "reset") {
      if (!confirm("Esto borra todos tus datos de este dispositivo. ¿Seguro?")) return;
      localStorage.removeItem(STORE);
      state = defaultState();
      render();
      renderOnboarding();
      return;
    }
    if (action === "reset-assumptions") {
      state.assumptions = defaultState().assumptions;
      saveState();
      render();
      toast("Números restablecidos al plan base");
      return;
    }
  }

  // ---------- events ----------
  document.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-view]");
    if (nav) {
      e.preventDefault();
      setView(nav.dataset.view);
      return;
    }
    const tab = e.target.closest("[data-tab]");
    if (tab) {
      marketTab = tab.dataset.tab;
      render();
      return;
    }
    const actionEl = e.target.closest("[data-action]");
    if (actionEl) {
      e.preventDefault();
      handleAction(actionEl.dataset.action, actionEl);
      return;
    }
    if (e.target.matches("[data-modal-close]") && e.target.dataset.modalClose === "1") {
      closeModal();
    }
  });

  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.matches("[data-task]")) {
      toggleTask(el.dataset.task);
      return;
    }
    if (el.matches("[data-visited]")) {
      const c = state.competitors.find(x => x.id === el.dataset.visited);
      if (c) { c.visited = el.checked; saveState(); render(); }
      return;
    }
    if (el.matches("[data-price-source]")) {
      const p = state.prices.find(x => x.id === el.dataset.priceSource);
      if (p) {
        const idx = Number(el.dataset.idx);
        p.sources = p.sources || [null, null, null];
        p.sources[idx] = el.value === "" ? null : n(el.value);
        saveState();
        render();
      }
      return;
    }
    if (el.matches("[data-model]")) {
      let value = el.type === "number" || el.type === "range" ? n(el.value) : el.value;
      if (el.dataset.percent === "1") value = n(el.value) / 100;
      setPath(state, el.dataset.model, value);
      saveState();
      if (currentView === "numeros") refreshNumbers();
      else render();
      return;
    }
    if (el.matches("[data-training-status]")) {
      const item = state.training.find(t => t.id === el.dataset.trainingStatus);
      if (item) { item.status = Number(el.value); saveState(); render(); }
    }
  });

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.matches("input[type=range][data-model]")) {
      setPath(state, el.dataset.model, n(el.value));
      saveState();
      if (currentView === "numeros") refreshNumbers();
    }
  });

  document.addEventListener("submit", (e) => {
    const form = e.target.closest("form[data-form]");
    if (!form) return;
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const kind = form.dataset.form;

    if (kind === "onboarding") {
      state.profile.ownerName = String(data.ownerName || "").trim();
      state.profile.businessName = String(data.businessName || "").trim() || "Mi taller";
      state.profile.city = String(data.city || "").trim() || "La Libertad";
      state.profile.stage = data.stage || "Validando";
      state.profile.onboarded = true;
      saveState();
      closeModal();
      render();
      toast("Listo. Tu taller ya tiene nombre.");
      return;
    }

    if (kind === "interview") {
      state.interviews.push({
        id: uid("e"),
        code: String(data.code || "").trim() || `E${state.interviews.length + 1}`,
        bike: String(data.bike || "").trim(),
        use: data.use || "",
        currentShop: String(data.currentShop || "").trim(),
        frequency: data.frequency || "",
        spend: data.spend ? n(data.spend) : null,
        pain: String(data.pain || "").trim(),
        pickup: data.pickup || "Tal vez",
        restoration: data.restoration || "Tal vez",
        notes: String(data.notes || "").trim()
      });
      saveState();
      marketTab = "clientes";
      closeModal();
      render();
      toast("Entrevista guardada");
      return;
    }

    if (kind === "pilot") {
      state.pilot.push({
        id: uid("s"),
        date: data.date || todayISO(),
        client: String(data.client || "").trim() || `C${state.pilot.length + 1}`,
        service: String(data.service || "").trim(),
        price: data.price ? n(data.price) : 0,
        cost: data.cost ? n(data.cost) : 0,
        hours: data.hours ? n(data.hours) : 0,
        satisfied: data.satisfied || "No",
        wouldReturn: data.wouldReturn || "No",
        notes: String(data.notes || "").trim()
      });
      saveState();
      marketTab = "piloto";
      closeModal();
      render();
      toast("Servicio guardado en el piloto");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("#modalRoot").innerHTML) {
      const backdrop = $("#modalRoot .modal-backdrop");
      if (backdrop && backdrop.dataset.modalClose === "1") closeModal();
    }
  });

  $("#fileImport").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        state = normalizeState(imported);
        saveState();
        closeModal();
        render();
        if (!state.profile.onboarded) renderOnboarding();
        toast("Datos importados");
      } catch (err) {
        toast("El archivo no parece ser una copia de Mi Taller");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  $("#topGuide").addEventListener("click", () => setView("guia"));
  $("#topProfile").addEventListener("click", () => setView("negocio"));

  // service worker
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(err => console.warn("SW", err));
    });
  }

  // boot
  state = loadState();
  render();
  if (!state.profile.onboarded) setTimeout(renderOnboarding, 180);
})();
