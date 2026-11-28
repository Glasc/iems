(() => {
  "use strict";

  const F_MIN = 20;
  const F_MAX = 20000;
  const Y_MIN = -15;
  const Y_MAX = 12;
  const D_MIN = -12;
  const D_MAX = 12;
  const X_TICKS = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
  const Y_TICKS = [-12, -6, 0, 6, 12];
  const GROUP_META = {
    "in-ear": { label: "In-ear", note: "AudioAmigo + 2 fuentes" },
    "over-ear": { label: "Over-ear", note: "Harman OE 2018" },
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const fmt = (v) => Math.abs(v) < 0.05 ? "0.0" : `${v > 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}`;
  const pad2 = (n) => String(n).padStart(2, "0");
  const accent = (name) => `var(--c-${name})`;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const hintText = () => (coarse || window.innerWidth < 640 ? "Toca la curva para leerla" : "Pasa el cursor por la curva");

  const dialog = $("#sala");
  const body = $("#sala-body");
  const stage = $("#stage");

  let collection = null;
  let curves = null;
  let byId = new Map();
  let groups = new Map();
  let plotSeq = 0;

  const state = { active: null, id: null, target: null, compare: null, mode: "curve" };

  const modelOf = (item) => curves.models.find((m) => m.id === item.id);
  const targetKeyFor = (item) => {
    if (item.group === "in-ear" && state.target && curves.targets[state.target]) return state.target;
    return item.target;
  };
  const targetFor = (item) => curves.targets[targetKeyFor(item)];

  /* ————— plot engine ————— */

  function boundsFor(o) {
    if (o.mode === "delta") return [D_MIN, D_MAX];
    if (o.autoY) {
      const vals = [...o.model.points, ...o.target.points].map((p) => clamp(p[1], -14, 12));
      let lo = Math.min(...vals);
      let hi = Math.max(...vals);
      const mid = (lo + hi) / 2;
      const span = Math.max(10, hi - lo + 2);
      return [mid - span / 2, mid + span / 2];
    }
    return [Y_MIN, Y_MAX];
  }

  function geomFor(o) {
    const width = Math.max(60, Math.round(o.width || 600));
    const height = Math.round(o.height || clamp(width * (o.ratio || 0.5), 180, 430));
    const pad = o.pad || (width < 520 ? { l: 34, r: 10, t: 12, b: 26 } : { l: 44, r: 16, t: 16, b: 30 });
    const [lo, hi] = boundsFor(o);
    const x = (f) => pad.l + (Math.log10(f) - Math.log10(F_MIN)) / (Math.log10(F_MAX) - Math.log10(F_MIN)) * (width - pad.l - pad.r);
    const y = (db) => pad.t + (hi - db) / (hi - lo) * (height - pad.t - pad.b);
    return { width, height, pad, lo, hi, x, y };
  }

  function pathOf(points, x, y) {
    return points.map(([f, db], i) => `${i ? "L" : "M"}${x(f).toFixed(1)} ${y(db).toFixed(1)}`).join(" ");
  }

  function areaOf(curve, base, x, y) {
    const top = pathOf(curve, x, y);
    const bottom = [...base].reverse().map(([f, db]) => `L${x(f).toFixed(1)} ${y(db).toFixed(1)}`).join(" ");
    return `${top} ${bottom} Z`;
  }

  function tickLabel(f) {
    return f >= 1000 ? `${f / 1000}k` : String(f);
  }

  function hzLabel(f) {
    if (f >= 1000) return `${(f / 1000).toFixed(f >= 10000 ? 1 : 2)} kHz`;
    return `${Math.round(f)} Hz`;
  }

  function plotSVG(o) {
    const g = geomFor(o);
    const { width, height, pad, lo, hi, x, y } = g;
    const mode = o.mode || "curve";
    const axes = o.axes !== false;
    const animate = Boolean(o.animate) && !reduce.matches;
    const labels = new Set(width < 520 ? [20, 1000, 20000] : [20, 100, 1000, 10000, 20000]);

    let grid = "";
    let ticks = "";
    if (axes) {
      grid = Y_TICKS.map((db) => `
        <line x1="${pad.l}" x2="${width - pad.r}" y1="${y(db).toFixed(1)}" y2="${y(db).toFixed(1)}" class="${db === 0 ? "zero" : ""}"/>`).join("");
      grid += X_TICKS.map((f) => `
        <line x1="${x(f).toFixed(1)}" x2="${x(f).toFixed(1)}" y1="${pad.t}" y2="${height - pad.b}"/>`).join("");
      ticks = Y_TICKS.map((db) => `
        <text class="plot-tick y" x="${pad.l - 8}" y="${(y(db) + 3.2).toFixed(1)}">${db > 0 ? "+" : ""}${db}</text>`).join("");
      ticks += X_TICKS.filter((f) => labels.has(f)).map((f) => `
        <text class="plot-tick" x="${x(f).toFixed(1)}" y="${height - pad.b + 16}" text-anchor="${f === F_MIN ? "start" : f === F_MAX ? "end" : "middle"}">${tickLabel(f)}</text>`).join("");
    } else {
      grid = lo <= 0 && hi >= 0 ? `<line class="plot-zero" x1="${pad.l}" x2="${width - pad.r}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}"/>` : "";
    }

    const uid = `clip${++plotSeq}`;
    let body = "";

    if (o.fingerprint) {
      body = (o.curves || []).map((c) => `
        <path class="plot-fp" d="${pathOf(c.points, x, y)}" style="stroke:${accent(c.accent)}"/>`).join("");
    } else {
      const targetPts = mode === "delta" ? o.model.points.map(([f]) => [f, 0]) : o.target.points;
      const primary = mode === "delta"
        ? o.model.points.map(([f, db], i) => [f, db - o.target.points[i][1]])
        : o.model.points;
      const second = o.second
        ? (mode === "delta"
          ? o.second.points.map(([f, db], i) => [f, db - o.target.points[i][1]])
          : o.second.points)
        : null;

      const ghosts = mode === "delta" ? "" : (o.ghosts || []).map((pts) => {
        return `<path class="plot-ghost" d="${pathOf(pts, x, y)}"/>`;
      }).join("");

      const fill = o.fill === false ? "" : `
        <path class="plot-area${animate ? " anim" : ""}" d="${areaOf(primary, targetPts, x, y)}" fill="${accent(o.accent)}"/>`;
      const secondLine = second
        ? `<path class="plot-second" d="${pathOf(second, x, y)}" style="stroke:${accent(o.secondAccent)}"/>`
        : "";
      const drawStyle = `stroke:${accent(o.accent)}`;

      body = `
        ${ghosts}
        ${fill}
        <path class="plot-target" d="${pathOf(targetPts, x, y)}"/>
        <g class="plot-reveal${animate ? " anim" : ""}">
          ${secondLine}
          <path class="plot-curve" d="${pathOf(primary, x, y)}" style="${drawStyle}"/>
        </g>`;
    }

    return `
      <svg class="plot" viewBox="0 0 ${width} ${height}" role="img" aria-label="${o.aria || "Respuesta en frecuencia frente al target"}">
        <defs><clipPath id="${uid}"><rect x="${pad.l}" y="${pad.t}" width="${width - pad.l - pad.r}" height="${height - pad.t - pad.b}"/></clipPath></defs>
        <g class="plot-grid">${grid}</g>
        ${ticks}
        <g clip-path="url(#${uid})">${body}</g>
        ${o.interactive ? `<g class="plot-cross" opacity="0" aria-hidden="true">
          <line y1="${pad.t}" y2="${height - pad.b}"/>
          <circle class="dot-primary" r="4" fill="${accent(o.accent)}"/>
          <circle class="dot-target" r="3" fill="var(--target)"/>
        </g>` : ""}
        ${o.interactive ? `<rect class="plot-hit" x="${pad.l}" y="${pad.t}" width="${width - pad.l - pad.r}" height="${height - pad.t - pad.b}" fill="transparent"/>` : ""}
      </svg>`;
  }

  function plotHTML(o) {
    return `<div class="plot-wrap">${plotSVG(o)}<p class="plot-readout" aria-hidden="true">${o.hint || hintText()}</p></div>`;
  }

  function wirePlot(wrap, o) {
    if (!o.interactive) return;
    const svg = wrap.querySelector("svg");
    const readout = wrap.querySelector(".plot-readout");
    const cross = svg.querySelector(".plot-cross");
    const line = cross.querySelector("line");
    const dot = cross.querySelector(".dot-primary");
    const tdot = cross.querySelector(".dot-target");
    const g = geomFor(o);
    const n = o.model.points.length;
    const hint = o.hint || hintText();
    if (o.mode === "delta") tdot.style.display = "none";

    function move(ev) {
      const r = svg.getBoundingClientRect();
      const px = (ev.clientX - r.left) / r.width * g.width;
      const t = clamp((px - g.pad.l) / (g.width - g.pad.l - g.pad.r), 0, 1);
      const f = F_MIN * Math.pow(F_MAX / F_MIN, t);
      const i = clamp(Math.round((Math.log10(f) - Math.log10(F_MIN)) / (Math.log10(F_MAX) - Math.log10(F_MIN)) * (n - 1)), 0, n - 1);
      const [cf, cd] = o.model.points[i];
      const td = o.target.points[i][1];
      const value = o.mode === "delta" ? cd - td : cd;
      const base = o.mode === "delta" ? 0 : td;
      const cx = g.x(cf);
      cross.setAttribute("opacity", "1");
      line.setAttribute("x1", cx);
      line.setAttribute("x2", cx);
      dot.setAttribute("cx", cx);
      dot.setAttribute("cy", g.y(value));
      tdot.setAttribute("cx", cx);
      tdot.setAttribute("cy", g.y(base));
      readout.innerHTML = o.mode === "delta"
        ? `<b>${hzLabel(cf)}</b> · Δ ${fmt(cd - td)} dB`
        : `<b>${hzLabel(cf)}</b> · ${fmt(cd)} dB · target ${fmt(td)}`;
    }

    function leave() {
      cross.setAttribute("opacity", "0");
      readout.textContent = hint;
    }

    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerleave", leave);
    wrap.addEventListener("pointerdown", move);
  }

  /* ————— data helpers ————— */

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

  function ghostPoints(item) {
    return groups.get(item.group)
      .filter((o) => o.id !== item.id)
      .map((o) => modelOf(o).points);
  }

  /* ————— index ————— */

  function sparkSVG(item, target) {
    return plotSVG({
      model: modelOf(item),
      target,
      width: 88,
      height: 28,
      pad: { l: 0, r: 0, t: 3, b: 3 },
      axes: false,
      fill: false,
      autoY: true,
      animate: false,
      accent: item.accent,
      mode: "curve",
    });
  }

  function rowHTML(item, index) {
    const target = targetFor(item);
    const rms = metricsFor(modelOf(item), target).rms.toFixed(1);
    return `
      <button class="row" type="button" data-id="${item.id}" style="--accent:var(--c-${item.accent})" aria-label="Abrir ficha de ${item.brand} ${item.name}">
        <span class="row-num mono">${pad2(index + 1)}</span>
        <span class="row-dot" aria-hidden="true"></span>
        <span class="row-name">
          <span class="row-brand">${item.brand}</span>
          <span class="row-model">${item.name}</span>
        </span>
        <span class="row-spark" aria-hidden="true">${sparkSVG(item, target)}</span>
        <span class="row-rms mono">${rms}</span>
        <span class="row-arrow" aria-hidden="true">↗</span>
      </button>`;
  }

  function renderIndex() {
    groups = new Map();
    for (const group of collection.groups) {
      const items = collection.items.filter((i) => i.group === group.id);
      groups.set(group.id, items);
      const meta = GROUP_META[group.id];
      const mount = document.getElementById(`index-${group.id}`);
      mount.innerHTML = `
        <div class="index-group">
          <h2>${meta.label}</h2>
          <span>${pad2(items.length)} · ${meta.note}</span>
        </div>
        ${items.map((item, i) => rowHTML(item, i)).join("")}`;
      mount.querySelectorAll(".row").forEach((btn) => {
        const id = btn.dataset.id;
        btn.addEventListener("mouseenter", () => setActive(id));
        btn.addEventListener("focus", () => setActive(id));
        btn.addEventListener("click", () => open(id, true));
      });
    }
  }

  function refreshRows() {
    $$(".row").forEach((row) => {
      const item = byId.get(row.dataset.id);
      if (!item) return;
      const target = targetFor(item);
      const rms = metricsFor(modelOf(item), target).rms.toFixed(1);
      const out = row.querySelector(".row-rms");
      const spark = row.querySelector(".row-spark");
      if (out) out.textContent = rms;
      if (spark) spark.innerHTML = sparkSVG(item, target);
    });
  }

  /* ————— stage ————— */

  function metricCell(label, value, signed = true) {
    return `<div><dt>${label}</dt><dd>${signed ? fmt(value) : value.toFixed(1)}</dd></div>`;
  }

  function targetControl(item) {
    if (item.group !== "in-ear") {
      return `<p class="chart-norm">${targetFor(item).label}</p>`;
    }
    const key = targetKeyFor(item);
    return `<div class="seg" role="group" aria-label="Curva de referencia">
      ${[["harman-ie", "Harman IE"], ["super22", "Super 22"]].map(([k, label]) => `
        <button type="button" data-target="${k}" aria-pressed="${key === k}">${label}</button>`).join("")}
    </div>`;
  }

  function renderStage(animate) {
    if (!stage || !state.active) return;
    const item = byId.get(state.active);
    if (!item) return;
    const model = modelOf(item);
    const target = targetFor(item);
    const m = metricsFor(model, target);
    const list = groups.get(item.group);
    const idx = list.findIndex((i) => i.id === item.id);

    stage.style.setProperty("--accent", accent(item.accent));
    stage.innerHTML = `
      <div class="stage-head">
        <h2 class="stage-title">${item.name}</h2>
        <p class="stage-brand">${item.brand}</p>
        <p class="stage-sig">${item.signature}</p>
      </div>
      <div class="stage-meta">
        <span class="mono">${pad2(idx + 1)} / ${pad2(list.length)}</span>
        <span>${GROUP_META[item.group].label} · ${item.rig}</span>
      </div>
      <div class="stage-plot"></div>
      <dl class="stage-metrics">
        ${metricCell("Graves", m.bass)}
        ${metricCell("Medios", m.mid)}
        ${metricCell("Agudos", m.treble)}
        ${metricCell("RMS", m.rms, false)}
      </dl>
      <div class="stage-actions">
        ${targetControl(item)}
        <button class="btn-open" type="button" data-open="${item.id}">Abrir ficha <span aria-hidden="true">↗</span></button>
      </div>`;
    stage.dataset.id = item.id;

    const holder = stage.querySelector(".stage-plot");
    const width = holder.clientWidth;
    if (!width) return;
    const height = Math.round(clamp(window.innerHeight * 0.36, 210, 350));
    const opts = {
      model,
      target,
      width,
      height,
      interactive: true,
      animate: Boolean(animate),
      accent: item.accent,
      mode: "curve",
      ghosts: ghostPoints(item),
      aria: `Curva de respuesta de ${item.brand} ${item.name} frente a ${target.label}`,
    };
    holder.innerHTML = plotHTML(opts);
    wirePlot(holder, opts);

    stage.querySelector("[data-open]").addEventListener("click", () => open(item.id, true));
    stage.querySelectorAll("[data-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.target;
        state.target = key;
        refreshRows();
        renderStage(false);
        stage.querySelector(`[data-target="${key}"]`)?.focus({ preventScroll: true });
      });
    });
  }

  function setActive(id, animate = false) {
    if (!byId.has(id)) return;
    const changed = state.active !== id;
    state.active = id;
    $$(".row").forEach((row) => {
      const on = row.dataset.id === id;
      row.classList.toggle("is-active", on);
      if (on) row.setAttribute("aria-current", "true");
      else row.removeAttribute("aria-current");
    });
    if (changed || stage.dataset.id !== id) renderStage(animate);
  }

  /* ————— detail ————— */

  function bandRow(label, range, value) {
    const pct = Math.min(Math.abs(value), 6) / 6 * 50;
    const left = value >= 0 ? 50 : 50 - pct;
    return `
      <div class="band">
        <span class="band-label">${label}<em>${range}</em></span>
        <span class="band-track"><span class="band-fill" style="left:${left}%;width:${pct}%"></span></span>
        <output>${fmt(value)}</output>
      </div>`;
  }

  function metaHTML(item, model, target, idx, list) {
    const m = metricsFor(model, target);
    return `
      <aside class="meta" style="--accent:var(--c-${item.accent})">
        <h2 id="sala-title">${item.name}</h2>
        <p class="meta-brand">${item.brand}</p>
        <p class="meta-index mono">${pad2(idx + 1)} / ${pad2(list.length)} · ${GROUP_META[item.group].label}</p>
        ${item.aka ? `<p class="meta-aka">${item.aka}</p>` : ""}
        <p class="meta-sig">${item.signature}</p>
        <p class="meta-text">${item.text}</p>
        <dl class="facts">
          <div><dt>Tipo</dt><dd>${item.type}</dd></div>
          <div><dt>Medición</dt><dd>${item.reviewer}</dd></div>
          <div><dt>Rig</dt><dd>${item.rig}</dd></div>
          <div><dt>Referencia</dt><dd>${target.label}</dd></div>
        </dl>
        <div class="bands">
          <div class="bands-head"><h3>Desvío · ${target.label}</h3><span>RMS ${m.rms.toFixed(1)}</span></div>
          ${bandRow("Graves", "20–100", m.bass)}
          ${bandRow("Medios", "500–1k", m.mid)}
          ${bandRow("Agudos", "5–10k", m.treble)}
        </div>
        <a class="source" href="${item.source}" target="_blank" rel="noopener">Medición de ${item.reviewer} ↗</a>
      </aside>`;
  }

  function compareChips(item) {
    const others = groups.get(item.group).filter((o) => o.id !== item.id);
    return `
      <div class="control control-compare">
        <span class="control-label">Comparar</span>
        <div class="chips" role="group" aria-label="Comparar con otra pieza">
          ${others.map((o) => `
            <button type="button" class="chip" data-compare="${o.id}" aria-pressed="${state.compare === o.id}" style="--chip-accent:var(--c-${o.accent})">
              <i aria-hidden="true"></i>${o.name}
            </button>`).join("")}
        </div>
      </div>`;
  }

  function dialogTargetSeg(item) {
    if (item.group !== "in-ear") {
      return `<span class="chart-norm">${targetFor(item).label}</span>`;
    }
    const key = targetKeyFor(item);
    return `
      <div class="seg" role="group" aria-label="Curva de referencia">
        ${["harman-ie", "super22"].map((k) => `
          <button type="button" data-target="${k}" aria-pressed="${key === k}">${curves.targets[k].label}</button>`).join("")}
      </div>`;
  }

  function renderSala(item, opts = {}) {
    const model = modelOf(item);
    const target = targetFor(item);
    const list = groups.get(item.group);
    const idx = list.findIndex((i) => i.id === item.id);
    const secondItem = state.compare ? byId.get(state.compare) : null;
    const second = secondItem ? modelOf(secondItem) : null;
    const delta = state.mode === "delta";

    body.innerHTML = `
      <div class="chart-block">
        <div class="chart-head">
          <div class="seg" role="group" aria-label="Vista del gráfico">
            <button type="button" data-mode="curve" aria-pressed="${!delta}">Curva</button>
            <button type="button" data-mode="delta" aria-pressed="${delta}">Desvío</button>
          </div>
          <div class="chart-ref">
            <span class="control-label">Referencia</span>
            ${dialogTargetSeg(item)}
          </div>
        </div>
        <div class="plot-mount" id="detail-plot"></div>
        <div class="chart-foot">
          <div class="legend">
            <span><i style="border-top-color:${accent(item.accent)}"></i>${item.name}</span>
            ${secondItem ? `<span class="second"><i style="border-top-color:${accent(secondItem.accent)}"></i>${secondItem.name}</span>` : ""}
            <span class="dashed"><i></i>${delta ? "0 dB" : target.label}</span>
            <span class="legend-note mono">${delta ? "Desvío" : "1 kHz = 0 dB"} · 1/12 oct.</span>
          </div>
          ${compareChips(item)}
        </div>
      </div>
      ${metaHTML(item, model, target, idx, list)}`;

    const holder = body.querySelector("#detail-plot");
    const width = holder.clientWidth;
    const height = Math.round(clamp(width * 0.56, 260, 470));
    const plotOpts = {
      model,
      target,
      second,
      secondAccent: secondItem ? secondItem.accent : null,
      width,
      height,
      interactive: true,
      animate: true,
      accent: item.accent,
      mode: state.mode,
      ghosts: ghostPoints(item),
      aria: delta
        ? `Desvío de ${item.brand} ${item.name} frente a ${target.label}`
        : `Curva de respuesta de ${item.brand} ${item.name} frente a ${target.label}`,
    };
    holder.innerHTML = plotHTML(plotOpts);
    wirePlot(holder, plotOpts);

    body.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.mode;
        renderSala(item, { focus: `[data-mode="${state.mode}"]` });
      });
    });
    body.querySelectorAll("[data-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.target;
        state.target = key;
        refreshRows();
        renderStage(false);
        renderSala(item, { focus: `[data-target="${key}"]` });
      });
    });
    body.querySelectorAll("[data-compare]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.compare;
        state.compare = state.compare === id ? null : id;
        renderSala(item, { focus: id ? `[data-compare="${id}"]` : null });
      });
    });

    if (opts.resetScroll) dialog.scrollTop = 0;
    if (opts.focus) body.querySelector(opts.focus)?.focus({ preventScroll: true });
  }

  function open(id, push = false) {
    const item = byId.get(id);
    if (!item) return;
    if (state.id !== id) { state.compare = null; }
    state.id = id;
    setActive(id, false);
    if (push && location.hash !== `#${id}`) history.pushState({ sala: id }, "", `#${id}`);
    if (!dialog.open) { dialog.showModal(); dialog.focus(); }
    renderSala(item, { resetScroll: true });
    document.title = `${item.name} · Colección de IEMs`;
  }

  function hideDialog() {
    if (dialog.open) dialog.close();
    state.id = null;
    state.compare = null;
    document.title = "Colección de IEMs · curvas y sonido";
  }

  function close() {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    hideDialog();
  }

  function step(dir) {
    const item = byId.get(state.id);
    if (!item) return;
    const list = groups.get(item.group);
    const i = list.findIndex((x) => x.id === item.id);
    const next = list[(i + dir + list.length) % list.length];
    open(next.id, true);
  }

  /* ————— fingerprint ————— */

  function renderFingerprint() {
    const holder = $("#fingerprint");
    if (!holder || !collection) return;
    const width = holder.clientWidth;
    if (width < 120) return;
    const height = Math.round(clamp(width * 0.46, 200, 340));
    holder.innerHTML = plotSVG({
      fingerprint: true,
      curves: collection.items.map((item) => ({
        points: modelOf(item).points,
        accent: item.accent,
      })),
      width,
      height,
      axes: true,
      aria: "Las diez curvas de la colección, normalizadas a 1 kHz",
    });
  }

  /* ————— diagram ————— */

  function renderDiagram() {
    const holder = $("#diagram");
    if (!holder || !byId.has("cadenza-2")) return;
    const item = byId.get("cadenza-2");
    const model = modelOf(item);
    const target = curves.targets[item.target];
    const width = holder.clientWidth;
    if (width < 100) return;
    const height = Math.round(clamp(width * 0.25, 160, 240));
    const opts = {
      model,
      target,
      width,
      height,
      interactive: true,
      animate: false,
      accent: item.accent,
      mode: "curve",
      aria: `Ejemplo: curva de respuesta de ${item.brand} ${item.name} frente a ${target.label}`,
    };
    holder.innerHTML = plotHTML(opts);
    wirePlot(holder, opts);
  }

  /* ————— theme ————— */

  const themeBtn = $("#theme");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function storedTheme() {
    try { return localStorage.getItem("iems-theme"); } catch { return null; }
  }

  function applyTheme(theme, persist = false) {
    document.documentElement.dataset.theme = theme;
    themeBtn.setAttribute("aria-pressed", String(theme === "dark"));
    themeBtn.setAttribute("aria-label", theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro");
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#100F0F" : "#F2F0E5");
    if (persist) {
      try { localStorage.setItem("iems-theme", theme); } catch {}
    }
  }

  themeBtn.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true);
  });
  darkQuery.addEventListener("change", (e) => {
    if (!storedTheme()) applyTheme(e.matches ? "dark" : "light");
  });

  /* ————— events ————— */

  $("#sala-close").addEventListener("click", close);
  $("#sala-home").addEventListener("click", (e) => { e.preventDefault(); close(); });
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });

  $("#sala-prev").addEventListener("click", () => step(-1));
  $("#sala-next").addEventListener("click", () => step(1));

  window.addEventListener("popstate", () => {
    const id = location.hash.slice(1);
    if (id && byId.has(id)) open(id);
    else hideDialog();
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      renderStage(false);
      if (dialog.open && state.id) {
        const item = byId.get(state.id);
        if (item) renderSala(item, { resetScroll: false });
      }
      renderDiagram();
      renderFingerprint();
    }, 180);
  });

  document.addEventListener("keydown", (e) => {
    if (!dialog.open) return;
    const target = e.target;
    if (target instanceof Element && target.closest("button, a, input, select, textarea")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  });

  /* ————— boot ————— */

  async function boot() {
    const v = "20261128c";
    const [c, d] = await Promise.all([
      fetch(`data/collection.json?v=${v}`).then((r) => {
        if (!r.ok) throw new Error("collection " + r.status);
        return r.json();
      }),
      fetch(`data/curves.json?v=${v}`).then((r) => {
        if (!r.ok) throw new Error("curves " + r.status);
        return r.json();
      }),
    ]);
    collection = c;
    curves = d;
    byId = new Map(collection.items.map((i) => [i.id, i]));
    renderIndex();

    const first = groups.get("in-ear")[0];
    setActive(first.id, true);
    renderFingerprint();
    renderDiagram();
    applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");

    const initial = location.hash.slice(1);
    if (initial && byId.has(initial)) open(initial);
    else if (initial) document.getElementById(initial)?.scrollIntoView();
  }

  boot().catch((err) => {
    console.error(err);
    const mount = document.getElementById("index-in-ear");
    if (mount) mount.innerHTML = `<p class="stage-load">No he podido cargar las curvas (${err.message}).</p>`;
  });
})();
