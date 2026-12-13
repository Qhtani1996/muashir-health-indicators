// Shared chart and tile builders for Mu'ashir pages.
// Observable libraries are passed in (Plot, d3, html) so this file has no imports.

export const COLORS = {
  focus: "#0b7a55",      // the country the page is about (Mu'ashir green)
  gcc: "#8c8c8c",        // other GCC countries
  context: "#c9c9c9",    // everything else
  world: "#17201c",
  second: "#e07a1f",     // second series when two sources are compared
  good: "#0a8a1f",
  bad: "#c62828",
};

export function fmt(v, decimals = 1) {
  if (v == null || Number.isNaN(v)) return "–";
  return v.toLocaleString("en-US", {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
}

// Spread end-of-line labels so they never overlap (works in data units).
function dodge(points, height, domain, minPx = 13) {
  const [lo, hi] = domain;
  const per = (hi - lo) / height;       // data units per pixel
  const gap = minPx * per;
  const out = points.map(p => ({...p, ly: p.y})).sort((a, b) => a.ly - b.ly);
  for (let i = 1; i < out.length; i++) {
    if (out[i].ly - out[i - 1].ly < gap) out[i].ly = out[i - 1].ly + gap;
  }
  // shift the stack back down if it ran off the top
  const over = out.length ? out[out.length - 1].ly - hi : 0;
  if (over > 0) out.forEach(p => { p.ly -= over; });
  return out;
}

// Line chart over time. rows: {iso3, country, year, value, lower, upper}
export function trendChart(Plot, d3, rows, {focus, highlight = [], unit, decimals = 1, width = 700, height = 400} = {}) {
  const series = d3.groups(rows, d => d.iso3);
  const ext = d3.extent(rows.flatMap(d => [d.value, d.lower ?? d.value, d.upper ?? d.value]));
  const pad = (ext[1] - ext[0]) * 0.06 || 1;
  const domain = [ext[0] - pad, ext[1] + pad];
  const color = iso => iso === focus ? COLORS.focus : iso === "WLD" ? COLORS.world : highlight.includes(iso) ? COLORS.gcc : COLORS.context;
  const ends = series.map(([iso, rs]) => {
    const last = rs.reduce((a, b) => (b.year > a.year ? b : a));
    return {iso, name: last.country, x: last.year, y: last.value};
  });
  const plotH = height - 50;
  const labels = dodge(ends, plotH, domain);
  const order = iso => (iso === focus ? 3 : iso === "WLD" ? 2 : highlight.includes(iso) ? 1 : 0);
  const sorted = [...rows].sort((a, b) => order(a.iso3) - order(b.iso3));
  const band = rows.filter(d => d.iso3 === focus && d.lower != null && d.upper != null);
  return Plot.plot({
    width, height, marginRight: 140, marginLeft: 48,
    style: {fontSize: "12px"},
    x: {label: null, tickFormat: "d", ticks: 6},
    y: {label: unit, grid: true, domain, nice: false},
    marks: [
      band.length ? Plot.areaY(band, {x: "year", y1: "lower", y2: "upper", fill: COLORS.focus, fillOpacity: 0.12}) : null,
      Plot.line(sorted.filter(d => d.iso3 !== focus && d.iso3 !== "WLD"), {x: "year", y: "value", z: "iso3", stroke: d => color(d.iso3), strokeWidth: 1.5}),
      Plot.line(rows.filter(d => d.iso3 === "WLD"), {x: "year", y: "value", stroke: COLORS.world, strokeWidth: 1.5, strokeDasharray: "5 4"}),
      Plot.line(rows.filter(d => d.iso3 === focus), {x: "year", y: "value", stroke: COLORS.focus, strokeWidth: 2.75}),
      Plot.dot(ends.filter(e => e.iso === focus), {x: "x", y: "y", r: 4, fill: COLORS.focus, stroke: "white", strokeWidth: 2}),
      Plot.link(labels, {x1: "x", y1: "y", x2: d => d.x, y2: "ly", dx: 4, stroke: COLORS.context, strokeWidth: 0.75}),
      Plot.text(labels, {x: "x", y: "ly", text: "name", dx: 8, textAnchor: "start",
        fill: d => (d.iso === focus ? COLORS.focus : "currentColor"),
        fillOpacity: d => (d.iso === focus || d.iso === "WLD" || highlight.includes(d.iso) ? 1 : 0.6),
        fontWeight: d => (d.iso === focus ? 700 : 400)}),
      Plot.tip(rows, Plot.pointer({x: "year", y: "value",
        title: d => `${d.country}, ${d.year}\n${fmt(d.value, decimals)} ${unit}` +
          (d.lower != null ? `\n(${fmt(d.lower, decimals)} to ${fmt(d.upper, decimals)})` : "")})),
    ],
  });
}

// Dot plot for one year, best at top (no zero baseline needed, so small gaps stay visible).
// rows: {iso3, country, group, value}
export function rankChart(Plot, rows, {focus, better = "higher", unit, decimals = 1, width = 700} = {}) {
  const sorted = [...rows].sort((a, b) => (better === "higher" ? b.value - a.value : a.value - b.value));
  const pts = sorted.filter(d => d.group !== "aggregate");
  const maxV = Math.max(...pts.map(d => d.value));
  const w = rows.find(d => d.iso3 === "WLD");
  const world = w && w.value <= maxV * 1.25 ? w : null;   // skip if it would squash the countries
  const fill = d => (d.iso3 === focus ? COLORS.focus : d.group === "gcc" ? COLORS.gcc : COLORS.context);
  return Plot.plot({
    width, height: pts.length * 22 + 50, marginLeft: 150, marginRight: 56,
    style: {fontSize: "12px"},
    x: {label: null, grid: true, axis: "top", nice: true},
    y: {label: null, domain: pts.map(d => d.country)},
    marks: [
      Plot.ruleY(pts, {y: "country", stroke: "#eef0f3"}),
      world ? Plot.ruleX([world.value], {stroke: COLORS.world, strokeDasharray: "4 3"}) : null,
      world ? Plot.text([world], {x: "value", frameAnchor: "bottom", dy: 16, text: d => `World ${fmt(d.value, decimals)}`, fill: COLORS.world}) : null,
      Plot.dot(pts.filter(d => d.iso3 !== focus), {x: "value", y: "country", r: 5.5, fill, stroke: "white", strokeWidth: 1.5}),
      Plot.dot(pts.filter(d => d.iso3 === focus), {x: "value", y: "country", r: 7, fill: COLORS.focus, stroke: "white", strokeWidth: 1.5}),
      Plot.text(pts, {x: "value", y: "country", text: d => fmt(d.value, decimals), dx: 12, textAnchor: "start",
        fontWeight: d => (d.iso3 === focus ? 700 : 400)}),
      Plot.tip(pts, Plot.pointerY({x: "value", y: "country", title: d => `${d.country}\n${fmt(d.value, decimals)} ${unit}`})),
    ],
  });
}

function sparkline(Plot, spark, good) {
  const data = spark.map(([year, value]) => ({year, value}));
  return Plot.plot({
    width: 120, height: 36, margin: 3, axis: null,
    marks: [
      Plot.line(data, {x: "year", y: "value", stroke: COLORS.focus, strokeWidth: 1.75}),
      Plot.dot(data.slice(-1), {x: "year", y: "value", r: 2.5, fill: COLORS.focus}),
    ],
  });
}

// A headline tile for one indicator and country.
export function tile(Plot, html, h, meta, {href = null, sources = {}} = {}) {
  if (!h) return html`<div class="mu-tile mu-empty"><div class="mu-tile-name">${meta.short}</div><div>No data</div></div>`;
  const arrow = h.change === 0 ? "→" : h.change > 0 ? "▲" : "▼";
  const cls = h.improved == null ? "" : h.improved ? "mu-good" : "mu-bad";
  const word = h.improved == null ? "" : h.improved ? "✓ better" : "✕ worse";
  const body = html`<div class="mu-tile">
    <div class="mu-tile-name">${meta.short}</div>
    <div class="mu-tile-row">
      <div><span class="mu-tile-value">${fmt(h.value, meta.decimals)}</span> <span class="mu-tile-unit">${meta.unit}</span></div>
      ${sparkline(Plot, h.spark)}
    </div>
    <div class="mu-tile-change ${cls}">${arrow} ${fmt(Math.abs(h.change), meta.decimals)} since ${h.base_year}${word ? html`<span class="mu-badge">${word}</span>` : ""}</div>
    <div class="mu-tile-foot">${h.rank ? `GCC rank ${h.rank} of ${h.rank_of} · ` : ""}${h.year} · ${sources[h.source] ?? h.source}</div>
  </div>`;
  return href ? html`<a class="mu-tile-link" href=${href}>${body}</a>` : body;
}

// ---- Story charts (landing page) ----
// Focus country line against the range of the other GCC countries.
export function storyLine(Plot, d3, rows, {focus = "SAU", gcc = [], unit = "", decimals = 1, width = 640, height = 360, notes = []} = {}) {
  const mine = rows.filter(d => d.iso3 === focus).sort((a, b) => a.year - b.year);
  const others = rows.filter(d => gcc.includes(d.iso3) && d.iso3 !== focus);
  // median of the other GCC countries: robust to one country's odd year
  const med = d3.rollups(others, v => d3.median(v, d => d.value), d => d.year)
    .map(([year, value]) => ({year, value})).filter(d => d.year >= mine[0].year).sort((a, b) => a.year - b.year);
  const ends = [mine[0], mine.at(-1)];
  return Plot.plot({
    width, height, marginRight: 175, marginLeft: 48, marginTop: 34,
    x: {label: null, tickFormat: "d", ticks: 6},
    y: {label: unit, grid: true, nice: true},
    marks: [
      med.length ? Plot.lineY(med, {x: "year", y: "value", stroke: COLORS.gcc, strokeWidth: 2, curve: "monotone-x"}) : null,
      med.length ? Plot.text([med.at(-1)], {x: "year", y: "value", text: d => `Other GCC (median) ${fmt(d.value, decimals)}`, dx: 8, textAnchor: "start", fill: "#5f6b66", fontSize: 11}) : null,
      Plot.lineY(mine, {x: "year", y: "value", stroke: COLORS.focus, strokeWidth: 3, curve: "monotone-x"}),
      Plot.dot(ends, {x: "year", y: "value", r: 5, fill: COLORS.focus, stroke: "#fff", strokeWidth: 2}),
      Plot.text([ends[0]], {x: "year", y: "value", text: d => fmt(d.value, decimals), dy: -14, dx: 4, textAnchor: "start", fill: "#0e3b2e", fontWeight: 700, fontSize: 13}),
      Plot.text([ends[1]], {x: "year", y: "value", text: d => `Saudi Arabia ${fmt(d.value, decimals)}`, dx: 10, textAnchor: "start", fill: "#0b7a55", fontWeight: 700, fontSize: 12}),
      ...notes.map(n => Plot.text([n], {x: "year", y: "y", text: "text", fill: "#5f6b66", fontSize: 11, textAnchor: n.anchor ?? "middle", dy: n.dy ?? -12})),
      Plot.tip(mine, Plot.pointerX({x: "year", y: "value", title: d => `Saudi Arabia, ${d.year}: ${fmt(d.value, decimals)} ${unit}`}))
    ].filter(Boolean)
  });
}

// Latest-year horizontal bars for the GCC, focus highlighted.
export function storyBars(Plot, rows, {focus = "SAU", unit = "", decimals = 1, better = "lower", width = 640, height = 260} = {}) {
  const data = [...rows].sort((a, b) => better === "lower" ? a.value - b.value : b.value - a.value)
    .map(d => ({...d, name: d.country.replace("United Arab Emirates", "UAE")}));
  return Plot.plot({
    width, height, marginLeft: 100, marginRight: 50,
    x: {label: unit, grid: true, nice: true},
    y: {label: null, domain: data.map(d => d.name)},
    marks: [
      Plot.barX(data, {x: "value", y: "name", fill: d => d.iso3 === focus ? COLORS.focus : "#c9c9c9", rx: 4, insetTop: 5, insetBottom: 5}),
      Plot.text(data.filter(d => d.iso3 !== focus), {x: "value", y: "name", text: d => fmt(d.value, decimals), dx: 6, textAnchor: "start", fill: "#3b4a44"}),
      Plot.text(data.filter(d => d.iso3 === focus), {x: "value", y: "name", text: d => fmt(d.value, decimals), dx: 6, textAnchor: "start", fill: "#0e3b2e", fontWeight: 700}),
      Plot.ruleX([0])
    ]
  });
}
