(() => {
  "use strict";

  let W = 820, H = 460;
  let PAD = { l: 48, r: 20, t: 24, b: 38 };

  function fit(width) {
    W = Math.max(300, Math.min(940, Math.round(width || 820)));
    H = Math.round(Math.min(470, Math.max(270, W * 0.58)));
    PAD = W < 520 ? { l: 34, r: 10, t: 16, b: 28 } : { l: 48, r: 20, t: 24, b: 38 };
  }
  const Y_MIN = -15, Y_MAX = 12;
  const F_MIN = 20, F_MAX = 20000;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const HINT = coarse ? "Toca la curva para leerla" : "Pasa el cursor por la curva";

  const $ = (s, r = document) => r.querySelector(s);
  const fmt = (v) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}`;

  const dialog = $("#sala");
  const body = $("#sala-body");
  const galleries = {
    "in-ear": $("#gallery-in-ear"),
    "over-ear": $("#gallery-over-ear"),
  };

  let collection = null;
  let curves = null;
  let byId = new Map();
  let groups = new Map();

  const state = { id: null, target: null, compare: null };

  const x = (f) => PAD.l + (Math.log10(f) - Math.log10(F_MIN)) / (Math.log10(F_MAX) - Math.log10(F_MIN)) * (W - PAD.l - PAD.r);
  const y = (db) => PAD.t + (Y_MAX - db) / (Y_MAX - Y_MIN) * (H - PAD.t - PAD.b);

  function path(points) {
    return points.map(([f, db], i) => `${i ? "L" : "M"}${x(f).toFixed(1)} ${y(db).toFixed(1)}`).join(" ");
  }

  function plateSvg(item, curve, target) {
    // A cropped, painterly version of the same curve used inside the plate.
    // Each plate auto-scales to its own curve so the shape fills the frame.
    const w = 100, h = 100;
    const px = (f) => (Math.log10(f) - Math.log10(F_MIN)) / (Math.log10(F_MAX) - Math.log10(F_MIN)) * w;
    const pts = [...curve, ...target].filter(([f]) => f <= 16000);
    let lo = Math.min(...pts.map((p) => p[1]));
    let hi = Math.max(...pts.map((p) => p[1]));
    lo -= 2.5;
    hi += 2.5;
    if (hi - lo < 14) { const mid = (hi + lo) / 2; lo = mid - 7; hi = mid + 7; }
    const py = (db) => (hi - db) / (hi - lo) * h;
    const d = (pts) => pts.map(([f, db], i) => `${i ? "L" : "M"}${px(f).toFixed(2)} ${py(db).toFixed(2)}`).join(" ");
    const uid = item.id.replace(/[^a-z0-9]/gi, "");
    return `
      <svg class="plate-curve" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="fade-${uid}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0.72" stop-color="#fff"/>
            <stop offset="1" stop-color="#fff" stop-opacity="0"/>
          </linearGradient>
          <mask id="mask-${uid}"><rect width="${w}" height="${h}" fill="url(#fade-${uid})"/></mask>
        </defs>
        <g mask="url(#mask-${uid})">
          <path class="curve-wash" d="${d(curve)}" stroke="${item.ink}" stroke-width="13" opacity="0.12" fill="none" vector-effect="non-scaling-stroke"/>
          <path class="curve" d="${d(curve)}"/>
          <path class="target" d="${d(target)}"/>
        </g>
      </svg>`;
  }

  function renderPlate(item, index) {
    const curve = curves.models.find((m) => m.id === item.id);
    const target = curves.targets[item.target];
    const el = document.createElement("button");
    el.type = "button";
    el.className = "plate";
    el.style.setProperty("--ink", item.ink);
    el.style.setProperty("--w", item.wash);
    el.dataset.id = item.id;
    el.setAttribute("aria-label", `${item.brand} ${item.name}. Abrir curva y descripción.`);
    el.innerHTML = `
      <span class="plate-frame">
        <span class="plate-index">${String(index + 1).padStart(2, "0")}</span>
        ${plateSvg(item, curve.points, target.points)}
      </span>
      <span class="plate-text">
        <span class="plate-brand">${item.brand}</span>
        <span class="plate-name">${item.name}</span>
        <span class="plate-sig">${item.signature}</span>
      </span>`;
    el.addEventListener("click", () => open(item.id, true));
    return el;
  }

  function render() {
    for (const group of collection.groups) {
      const items = collection.items.filter((i) => i.group === group.id);
      groups.set(group.id, items);
      const wrap = galleries[group.id];
      items.forEach((item, i) => wrap.appendChild(renderPlate(item, i)));
    }
  }

  /* ————— chart ————— */

  const X_TICKS = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
  const Y_TICKS = [-12, -6, 0, 6, 12];

  function label(f) {
    if (f >= 1000) return `${f / 1000}k`;
    return String(f);
  }

  function chart(item) {
    const model = curves.models.find((m) => m.id === item.id);
    const tKey = state.target || item.target;
    const target = curves.targets[tKey];
    const second = state.compare ? curves.models.find((m) => m.id === state.compare) : null;
    const secondItem = second ? byId.get(second.id) : null;
    const labels = W < 520 ? new Set([20, 100, 1000, 20000]) : new Set([20, 100, 1000, 10000, 20000]);

    const uid = "clip" + item.id.replace(/[^a-z0-9]/gi, "");
    const grid = Y_TICKS.map((db) => `
      <line x1="${PAD.l}" x2="${W - PAD.r}" y1="${y(db)}" y2="${y(db)}" class="${db === 0 ? "zero" : ""}"/>
      <text class="chart-tick y" x="${PAD.l - 10}" y="${y(db) + 3.5}">${db > 0 ? "+" : ""}${db}</text>`).join("");

    const xg = X_TICKS.map((f) => `
      <line x1="${x(f)}" x2="${x(f)}" y1="${PAD.t}" y2="${H - PAD.b}"/>`).join("");
    const xl = X_TICKS.filter((f) => labels.has(f)).map((f) => `
      <text class="chart-tick" x="${x(f)}" y="${H - PAD.b + 18}" text-anchor="${f === F_MIN ? "start" : f === F_MAX ? "end" : "middle"}">${label(f)}${f === F_MAX ? "" : ""}</text>`).join("");

    const curvePath = path(model.points);
    const targetPath = path(target.points);

    const svg = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Curva de respuesta de ${item.brand} ${item.name} frente a ${target.label}">
        <defs><clipPath id="${uid}"><rect x="${PAD.l}" y="${PAD.t}" width="${W - PAD.l - PAD.r}" height="${H - PAD.t - PAD.b}"/></clipPath></defs>
        <g class="chart-grid">${grid}${xg}</g>
        ${xl}
        <g clip-path="url(#${uid})">
          <path class="chart-target" d="${targetPath}"/>
          ${second ? `<path class="chart-curve second" d="${path(second.points)}" stroke="${secondItem.ink}"/>` : ""}
          <path class="chart-curve" d="${curvePath}" stroke="${item.ink}" pathLength="1" ${reduce.matches ? "" : 'style="stroke-dasharray:1;stroke-dashoffset:1;animation:draw .95s cubic-bezier(.16,1,.3,1) forwards"'} />
        </g>
        <g class="cross-layer" opacity="0">
          <line class="chart-cross" y1="${PAD.t}" y2="${H - PAD.b}"/>
          <circle class="chart-dot" r="4"/>
          <circle class="chart-dot target-dot" r="3.2"/>
        </g>
        <rect class="hit" x="${PAD.l}" y="${PAD.t}" width="${W - PAD.l - PAD.r}" height="${H - PAD.t - PAD.b}" fill="transparent"/>
      </svg>`;

    const targetButtons = item.group === "in-ear" ? `
      <div class="target-picker" role="group" aria-label="Curva de referencia">
        ${["harman-ie", "super22"].map((k) => `
          <button type="button" data-target="${k}" aria-pressed="${tKey === k}">${curves.targets[k].label}</button>`).join("")}
      </div>` : `
      <p class="chart-norm">Referencia: ${target.label}</p>`;

    const others = groups.get(item.group).filter((i) => i.id !== item.id);
    const compare = `
      <label class="compare">Comparar con
        <select id="compare">
          <option value="">—</option>
          ${others.map((o) => `<option value="${o.id}" ${state.compare === o.id ? "selected" : ""}>${o.name}</option>`).join("")}
        </select>
      </label>`;

    const legend = `
      <div class="legend">
        <span><i style="border-top-color:${item.ink}"></i>${item.name}</span>
        ${secondItem ? `<span class="second"><i style="border-top-color:${secondItem.ink}"></i>${secondItem.name}</span>` : ""}
        <span class="dashed"><i></i>target</span>
      </div>`;

    return `
      <div class="chart-block">
        <div class="chart-head">
          <p class="chart-title">Respuesta en frecuencia</p>
          <p class="chart-norm">1 kHz = 0 dB · 1/12 oct.</p>
        </div>
        <div class="chart-wrap">
          ${svg}
          <div class="chart-readout" aria-hidden="true">${HINT}</div>
        </div>
        <div class="chart-foot">${legend}${targetButtons}${compare}</div>
      </div>`;
  }

  /* ————— sala ————— */

  function bandRow(label, value) {
    const pct = Math.min(Math.abs(value), 6) / 6 * 50;
    const left = value >= 0 ? 50 : 50 - pct;
    return `
      <div class="band">
        <span>${label}</span>
        <span class="band-track"><span class="band-fill" style="left:${left}%;width:${pct}%"></span></span>
        <output>${fmt(value)}</output>
      </div>`;
  }

  function metricsFor(model, target) {
    const dev = model.points.map(([f, db], i) => [f, db - target.points[i][1]]);
    const band = (lo, hi) => {
      const v = dev.filter(([f]) => f >= lo && f <= hi).map(([, d]) => d);
      return v.reduce((a, b) => a + b, 0) / v.length;
    };
    const rmsBand = dev.filter(([f]) => f >= 100 && f <= 10000);
    const rms = Math.sqrt(rmsBand.reduce((a, [, d]) => a + d * d, 0) / rmsBand.length);
    return { bass: band(20, 100), mid: band(500, 1000), treble: band(5000, 10000), rms };
  }

  function meta(item) {
    const model = curves.models.find((m) => m.id === item.id);
    const tKey = state.target || item.target;
    const target = curves.targets[tKey];
    const list = groups.get(item.group);
    const idx = list.findIndex((i) => i.id === item.id);
    const m = metricsFor(model, target);
    return `
      <aside class="sala-meta">
        <p class="sala-count">Pieza ${String(idx + 1).padStart(2, "0")} de ${String(list.length).padStart(2, "0")}</p>
        <h2 id="sala-title">${item.name}</h2>
        <p class="sala-brandline">${item.brand}</p>
        ${item.aka ? `<p class="sala-aka">${item.aka}</p>` : ""}
        <p class="sala-sig">${item.signature}</p>
        <p class="sala-text">${item.text}</p>
        <dl class="sala-facts">
          <div><dt>Tipo</dt><dd>${item.type}</dd></div>
          <div><dt>Medición</dt><dd>${item.reviewer}</dd></div>
          <div><dt>Rig</dt><dd>${item.rig}</dd></div>
          <div><dt>Referencia</dt><dd>${target.label}</dd></div>
        </dl>
        <div class="bands">
          <h3>Desvío frente a ${target.label}</h3>
          ${bandRow("Graves", m.bass)}
          ${bandRow("Medios", m.mid)}
          ${bandRow("Agudos", m.treble)}
          <div class="band"><span>Desvío medio</span><span class="band-track"><span class="band-fill" style="left:50%;width:${Math.min(m.rms, 6) / 6 * 50}%"></span></span><output>${m.rms.toFixed(1)}</output></div>
        </div>
        <a class="sala-source" href="${item.source}" target="_blank" rel="noopener">Medición de ${item.reviewer} ↗</a>
      </aside>`;
  }

  function wireChart(item) {
    const svg = $(".chart-wrap svg");
    const wrap = $(".chart-wrap");
    const readout = $(".chart-readout");
    const layer = svg.querySelector(".cross-layer");
    const line = svg.querySelector(".chart-cross");
    const dot = svg.querySelector(".chart-dot:not(.target-dot)");
    const tdot = svg.querySelector(".target-dot");
    const model = curves.models.find((m) => m.id === item.id);
    const target = curves.targets[state.target || item.target];
    const n = model.points.length;

    const at = (f) => {
      const i = Math.max(0, Math.min(n - 1, Math.round((Math.log10(f) - Math.log10(F_MIN)) / (Math.log10(F_MAX) - Math.log10(F_MIN)) * (n - 1))));
      return i;
    };

    function move(ev) {
      const r = svg.getBoundingClientRect();
      const px = (ev.clientX - r.left) / r.width * W;
      const t = Math.max(0, Math.min(1, (px - PAD.l) / (W - PAD.l - PAD.r)));
      const f = F_MIN * Math.pow(F_MAX / F_MIN, t);
      const i = at(f);
      const [cf, cd] = model.points[i];
      const td = target.points[i][1];
      const cx = x(cf);
      layer.setAttribute("opacity", "1");
      line.setAttribute("x1", cx);
      line.setAttribute("x2", cx);
      dot.setAttribute("cx", cx);
      dot.setAttribute("cy", y(cd));
      dot.setAttribute("fill", item.ink);
      tdot.setAttribute("cx", cx);
      tdot.setAttribute("cy", y(td));
      const hz = cf >= 1000 ? `${(cf / 1000).toFixed(cf >= 10000 ? 1 : 2)} kHz` : `${Math.round(cf)} Hz`;
      readout.innerHTML = `<b>${hz}</b> · ${fmt(cd)} dB · target ${fmt(td)}`;
    }

    function leave() {
      layer.setAttribute("opacity", "0");
      readout.textContent = HINT;
    }

    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerleave", leave);
    wrap.addEventListener("pointerdown", move);
  }

  function renderSala(item) {
    if (state.target && item.group !== "in-ear") state.target = null;
    if (!state.target) state.target = item.target;
    body.innerHTML = `<div class="chart-holder"></div>` + meta(item);
    const holder = body.querySelector(".chart-holder");
    fit(holder.clientWidth);
    holder.outerHTML = chart(item);

    body.querySelectorAll("[data-target]").forEach((b) => {
      b.addEventListener("click", () => {
        state.target = b.dataset.target;
        renderSala(item);
      });
    });
    const sel = $("#compare");
    if (sel) sel.addEventListener("change", () => {
      state.compare = sel.value || null;
      renderSala(item);
    });
    wireChart(item);
    dialog.scrollTop = 0;
  }

  function open(id, push = false) {
    const item = byId.get(id);
    if (!item) return;
    if (state.id !== id) { state.compare = null; state.target = null; }
    state.id = id;
    if (push && location.hash !== "#" + id) history.pushState({ sala: id }, "", "#" + id);
    if (!dialog.open) { dialog.showModal(); dialog.focus(); }
    renderSala(item);
    document.title = `${item.name} · Colección de IEMs`;
  }

  function close() {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    if (dialog.open) dialog.close();
    state.id = null;
    state.compare = null;
    state.target = null;
    document.title = "Colección de IEMs · curvas y sonido";
  }

  $("#sala-close").addEventListener("click", close);
  $("#sala-home").addEventListener("click", (e) => { e.preventDefault(); close(); });
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });

  function step(dir) {
    const item = byId.get(state.id);
    if (!item) return;
    const list = groups.get(item.group);
    const i = list.findIndex((x) => x.id === item.id);
    const next = list[(i + dir + list.length) % list.length];
    open(next.id, true);
  }
  $("#sala-prev").addEventListener("click", () => step(-1));
  $("#sala-next").addEventListener("click", () => step(1));

  window.addEventListener("popstate", () => {
    const id = location.hash.slice(1);
    if (id && byId.has(id)) open(id);
    else if (dialog.open) {
      dialog.close();
      state.id = null;
      state.compare = null;
      state.target = null;
      document.title = "Colección de IEMs · curvas y sonido";
    }
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!dialog.open || !state.id) return;
      const block = body.querySelector(".chart-block");
      if (block && Math.abs(block.clientWidth - W) > 6) renderSala(byId.get(state.id));
    }, 180);
  });

  document.addEventListener("keydown", (e) => {
    if (!dialog.open) return;
    if (e.target.closest("select, input, textarea")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  });

  /* ————— boot ————— */

  async function boot() {
    const [c, d] = await Promise.all([
      fetch("data/collection.json").then((r) => {
        if (!r.ok) throw new Error("collection " + r.status);
        return r.json();
      }),
      fetch("data/curves.json").then((r) => {
        if (!r.ok) throw new Error("curves " + r.status);
        return r.json();
      }),
    ]);
    collection = c;
    curves = d;
    byId = new Map(collection.items.map((i) => [i.id, i]));
    render();
    const initial = location.hash.slice(1);
    if (initial && byId.has(initial)) open(initial);
    else if (initial) document.getElementById(initial)?.scrollIntoView();
  }

  boot().catch((err) => {
    console.error(err);
    galleries["in-ear"].innerHTML = `<p>No he podido cargar las curvas (${err.message}).</p>`;
  });
})();
