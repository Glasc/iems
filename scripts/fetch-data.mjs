// Builds data/curves.json from public measurement databases.
// Sources: AudioAmigo and other Squiglink reviewer databases, plus AutoEQ (oratory1990, Rtings).
import { writeFileSync, mkdirSync } from "node:fs";

const F_MIN = 20, F_MAX = 20000, POINTS = 200;

const sources = [
  { id: "performer-5-2", site: "https://audioamigo.squig.link", file: "AFUL Performer 7", target: "harman-ie" },
  { id: "doscinco", site: "https://audioamigo.squig.link", file: "Ziigaat DosCinco", target: "harman-ie" },
  { id: "nora", site: "https://atechreviews.squig.link", file: "Tanchjim Nora", target: "harman-ie" },
  { id: "t10", site: "https://audioamigo.squig.link", file: "Artti T10", target: "harman-ie" },
  { id: "cadenza-2", site: "https://audioamigo.squig.link", file: "Kiwi Ears Cadenza II", target: "harman-ie" },
  { id: "waner-sg2", site: "https://audioamigo.squig.link", file: "Tangzu Wan'Er S.G. 2 Amethyst Dragon", target: "harman-ie" },
  { id: "gale", site: "https://jaytiss.squig.link", file: "KZGale", target: "harman-ie" },
  { id: "space-travel", site: "https://audioamigo.squig.link", file: "Moondrop Space Travel", target: "harman-ie" },
  {
    id: "ft1", target: "harman-oe",
    csv: "https://raw.githubusercontent.com/jaakkopasanen/AutoEq/master/results/oratory1990/over-ear/FiiO%20FT1/FiiO%20FT1.csv",
  },
  {
    id: "hd-440", target: "harman-oe-rtings",
    rtings: "https://i.rtings.com/assets/products/elo1ZWHO/graph-raw-frequency-response-l-14.json",
  },
];

const targets = {
  "harman-ie": { url: "https://squig.link/data/Harman%20IE%202019%20Target.txt", label: "Harman IE 2019" },
  "super22": { url: "https://squig.link/data/Super%2022%20Target.txt", label: "Super 22" },
  "harman-oe": { url: "https://raw.githubusercontent.com/jaakkopasanen/AutoEq/master/targets/Harman%20over-ear%202018.csv", label: "Harman OE 2018" },
};

async function get(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + " -> " + r.status);
  return r.text();
}

function parsePairs(text) {
  const pts = [];
  for (const line of text.split(/\r?\n/)) {
    if (!/^[\d.\-]/.test(line.trim())) continue;
    const parts = line.trim().split(/[\s,\t]+/);
    const f = parseFloat(parts[0]), d = parseFloat(parts[1]);
    if (Number.isFinite(f) && Number.isFinite(d) && f > 0) pts.push([f, d]);
  }
  pts.sort((a, b) => a[0] - b[0]);
  return pts;
}

async function squigChannel(site, file) {
  for (const suffix of [" L", " R", ""]) {
    const url = site + "/data/" + encodeURIComponent(file + suffix) + ".txt";
    const r = await fetch(url);
    if (r.ok) return parsePairs(await r.text());
  }
  throw new Error("squig not found: " + site + " " + file);
}

function interp(pts, f) {
  if (f <= pts[0][0]) return pts[0][1];
  if (f >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
  let lo = 0, hi = pts.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (pts[mid][0] <= f) lo = mid; else hi = mid;
  }
  const [f0, d0] = pts[lo], [f1, d1] = pts[hi];
  const t = (Math.log(f) - Math.log(f0)) / (Math.log(f1) - Math.log(f0));
  return d0 + (d1 - d0) * t;
}

function smooth(pts, fraction = 12) {
  const half = 1 / (2 * fraction);
  return pts.map(([f]) => {
    const lo = f * Math.pow(2, -half), hi = f * Math.pow(2, half);
    const vals = [];
    for (const [pf, pd] of pts) if (pf >= lo && pf <= hi) vals.push(pd);
    const v = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : interp(pts, f);
    return [f, v];
  });
}

function atOneK(pts) { return interp(pts, 1000); }

function resample(pts) {
  const out = [];
  const lmin = Math.log10(F_MIN), lmax = Math.log10(F_MAX);
  for (let i = 0; i < POINTS; i++) {
    const f = Math.pow(10, lmin + (lmax - lmin) * (i / (POINTS - 1)));
    out.push([+f.toPrecision(4), +interp(pts, f).toFixed(2)]);
  }
  return out;
}

function band(pts, lo, hi) {
  const v = pts.filter(([f]) => f >= lo && f <= hi).map(([, d]) => d);
  return v.reduce((a, b) => a + b, 0) / v.length;
}

function metrics(curve, target) {
  const dev = curve.map(([f, d]) => [f, d - interp(target, f)]);
  const bass = band(dev, 20, 100);
  const lowMid = band(dev, 150, 500);
  const mid = band(dev, 500, 1000);
  const upperMid = band(dev, 1000, 3000);
  const treble = band(dev, 5000, 10000);
  const air = band(dev, 10000, 16000);
  const rms = Math.sqrt(dev.filter(([f]) => f >= 100 && f <= 10000).reduce((a, [, d]) => a + d * d, 0) / dev.filter(([f]) => f >= 100 && f <= 10000).length);
  const pinnaRegion = curve.filter(([f]) => f >= 2000 && f <= 5000);
  const pinna = pinnaRegion.reduce((a, b) => (b[1] > a[1] ? b : a), pinnaRegion[0]);
  const treblePeak = curve.filter(([f]) => f >= 5000 && f <= 10000).reduce((a, b) => (b[1] > a[1] ? b : a));
  return { bass: +bass.toFixed(1), lowMid: +lowMid.toFixed(1), mid: +mid.toFixed(1), upperMid: +upperMid.toFixed(1), treble: +treble.toFixed(1), air: +air.toFixed(1), rms: +rms.toFixed(1), pinnaHz: Math.round(pinna[0]), pinnaDb: +pinna[1].toFixed(1), treblePeakHz: Math.round(treblePeak[0]) };
}

function normalized(pts) {
  const s = atOneK(pts);
  return pts.map(([f, d]) => [f, d - s]);
}

const built = {};
for (const [key, t] of Object.entries(targets)) {
  const pts = smooth(parsePairs(await get(t.url)));
  built[key] = { label: t.label, points: resample(normalized(pts)) };
}
// Rtings target ships inside its own measurement JSON
const rtingsRaw = await (await fetch(sources.find(s => s.id === "hd-440").rtings)).json();
const hdr = rtingsRaw.header;
const tIdx = hdr.indexOf("Target Response");
const rtingTargetPts = smooth(rtingsRaw.data.map(row => [row[0], row[tIdx]]).filter(([f, d]) => f > 0 && Number.isFinite(d)));
built["harman-oe-rtings"] = { label: "Harman OE 2018 (Rtings)", points: resample(normalized(rtingTargetPts)) };

const models = [];
for (const s of sources) {
  let raw;
  if (s.site) raw = await squigChannel(s.site, s.file);
  else if (s.csv) raw = parsePairs(await get(s.csv));
  else if (s.rtings) {
    const d = rtingsRaw.data.map(row => [row[0], row[1]]).filter(([f, v]) => f > 0 && Number.isFinite(v));
    raw = smooth(d);
  }
  const sm = smooth(raw);
  const shift = atOneK(sm);
  const norm = sm.map(([f, d]) => [f, d - shift]);
  const tgt = targets[s.target];
  const tgtPts = s.target === "harman-oe-rtings" ? rtingTargetPts : smooth(parsePairs(await get(tgt.url)));
  const tgtShift = atOneK(tgtPts);
  const tgtNorm = tgtPts.map(([f, d]) => [f, d - tgtShift]);
  models.push({
    id: s.id,
    target: s.target,
    points: resample(norm),
    metrics: metrics(norm, tgtNorm),
  });
}

mkdirSync("data", { recursive: true });
writeFileSync("data/curves.json", JSON.stringify({ targets: built, models }, null, 0));
console.log(JSON.stringify(models.map(m => ({ id: m.id, ...m.metrics })), null, 1));
console.log("targets:", Object.keys(built).join(", "));
