// Mu'ashir chart challenge: the 30 prompts and the charts built so far.
// Observable libraries are passed in (Plot, d3, html) so this file has no imports.
// Each built day has: headline(D) and sub(D), which read the live data, and draw(D, lib, width).
// D = {site, odp, le, hale, docs}: the site's own data files, loaded on the page.

const GREEN = "#0b7a55", INK_GREEN = "#0e3b2e", SAND = "#d8b44a", SAND_DEEP = "#a87d1e",
  SAND_LIGHT = "#f3ecdc", GREY = "#8c8c8c", LIGHT = "#c9c9c9", MUTED = "#5f6b66", INK = "#1d2622";

export const WEEKS = [
  {n: 1, name: "Comparisons", ar: "المقارنات", intro: "Who is bigger, who moved further, and where the money and people sit."},
  {n: 2, name: "Distributions", ar: "التوزيعات", intro: "How values spread across countries, regions and years."},
  {n: 3, name: "Relationships", ar: "العلاقات", intro: "What moves together, and what only looks like it does."},
  {n: 4, name: "Timeseries", ar: "السلاسل الزمنية", intro: "A generation of change in Saudi health, year by year."},
  {n: 5, name: "Uncertainties", ar: "عدم اليقين", intro: "Estimates, ranges and the limits of what the data can say."},
];

// Data partner days (day 6 of each week) go to Mu'ashir's own sources.
export const PROMPTS = [
  "Part-to-whole", "Pictogram", "Mosaic", "Slope", "Experimental", "Partner: WHO",
  "Multiscale", "Circular", "Wealth", "Pop culture", "Physical", "Partner: World Bank",
  "Ecosystems", "Trade", "Correlation", "Causation", "Remake", "Partner: Saudi Open Data",
  "Evolution", "Global change", "Historical", "New tool", "Seasons", "Partner: GASTAT",
  "Space", "Trend", "Animation", "Modeling", "Monochrome", "Partner: IHME",
];

const fmt = (v, d = 0) => v == null || Number.isNaN(v) ? "–" : v.toLocaleString("en-US", {minimumFractionDigits: d, maximumFractionDigits: d});
const pct = v => `${Math.round(v * 100)}%`;
const short = name => name.replace("United Arab Emirates", "UAE");
const pad2 = n => String(n).padStart(2, "0");

const PROF = {
  workforce_physicians: "Physicians", workforce_nurses: "Nurses", workforce_allied_health: "Allied health",
  workforce_pharmacists: "Pharmacists", workforce_dentists: "Dentists", workforce_midwives: "Midwives",
};
const SECTORS = [
  {key: "moh", label: "Ministry of Health", color: GREEN},
  {key: "other_gov", label: "Other government", color: SAND},
  {key: "private", label: "Private", color: INK_GREEN},
];

// Latest year with national workforce counts by sector and nationality.
function workforce(D) {
  const rows = D.odp.filter(d => PROF[d.indicator_id] && d.geography_level === "national" && d.sex === "both");
  const year = d3max(rows.filter(d => d.nationality === "saudi").map(d => d.year));
  const at = rows.filter(d => d.year === year);
  const get = (id, sector, nat) => at.find(d => d.indicator_id === id && d.sector === sector && d.nationality === nat)?.value ?? 0;
  const profs = Object.entries(PROF).map(([id, name]) => {
    const bySector = Object.fromEntries(SECTORS.map(s => [s.key, get(id, s.key, "all")]));
    const total = SECTORS.reduce((a, s) => a + bySector[s.key], 0);
    const saudi = SECTORS.reduce((a, s) => a + get(id, s.key, "saudi"), 0);
    return {id, name, bySector, total, saudi, saudiShare: saudi / total};
  });
  return {year, profs};
}
const d3max = xs => xs.reduce((a, b) => (b > a ? b : a), -Infinity);

// GCC rows for one source, both sexes.
const gccRows = (D, rows, source) => rows.filter(d => d.source === source && d.sex === "both" && D.site.gcc.includes(d.iso3));
const latestBy = rows => {
  const m = new Map();
  for (const d of rows) if (!m.has(d.iso3) || d.year > m.get(d.iso3).year) m.set(d.iso3, d);
  return [...m.values()];
};

// Spread labels (in pixels) so they never overlap.
function spread(pts, y, gap = 15) {
  const out = pts.map(p => ({...p, py: y(p.value)})).sort((a, b) => a.py - b.py);
  for (let i = 1; i < out.length; i++) if (out[i].py - out[i - 1].py < gap) out[i].py = out[i - 1].py + gap;
  return out.map(p => ({...p, ly: y.invert(p.py)}));
}

// ---- Day 1 · Part-to-whole --------------------------------------------------
function day1(D, {Plot}, width) {
  const {profs} = workforce(D);
  const rows = [...profs].sort((a, b) => b.bySector.private / b.total - a.bySector.private / a.total);
  const segs = [];
  for (const p of rows) {
    let x = 0;
    for (const s of SECTORS) {
      const share = p.bySector[s.key] / p.total;
      segs.push({prof: p.name, sector: s.label, color: s.color, x1: x, x2: x + share, share, n: p.bySector[s.key], total: p.total});
      x += share;
    }
  }
  const narrow = width < 520;
  return Plot.plot({
    width, height: rows.length * 44 + 40, marginLeft: narrow ? 92 : 110, marginRight: 18, marginTop: 30,
    style: {fontSize: "12px"},
    x: {domain: [0, 1], axis: "top", tickFormat: "%", ticks: narrow ? 2 : 4, label: null},
    y: {domain: rows.map(d => d.name), label: null, padding: 0.22},
    marks: [
      Plot.barX(segs, {y: "prof", x1: "x1", x2: "x2", fill: "color", insetRight: 1.5}),
      Plot.text(segs.filter(d => d.share * width > (narrow ? 30 : 36)), {
        y: "prof", x: d => (d.x1 + d.x2) / 2, text: d => pct(d.share),
        fill: d => d.color === SAND ? INK : "white", fontWeight: 600}),
      Plot.tip(segs, Plot.pointer({y: "prof", x: d => (d.x1 + d.x2) / 2,
        title: d => `${d.prof}, ${d.sector}\n${fmt(d.n)} of ${fmt(d.total)} (${pct(d.share)})`})),
    ],
  });
}

// ---- Day 2 · Pictogram ------------------------------------------------------
const docRows = D => latestBy(gccRows(D, D.docs, D.site.indicators.physicians_density.primary)).sort((a, b) => b.value - a.value);
function day2(D, {html}, width) {
  const rows = docRows(D);
  const s = 11, gap = 3, rowH = s + 10, perRow = Math.max(10, Math.floor((width - 4) / (s + gap)));
  const icon = (x, y, fill) => `<g transform="translate(${x},${y})" fill="${fill}"><circle cx="${s / 2}" cy="3" r="3"/><path d="M1 ${s + 6} V10 a3 3 0 0 1 3 -3 h${s - 8} a3 3 0 0 1 3 3 V${s + 6} z"/></g>`;
  const svg = (n, color, label) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    el.setAttribute("width", Math.min(n, perRow) * (s + gap));
    el.setAttribute("height", Math.ceil(n / perRow) * rowH);
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", label);
    let g = "";
    for (let i = 0; i < n; i++) g += icon((i % perRow) * (s + gap), Math.floor(i / perRow) * rowH, color);
    el.innerHTML = g;
    return el;
  };
  return html`<div class="ch-picto">
    ${rows.map(d => html`<div class="ch-picto-row">
      <div class="ch-picto-label${d.iso3 === "SAU" ? " ch-focus" : ""}"><b>${short(d.country)}</b> <span>${fmt(d.value, 1)} per 10,000 · ${d.year}</span></div>
      ${svg(Math.round(d.value), d.iso3 === "SAU" ? GREEN : GREY, `${short(d.country)}: ${fmt(d.value, 1)} doctors per 10,000 people in ${d.year}`)}
    </div>`)}
    <div class="ch-key">${svg(1, GREY, "")} = 1 doctor per 10,000 people</div>
  </div>`;
}

// ---- Day 3 · Mosaic ---------------------------------------------------------
function day3(D, {Plot}, width) {
  const {profs} = workforce(D);
  const rows = [...profs].sort((a, b) => b.saudiShare - a.saudiShare);
  const all = rows.reduce((a, p) => a + p.total, 0);
  const cells = [];
  let x = 0;
  for (const p of rows) {
    const w = p.total / all;
    cells.push({...p, x1: x, x2: x + w, part: "Saudi", y1: 0, y2: p.saudiShare, n: p.saudi, color: GREEN},
               {...p, x1: x, x2: x + w, part: "Non-Saudi", y1: p.saudiShare, y2: 1, n: p.total - p.saudi, color: SAND_LIGHT});
    x += w;
  }
  const px = w => w * (width - 56);
  const saudiCells = cells.filter(d => d.part === "Saudi");
  const wide = saudiCells.filter(d => px(d.x2 - d.x1) > 34);
  return Plot.plot({
    width, height: 380, marginLeft: 44, marginRight: 12, marginTop: 34, marginBottom: 36,
    style: {fontSize: "12px"},
    x: {domain: [0, 1], axis: null},
    y: {domain: [0, 1], tickFormat: "%", label: "Saudi share", grid: false},
    marks: [
      Plot.rect(cells, {x1: "x1", x2: "x2", y1: "y1", y2: "y2", fill: "color", stroke: "white", strokeWidth: 2}),
      Plot.ruleY([0.5], {stroke: INK, strokeOpacity: 0.35, strokeDasharray: "3 3"}),
      Plot.text(wide, {x: d => (d.x1 + d.x2) / 2, y: "y2", text: d => pct(d.saudiShare), dy: 12, fill: "white", fontWeight: 700}),
      Plot.text(wide, {x: d => (d.x1 + d.x2) / 2, y: 1, text: d => (px(d.x2 - d.x1) > 80 ? d.name : d.name.slice(0, 4) + "."), frameAnchor: "top", dy: -14, fill: INK, fontWeight: 600}),
      Plot.text(wide, {x: d => (d.x1 + d.x2) / 2, y: 0, text: d => `${fmt(d.total / 1000, 0)}k${px(d.x2 - d.x1) > 80 ? " staff" : ""}`, dy: 14, fill: MUTED, frameAnchor: "bottom"}),
      Plot.tip(cells, Plot.pointer({x: d => (d.x1 + d.x2) / 2, y: d => (d.y1 + d.y2) / 2,
        title: d => `${d.name}: ${fmt(d.total)} staff\n${d.part}: ${fmt(d.n)} (${pct(d.n / d.total)})`})),
    ],
  });
}

// ---- Day 4 · Slope ----------------------------------------------------------
export function slopeData(D) {
  const rows = gccRows(D, D.le, "who_gho");
  const end = d3max(rows.filter(d => d.iso3 === "SAU").map(d => d.year));
  const pts = [];
  for (const iso of D.site.gcc) {
    const a = rows.find(d => d.iso3 === iso && d.year === 2000), b = rows.find(d => d.iso3 === iso && d.year === end);
    if (!a || !b) continue;
    pts.push({iso, name: short(a.country), period: "2000", value: a.value}, {iso, name: short(b.country), period: String(end), value: b.value});
  }
  const rank = p => {
    const s = pts.filter(d => d.period === p).sort((a, b) => b.value - a.value);
    return s.findIndex(d => d.iso === "SAU") + 1;
  };
  return {pts, end, r0: rank("2000"), r1: rank(String(end)), n: pts.length / 2};
}
function day4(D, {Plot, d3}, width) {
  const {pts, end} = slopeData(D);
  const h = 400, mt = 30, mb = 30;
  const ext = d3.extent(pts, d => d.value), pad = (ext[1] - ext[0]) * 0.06;
  const y = d3.scaleLinear([ext[0] - pad, ext[1] + pad], [h - mb, mt]);
  const lab = p => spread(pts.filter(d => d.period === p), y, 16);
  const col = d => (d.iso === "SAU" ? GREEN : GREY);
  const narrow = width < 520;
  return Plot.plot({
    width, height: h, marginLeft: narrow ? 92 : 130, marginRight: narrow ? 92 : 130, marginTop: mt, marginBottom: mb,
    style: {fontSize: "12px"},
    x: {domain: ["2000", String(end)], label: null, inset: 12, axis: "top", tickSize: 0},
    y: {domain: y.domain(), axis: null},
    marks: [
      Plot.line(pts.filter(d => d.iso !== "SAU"), {x: "period", y: "value", z: "iso", stroke: GREY, strokeWidth: 1.5}),
      Plot.line(pts.filter(d => d.iso === "SAU"), {x: "period", y: "value", stroke: GREEN, strokeWidth: 3.5}),
      Plot.dot(pts, {x: "period", y: "value", fill: col, r: 4.5, stroke: "white", strokeWidth: 1.5}),
      Plot.text(lab("2000"), {x: "period", y: "ly", text: d => `${d.name} ${fmt(d.value, 1)}`, dx: -10, textAnchor: "end", fill: d => (d.iso === "SAU" ? GREEN : MUTED), fontWeight: d => (d.iso === "SAU" ? 700 : 500)}),
      Plot.text(lab(String(end)), {x: "period", y: "ly", text: d => `${fmt(d.value, 1)} ${d.name}`, dx: 10, textAnchor: "start", fill: d => (d.iso === "SAU" ? GREEN : MUTED), fontWeight: d => (d.iso === "SAU" ? 700 : 500)}),
      Plot.tip(pts, Plot.pointer({x: "period", y: "value", title: d => `${d.name}, ${d.period}\n${fmt(d.value, 1)} years`})),
    ],
  });
}

// ---- Day 5 · Experimental: a tile map of the 13 regions ---------------------
const TILES = {
  "Tabuk": [0, 0], "Al Jawf": [1, 0], "Northern Borders": [2, 0],
  "Madinah": [0, 1], "Hail": [1, 1], "Qassim": [2, 1], "Eastern Province": [3, 1],
  "Makkah": [0, 2], "Al Baha": [1, 2], "Riyadh": [2, 2],
  "Jazan": [0, 3], "Asir": [1, 3], "Najran": [2, 3],
};
function beds(D) {
  const rows = D.odp.filter(d => d.indicator_id === "hospital_beds" && d.geography_level === "region");
  const years = [...new Set(rows.filter(d => d.sector === "private").map(d => d.year))];
  const year = d3max(years.filter(y => rows.some(d => d.year === y && d.sector === "moh")));
  const out = Object.keys(TILES).map(r => {
    const moh = rows.find(d => d.region_en === r && d.year === year && d.sector === "moh")?.value ?? 0;
    const priv = rows.find(d => d.region_en === r && d.year === year && d.sector === "private")?.value ?? 0;
    const ar = rows.find(d => d.region_en === r)?.region_ar ?? "";
    return {region: r, ar, moh, priv, total: moh + priv, share: (moh + priv) ? priv / (moh + priv) : 0, col: TILES[r][0], row: TILES[r][1]};
  });
  return {year, regions: out};
}
function day5(D, {html}, width) {
  const {regions} = beds(D);
  const max = d3max(regions.map(d => d.total));
  const cols = 4, gap = 6, tw = Math.floor((width - gap * (cols - 1)) / cols), th = Math.max(86, Math.min(118, tw * 0.72));
  const grid = html`<div class="ch-tiles" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr)); grid-auto-rows: ${th}px;"></div>`;
  for (const d of regions) {
    const barW = Math.max(3, (d.total / max) * 100);
    const t = html`<div class="ch-tile" style="grid-column:${d.col + 1}; grid-row:${d.row + 1};"
      title=${`${d.region}: ${fmt(d.total)} beds (MOH ${fmt(d.moh)}, private ${fmt(d.priv)}, ${pct(d.share)} private)`}>
      <div class="ch-tile-name">${tw < 110 ? d.region.replace("Northern Borders", "N. Borders").replace("Eastern Province", "Eastern") : d.region}</div>
      <div class="ch-tile-num">${fmt(d.total)}</div>
      <div class="ch-tile-bar" style="width:${barW}%">
        <i style="width:${(1 - d.share) * 100}%; background:${GREEN}"></i><i style="width:${d.share * 100}%; background:${INK_GREEN}"></i>
      </div>
      <div class="ch-tile-share">${pct(d.share)} private</div>
    </div>`;
    grid.append(t);
  }
  return html`<div>${grid}<div class="ch-key"><span><i style="background:${GREEN}"></i>Ministry of Health beds</span> <span><i style="background:${INK_GREEN}"></i>Private beds</span> <span>· Bar length shows total beds. Tiles sit roughly where each region is on the map.</span></div></div>`;
}

// ---- Day 6 · Partner: WHO ---------------------------------------------------
function healthGap(D) {
  const le = gccRows(D, D.le, "who_gho"), hale = gccRows(D, D.hale, "who_gho");
  const year = d3max(hale.filter(d => d.iso3 === "SAU").map(d => d.year));
  const rows = D.site.gcc.map(iso => {
    const a = le.find(d => d.iso3 === iso && d.year === year), b = hale.find(d => d.iso3 === iso && d.year === year);
    return a && b ? {iso, name: short(a.country), le: a.value, hale: b.value, gap: a.value - b.value} : null;
  }).filter(Boolean).sort((a, b) => b.hale - a.hale);
  return {year, rows};
}
function day6(D, {Plot}, width) {
  const {rows} = healthGap(D);
  const narrow = width < 520;
  return Plot.plot({
    width, height: rows.length * 46 + 56, marginLeft: narrow ? 86 : 110, marginRight: narrow ? 44 : 70, marginTop: 40,
    style: {fontSize: "12px"},
    x: {label: "years of life", axis: "top", grid: true,
      domain: [Math.floor(Math.min(...rows.map(d => d.hale))) - 3, Math.ceil(Math.max(...rows.map(d => d.le))) + 2]},
    y: {domain: rows.map(d => d.name), label: null, padding: 0.4},
    marks: [
      Plot.barX(rows, {y: "name", x1: "hale", x2: "le", fill: SAND_LIGHT, stroke: SAND, strokeWidth: 1, insetTop: 4, insetBottom: 4}),
      Plot.text(rows, {y: "name", x: d => (d.hale + d.le) / 2, text: d => `${fmt(d.gap, 1)}`, fill: SAND_DEEP, fontWeight: 700}),
      Plot.dot(rows, {y: "name", x: "hale", r: 6.5, fill: d => (d.iso === "SAU" ? GREEN : GREY), stroke: "white", strokeWidth: 1.5}),
      Plot.dot(rows, {y: "name", x: "le", r: 6.5, fill: "white", stroke: d => (d.iso === "SAU" ? GREEN : GREY), strokeWidth: 2}),
      Plot.text(rows, {y: "name", x: "hale", text: d => fmt(d.hale, 1), dx: -10, textAnchor: "end", fill: d => (d.iso === "SAU" ? GREEN : MUTED), fontWeight: d => (d.iso === "SAU" ? 700 : 500)}),
      Plot.text(rows, {y: "name", x: "le", text: d => fmt(d.le, 1), dx: 10, textAnchor: "start", fill: MUTED}),
      Plot.tip(rows, Plot.pointerY({y: "name", x: "le", title: d => `${d.name}\nHealthy life expectancy ${fmt(d.hale, 1)}\nLife expectancy ${fmt(d.le, 1)}\nYears in less than full health ${fmt(d.gap, 1)}`})),
    ],
  });
}

// ---- Week 2 helpers -----------------------------------------------------------
// Countries only (no World, Arab World or income groups), both sexes, one source.
// The 20 Mu'ashir comparison countries (GCC, Arab region, benchmarks); G20-only members are left out so the notes stay true.
const countries = (D, rows, source) => rows.filter(d => d.source === source && d.sex === "both" && d.group !== "aggregate" && d.group !== "g20");
const worldRow = (rows, source, year) => rows.find(d => d.source === source && d.sex === "both" && d.iso3 === "WLD" && (year == null || d.year === year));
const fillOf = d => (d.iso3 === "SAU" ? GREEN : d.group === "gcc" ? GREY : LIGHT);

// ---- Day 7 · Multiscale: one measure, three zoom levels ----------------------
function multiscale(D) {
  const intl = latestBy(countries(D, D.beds, "world_bank")).sort((a, b) => b.value - a.value);
  const nat = D.odp.filter(d => d.indicator_id === "hospital_beds" && d.geography_level === "national" && d.sector !== "total");
  const year = d3max(nat.filter(d => d.sector === "other_gov").map(d => d.year));
  const sectors = SECTORS.map(s => ({...s, value: nat.find(d => d.sector === s.key && d.year === year)?.value ?? 0}));
  const total = sectors.reduce((a, s) => a + s.value, 0);
  const regions = beds(D).regions.sort((a, b) => b.total - a.total);
  return {intl, year, sectors, total, regions, regionYear: beds(D).year};
}
function day7(D, {Plot, html}, width) {
  const m = multiscale(D);
  const cols = width >= 760 ? 3 : 1, pw = cols === 3 ? Math.floor((width - 40) / 3) : width;
  const panel = (k, title, chart) => html`<div class="ch-ms-panel"><div class="ch-ms-k">${k}</div><div class="ch-ms-t">${title}</div>${chart}</div>`;
  const a = Plot.plot({
    width: pw, height: m.intl.length * 15 + 30, marginLeft: 92, marginRight: 30, marginTop: 22, style: {fontSize: "10.5px"},
    x: {axis: "top", grid: true, label: null, ticks: 4}, y: {domain: m.intl.map(d => short(d.country).replace(", Islamic Rep.", "").replace(", Arab Rep.", "").replace(", Rep.", "")), label: null, tickSize: 0},
    marks: [
      Plot.barX(m.intl, {y: d => short(d.country).replace(", Islamic Rep.", "").replace(", Arab Rep.", "").replace(", Rep.", ""), x: "value", fill: fillOf, insetTop: 2, insetBottom: 2}),
      Plot.text(m.intl.filter(d => d.iso3 === "SAU"), {y: d => short(d.country), x: "value", text: d => fmt(d.value, 1), dx: 4, textAnchor: "start", fill: GREEN, fontWeight: 700}),
      Plot.tip(m.intl, Plot.pointerY({y: d => short(d.country).replace(", Islamic Rep.", "").replace(", Arab Rep.", "").replace(", Rep.", ""), x: "value", title: d => `${d.country}, ${d.year}\n${fmt(d.value, 1)} beds per 1,000 people`})),
    ],
  });
  const b = Plot.plot({
    width: pw, height: 230, marginLeft: 10, marginRight: 10, marginTop: 10, marginBottom: 10, style: {fontSize: "11px"},
    x: {axis: null, domain: [0, 1]}, y: {axis: null, domain: [0, m.total]},
    marks: [
      Plot.rectY(m.sectors.map((s, i) => ({...s, y1: m.sectors.slice(0, i).reduce((a, t) => a + t.value, 0)})),
        {x1: 0.25, x2: 0.75, y1: "y1", y2: d => d.y1 + d.value, fill: "color", stroke: "white", strokeWidth: 2}),
      Plot.text(m.sectors.map((s, i) => ({...s, mid: m.sectors.slice(0, i).reduce((a, t) => a + t.value, 0) + s.value / 2})),
        {x: 0.5, y: "mid", text: d => `${d.label}\n${fmt(d.value)} · ${pct(d.value / m.total)}`, fill: d => (d.color === SAND ? INK : "white"), fontWeight: 600, lineHeight: 1.2}),
    ],
  });
  const c = Plot.plot({
    width: pw, height: m.regions.length * 17 + 30, marginLeft: 104, marginRight: 40, marginTop: 22, style: {fontSize: "10.5px"},
    x: {axis: "top", grid: true, label: null, ticks: 3, tickFormat: "s"}, y: {domain: m.regions.map(d => d.region), label: null, tickSize: 0},
    marks: [
      Plot.barX(m.regions, {y: "region", x: "moh", fill: GREEN, insetTop: 2, insetBottom: 2}),
      Plot.barX(m.regions, {y: "region", x1: "moh", x2: "total", fill: INK_GREEN, insetTop: 2, insetBottom: 2}),
      Plot.text(m.regions, {y: "region", x: "total", text: d => fmt(d.total / 1000, 1) + "k", dx: 4, textAnchor: "start", fill: MUTED}),
      Plot.tip(m.regions, Plot.pointerY({y: "region", x: "total", title: d => `${d.region}\nMOH ${fmt(d.moh)} · private ${fmt(d.priv)}`})),
    ],
  });
  return html`<div class="ch-ms" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr));">
    ${panel("1 · World", "Beds per 1,000 people, latest year", a)}
    ${panel("2 · Saudi Arabia", `All ${fmt(m.total)} hospital beds by sector, ${m.year}`, b)}
    ${panel("3 · Regions", `MOH (green) and private (dark) beds, ${m.regionYear}`, c)}
  </div>`;
}

// ---- Day 8 · Circular: 25 years of under-5 mortality ------------------------
function u5(D) {
  const src = D.site.indicators.under5_mortality.primary;
  const sau = D.u5.filter(d => d.source === src && d.sex === "both" && d.iso3 === "SAU" && d.year >= 2000).sort((a, b) => a.year - b.year);
  const wld = D.u5.filter(d => d.source === src && d.sex === "both" && d.iso3 === "WLD" && d.year >= 2000).sort((a, b) => a.year - b.year);
  return {sau, wld, first: sau[0], last: sau.at(-1)};
}
function day8(D, {d3, html}, width) {
  const {sau, wld} = u5(D);
  const size = Math.min(width, 560), r0 = size * 0.16, r1 = size / 2 - 44;
  const max = d3.max(wld.concat(sau), d => d.value);
  const r = d3.scaleRadial([0, max], [r0, r1]);
  const a = d3.scaleBand(sau.map(d => d.year), [0, 2 * Math.PI]).padding(0.12);
  const arc = d3.arc().innerRadius(r0).outerRadius(d => r(d.value)).startAngle(d => a(d.year)).endAngle(d => a(d.year) + a.bandwidth()).padAngle(0.01).cornerRadius(2);
  const world = new Map(wld.map(d => [d.year, d.value]));
  const svg = d3.create("svg").attr("width", size).attr("height", size).attr("viewBox", [-size / 2, -size / 2, size, size]).attr("role", "img")
    .style("font", "11px 'IBM Plex Sans', sans-serif").style("display", "block").style("margin", "0 auto");
  for (const t of r.ticks(4).slice(1)) {
    svg.append("circle").attr("r", r(t)).attr("fill", "none").attr("stroke", "#e6dfcf");
    svg.append("text").attr("y", -r(t) - 2).attr("text-anchor", "middle").attr("fill", MUTED).attr("font-size", 9.5).text(t);
  }
  svg.append("g").selectAll("path").data(sau).join("path").attr("d", arc).attr("fill", GREEN)
    .attr("fill-opacity", (d, i) => 0.35 + 0.65 * (i / (sau.length - 1)))
    .append("title").text(d => `${d.year}: ${fmt(d.value, 1)} per 1,000 live births (world ${fmt(world.get(d.year), 1)})`);
  const wl = d3.lineRadial().angle(d => a(d.year) + a.bandwidth() / 2).radius(d => r(d.value)).curve(d3.curveCardinalClosed.tension(0.6));
  svg.append("path").attr("d", d3.lineRadial().angle(d => a(d.year) + a.bandwidth() / 2).radius(d => r(d.value))(wld.filter(d => world.has(d.year) && a(d.year) != null)))
    .attr("fill", "none").attr("stroke", INK).attr("stroke-width", 1.25).attr("stroke-dasharray", "4 3");
  for (const d of sau.filter((d, i) => i % 4 === 0 || i === sau.length - 1)) {
    const ang = a(d.year) + a.bandwidth() / 2 - Math.PI / 2, rr = r1 + 16;
    svg.append("text").attr("x", Math.cos(ang) * rr).attr("y", Math.sin(ang) * rr).attr("dy", "0.35em").attr("text-anchor", "middle").attr("fill", MUTED).text(d.year);
  }
  svg.append("text").attr("text-anchor", "middle").attr("dy", "-0.2em").attr("font-family", "IBM Plex Serif").attr("font-size", size * 0.06).attr("font-weight", 600).attr("fill", GREEN).text(fmt(sau.at(-1).value, 1));
  svg.append("text").attr("text-anchor", "middle").attr("dy", "1.3em").attr("fill", MUTED).attr("font-size", 10).text(`in ${sau.at(-1).year}`);
  return svg.node();
}

// ---- Day 9 · Wealth: health spending vs life expectancy ---------------------
function wealth(D) {
  const sp = countries(D, D.spend, "world_bank"), le = countries(D, D.le, "world_bank");
  const year = d3max(sp.filter(d => d.iso3 === "SAU").map(d => d.year));
  const pts = [...new Set(sp.map(d => d.iso3))].map(iso => {
    const a = sp.find(d => d.iso3 === iso && d.year === year), b = le.find(d => d.iso3 === iso && d.year === year);
    return a && b ? {iso3: iso, group: a.group, country: short(a.country).replace(/, (Islamic|Arab) Rep\.|, Rep\./, ""), spend: a.value, le: b.value} : null;
  }).filter(Boolean);
  return {year, pts};
}
function day9(D, {Plot}, width) {
  const {pts} = wealth(D);
  const label = pts.filter(d => d.iso3 === "SAU" || (width >= 520 ? d.group === "gcc" || ["USA", "JPN", "GBR", "YEM", "MYS"].includes(d.iso3) : ["USA", "JPN", "YEM", "QAT"].includes(d.iso3)));
  return Plot.plot({
    width, height: Math.min(460, width * 0.75), marginLeft: 44, marginRight: 20, marginBottom: 40, style: {fontSize: "11px"},
    x: {label: "Health spending, % of GDP →", grid: true, nice: true}, y: {label: "↑ Life expectancy (years)", grid: true, nice: true},
    marks: [
      Plot.dot(pts.filter(d => d.iso3 !== "SAU"), {x: "spend", y: "le", r: 5.5, fill: fillOf, stroke: "white"}),
      Plot.dot(pts.filter(d => d.iso3 === "SAU"), {x: "spend", y: "le", r: 7.5, fill: GREEN, stroke: "white", strokeWidth: 1.5}),
      Plot.text(label, {x: "spend", y: "le", text: "country", dy: -10, fill: d => (d.iso3 === "SAU" ? GREEN : MUTED), fontWeight: d => (d.iso3 === "SAU" ? 700 : 500)}),
      Plot.tip(pts, Plot.pointer({x: "spend", y: "le", title: d => `${d.country}\nHealth spending ${fmt(d.spend, 1)}% of GDP\nLife expectancy ${fmt(d.le, 1)} years`})),
    ],
  });
}

// ---- Day 10 · Pop culture: heat illness at Hajj ------------------------------
// Hajj fell in these Gregorian months (the Hijri calendar moves about 11 days earlier each year).
export const HAJJ_MONTH = {2017: "Aug", 2018: "Aug", 2019: "Aug", 2020: "Jul", 2021: "Jul", 2022: "Jul", 2023: "Jun", 2024: "Jun", 2025: "Jun", 2026: "May"};
export function hajj(D) {
  const rows = D.odp.filter(d => d.theme === "hajj" && d.geography_level === "national");
  const years = [...new Set(rows.map(d => d.year))].sort();
  const heat = years.map(y => ({year: y, value: rows.find(d => d.indicator_id === "hajj_heat_exhaustion_cases" && d.year === y)?.value ?? null,
    month: HAJJ_MONTH[y], restricted: y === 2020 || y === 2021})).filter(d => d.value != null);
  return {heat};
}
function day10(D, {Plot}, width) {
  const {heat} = hajj(D);
  return Plot.plot({
    width, height: 340, marginLeft: 50, marginTop: 34, marginBottom: 46, style: {fontSize: "12px"},
    x: {domain: heat.map(d => d.year), label: null, tickFormat: d => `${d}`, padding: 0.25},
    y: {label: "↑ Heat illness cases", grid: true, tickFormat: "s"},
    marks: [
      Plot.barY(heat, {x: "year", y: "value", fill: d => (d.value === d3max(heat.map(h => h.value)) ? "#c2701c" : SAND), rx: 2}),
      Plot.text(heat, {x: "year", y: "value", text: d => (d.restricted ? (width < 520 ? "–" : "few pilgrims") : fmt(d.value)), dy: -10, fill: INK, fontWeight: 600}),
      Plot.axisX({tickSize: 0, fontWeight: 600, tickFormat: "d"}),
      Plot.axisX({tickSize: 0, tickFormat: d => HAJJ_MONTH[d] ? (width < 520 ? HAJJ_MONTH[d] : `Hajj in ${HAJJ_MONTH[d]}`) : "", dy: 16, fill: MUTED, fontSize: 10.5}),
      Plot.ruleY([0]),
      Plot.tip(heat, Plot.pointerX({x: "year", y: "value", title: d => `Hajj ${d.year} (${d.month})\n${fmt(d.value)} heat illness cases`})),
    ],
  });
}

// ---- Day 11 · Physical: road traffic deaths, 2000 to latest -----------------
function roads(D) {
  const rows = countries(D, D.rtd, "who_gho");
  const end = d3max(rows.filter(d => d.iso3 === "SAU").map(d => d.year));
  const out = [...new Set(rows.map(d => d.iso3))].map(iso => {
    const a = rows.find(d => d.iso3 === iso && d.year === 2000), b = rows.find(d => d.iso3 === iso && d.year === end);
    return a && b ? {iso3: iso, group: a.group, country: short(a.country).replace(/, (Islamic|Arab) Rep\.|, Rep\./, ""), v0: a.value, v1: b.value} : null;
  }).filter(Boolean).sort((a, b) => b.v1 - a.v1);
  return {end, rows: out};
}
function day11(D, {Plot}, width) {
  const {rows} = roads(D);
  return Plot.plot({
    width, height: rows.length * 22 + 50, marginLeft: 136, marginRight: 40, marginTop: 34, style: {fontSize: "11.5px"},
    x: {axis: "top", grid: true, label: "deaths per 100,000 people", nice: true}, y: {domain: rows.map(d => d.country), label: null, tickSize: 0},
    marks: [
      Plot.arrow(rows, {y: "country", x1: "v0", x2: "v1", stroke: d => (d.iso3 === "SAU" ? GREEN : d.v1 > d.v0 ? "#c62828" : GREY), strokeWidth: d => (d.iso3 === "SAU" ? 2.75 : 1.5), headLength: 7}),
      Plot.dot(rows, {y: "country", x: "v0", r: 2.5, fill: d => (d.iso3 === "SAU" ? GREEN : GREY)}),
      ...[[d => d.v1 < d.v0, -8, "end"], [d => d.v1 >= d.v0, 8, "start"]].map(([f, dx, anchor]) =>
        Plot.text(rows.filter(f), {y: "country", x: "v1", text: d => fmt(d.v1, 1), dx, textAnchor: anchor, fill: d => (d.iso3 === "SAU" ? GREEN : MUTED), fontWeight: d => (d.iso3 === "SAU" ? 700 : 400)})),
      Plot.tip(rows, Plot.pointerY({y: "country", x: "v1", title: d => `${d.country}\n2000: ${fmt(d.v0, 1)}\nLatest: ${fmt(d.v1, 1)} per 100,000`})),
    ],
  });
}

// ---- Day 12 · Partner: World Bank: newborn deaths, three snapshots ----------
function neonatal(D) {
  const rows = countries(D, D.neo, "world_bank");
  const end = d3max(rows.filter(d => d.iso3 === "SAU").map(d => d.year));
  const years = [2000, Math.round((2000 + end) / 2), end];
  const pts = rows.filter(d => years.includes(d.year)).map(d => ({...d, country: short(d.country).replace(/, (Islamic|Arab) Rep\.|, Rep\./, ""), yr: String(d.year)}));
  const world = years.map(y => worldRow(D.neo, "world_bank", y)).filter(Boolean).map(d => ({...d, yr: String(d.year)}));
  const rank = y => { const s = pts.filter(d => d.year === y).sort((a, b) => a.value - b.value); return {r: s.findIndex(d => d.iso3 === "SAU") + 1, n: s.length}; };
  return {years, pts, world, r0: rank(years[0]), r1: rank(end), end};
}
function day12(D, {Plot}, width) {
  const {years, pts, world} = neonatal(D);
  return Plot.plot({
    width, height: 330, marginLeft: 50, marginRight: 20, marginTop: 10, marginBottom: 40, style: {fontSize: "12px"},
    x: {label: "Newborn deaths in the first 28 days, per 1,000 live births →", grid: true, nice: true},
    fy: {domain: years.map(String), label: null, padding: 0.1},
    marks: [
      Plot.ruleX(world, {x: "value", fy: "yr", stroke: INK, strokeDasharray: "3 2", strokeWidth: 1.25}),
      Plot.text(world, {x: "value", fy: "yr", text: () => "World", frameAnchor: "top", dx: 4, textAnchor: "start", fill: INK, fontSize: 10.5}),
      Plot.dot(pts, Plot.dodgeY("middle", {x: "value", fy: "yr", r: 5.5, fill: fillOf, stroke: "white", sort: d => (d.iso3 === "SAU" ? 1 : 0)})),
      Plot.tip(pts, Plot.pointerX(Plot.dodgeY("middle", {x: "value", fy: "yr", r: 5.5, title: d => `${d.country}, ${d.year}\n${fmt(d.value, 1)} per 1,000 live births`}))),
    ],
  });
}

// ---- Day 13 · Ecosystems: the primary care network --------------------------
const odpRegion = (D, id, year, sector) => D.odp.filter(d => d.indicator_id === id && d.geography_level === "region" && d.year === year && (sector == null || d.sector === sector));
function phc(D) {
  const cy = D.odp.filter(d => d.indicator_id === "phc_centres").map(d => d.year), vy = D.odp.filter(d => d.indicator_id === "phc_visits").map(d => d.year);
  const year = d3max(cy.filter(y => vy.includes(y)));
  const c = odpRegion(D, "phc_centres", year), v = odpRegion(D, "phc_visits", year);
  const rows = c.map(d => {
    const vis = v.find(x => x.region_en === d.region_en)?.value;
    return vis ? {region: d.region_en, centres: d.value, visits: vis, per: vis / d.value} : null;
  }).filter(Boolean).sort((a, b) => b.per - a.per);
  return {year, rows};
}
function day13(D, {Plot, d3}, width) {
  const {rows} = phc(D);
  const avg = d3.sum(rows, d => d.visits) / d3.sum(rows, d => d.centres);
  const xmax = d3.max(rows, d => d.centres) * 1.08;
  const narrow = width < 520;
  return Plot.plot({
    width, height: Math.min(440, width * 0.78), marginLeft: 48, marginRight: 16, marginBottom: 40, style: {fontSize: "11px"},
    x: {label: "Ministry of Health primary care centres →", domain: [0, xmax], grid: true},
    y: {label: "↑ Visits a year (millions)", grid: true, transform: v => v / 1e6, domain: [0, d3.max(rows, d => d.visits) * 1.1 / 1e6]},
    marks: [
      Plot.line([[0, 0], [xmax, xmax * avg]], {x: d => d[0], y: d => d[1], stroke: SAND, strokeDasharray: "4 3"}),
      Plot.text([d3.max(rows, d => d.visits) * 0.3 / avg], {x: d => d, y: d => d * avg, text: () => `National average: ${fmt(avg / 1000, 0)}k visits per centre`, textAnchor: "start", dx: 10, dy: 4, fill: SAND_DEEP, fontSize: 10.5}),
      Plot.dot(rows, {x: "centres", y: "visits", r: 6, fill: d => (d.per > avg ? GREEN : GREY), stroke: "white"}),
      Plot.text(rows.filter(d => !narrow || d.centres > 200 || d.per === rows[0].per || d.per === rows.at(-1).per), {x: "centres", y: "visits", text: "region", dy: -10, fill: INK}),
      Plot.tip(rows, Plot.pointer({x: "centres", y: "visits", title: d => `${d.region}\n${fmt(d.centres)} centres, ${fmt(d.visits)} visits\n${fmt(d.per)} visits per centre`})),
    ],
  });
}

// ---- Day 14 · Trade: the imported workforce ----------------------------------
function saudization(D) {
  const ids = Object.keys(PROF).map(k => k + "_saudi_pct");
  const rows = D.odp.filter(d => ids.includes(d.indicator_id) && d.geography_level === "national" && d.sector === "total")
    .map(d => ({prof: PROF[d.indicator_id.replace("_saudi_pct", "")], year: d.year, value: d.value}));
  const by = Object.values(PROF).map(p => { const s = rows.filter(d => d.prof === p).sort((a, b) => a.year - b.year); return {prof: p, first: s[0], last: s.at(-1)}; });
  return {rows, by};
}
function day14(D, {Plot, d3}, width) {
  const {rows, by} = saudization(D);
  const narrow = width < 520;
  const ends = spread(by.map(b => ({...b, value: b.last.value})), d3.scaleLinear([0, 100], [300, 20]), 14);
  return Plot.plot({
    width, height: 340, marginLeft: 40, marginRight: narrow ? 104 : 130, marginTop: 20, marginBottom: 30, style: {fontSize: "11.5px"},
    x: {label: null, tickFormat: "d", ticks: 4}, y: {domain: [0, 100], label: "↑ Saudi share of staff (%)", grid: true},
    marks: [
      Plot.ruleY([50], {stroke: INK, strokeOpacity: 0.3, strokeDasharray: "3 3"}),
      Plot.line(rows, {x: "year", y: "value", z: "prof", stroke: d => (d.prof === "Pharmacists" ? GREEN : d.prof === "Nurses" ? INK_GREEN : LIGHT), strokeWidth: d => (["Pharmacists", "Nurses"].includes(d.prof) ? 2.75 : 1.75)}),
      Plot.text(ends, {x: d => d.last.year, y: "ly", text: d => `${fmt(d.last.value, 0)}% ${d.prof}`, dx: 8, textAnchor: "start", fill: d => (d.prof === "Pharmacists" ? GREEN : d.prof === "Nurses" ? INK_GREEN : MUTED), fontWeight: d => (["Pharmacists", "Nurses"].includes(d.prof) ? 700 : 500)}),
      Plot.tip(rows, Plot.pointer({x: "year", y: "value", title: d => `${d.prof}, ${d.year}\n${fmt(d.value, 1)}% Saudi`})),
    ],
  });
}

// ---- Day 15 · Correlation: coverage and healthy years ------------------------
function uhcHale(D) {
  const u = countries(D, D.uhc, D.site.indicators.uhc_index.primary), h = countries(D, D.hale, "who_gho");
  const year = d3max(u.filter(d => d.iso3 === "SAU").map(d => d.year).filter(y => h.some(x => x.year === y)));
  const pts = [...new Set(u.map(d => d.iso3))].map(iso => {
    const a = u.find(d => d.iso3 === iso && d.year === year), b = h.find(d => d.iso3 === iso && d.year === year);
    return a && b ? {iso3: iso, group: a.group, country: short(a.country).replace(/, (Islamic|Arab) Rep\.|, Rep\./, ""), uhc: a.value, hale: b.value} : null;
  }).filter(Boolean);
  const mx = pts.reduce((a, d) => a + d.uhc, 0) / pts.length, my = pts.reduce((a, d) => a + d.hale, 0) / pts.length;
  const sxy = pts.reduce((a, d) => a + (d.uhc - mx) * (d.hale - my), 0), sxx = pts.reduce((a, d) => a + (d.uhc - mx) ** 2, 0), syy = pts.reduce((a, d) => a + (d.hale - my) ** 2, 0);
  const slope = sxy / sxx;
  return {year, pts, r: sxy / Math.sqrt(sxx * syy), slope, icpt: my - slope * mx};
}
function day15(D, {Plot, d3}, width) {
  const {pts, slope, icpt, r} = uhcHale(D);
  const ext = d3.extent(pts, d => d.uhc);
  const label = pts.filter(d => d.iso3 === "SAU" || ["JPN", "YEM", "USA", "ARE", "EGY", "IRQ"].includes(d.iso3));
  return Plot.plot({
    width, height: Math.min(440, width * 0.75), marginLeft: 44, marginRight: 20, marginBottom: 40, style: {fontSize: "11px"},
    x: {label: "UHC service coverage index (0–100) →", grid: true, nice: true}, y: {label: "↑ Healthy life expectancy (years)", grid: true, nice: true},
    marks: [
      Plot.line([ext[0], ext[1]].map(x => ({x, y: icpt + slope * x})), {x: "x", y: "y", stroke: SAND, strokeWidth: 2}),
      Plot.text([{x: ext[1], y: icpt + slope * ext[1]}], {x: "x", y: "y", text: () => `r = ${fmt(r, 2)}`, dy: -10, textAnchor: "end", fill: SAND_DEEP, fontWeight: 700}),
      Plot.dot(pts.filter(d => d.iso3 !== "SAU"), {x: "uhc", y: "hale", r: 5.5, fill: fillOf, stroke: "white"}),
      Plot.dot(pts.filter(d => d.iso3 === "SAU"), {x: "uhc", y: "hale", r: 7.5, fill: GREEN, stroke: "white", strokeWidth: 1.5}),
      Plot.text(label, {x: "uhc", y: "hale", text: "country", dy: -10, fill: d => (d.iso3 === "SAU" ? GREEN : MUTED), fontWeight: d => (d.iso3 === "SAU" ? 700 : 500)}),
      Plot.tip(pts, Plot.pointer({x: "uhc", y: "hale", title: d => `${d.country}\nUHC index ${fmt(d.uhc, 0)}\nHealthy life expectancy ${fmt(d.hale, 1)}`})),
    ],
  });
}

// ---- Day 16 · Causation: vaccines did not cause the whole fall ---------------
function measlesU5(D) {
  const m = D.measles.filter(d => d.source === "world_bank" && d.sex === "both" && d.iso3 === "SAU");
  const src = D.site.indicators.under5_mortality.primary;
  const u = D.u5.filter(d => d.source === src && d.sex === "both" && d.iso3 === "SAU");
  const path = m.map(d => ({year: d.year, cov: d.value, u5: u.find(x => x.year === d.year)?.value})).filter(d => d.u5 != null && d.year >= 2000).sort((a, b) => a.year - b.year);
  return {path, first: path[0], last: path.at(-1)};
}
function day16(D, {Plot}, width) {
  const {path} = measlesU5(D);
  const lab = path.filter((d, i) => i === 0 || i === path.length - 1 || d.year % 5 === 0);
  return Plot.plot({
    width, height: Math.min(420, width * 0.78), marginLeft: 44, marginRight: 30, marginBottom: 40, style: {fontSize: "11px"},
    x: {label: "Measles vaccine coverage, % of children →", domain: [90, 100], grid: true},
    y: {label: "↑ Under-5 deaths per 1,000 live births", domain: [0, Math.ceil(path[0].u5 / 5) * 5 + 2], grid: true},
    marks: [
      Plot.line(path, {x: "cov", y: "u5", stroke: GREEN, strokeOpacity: 0.55, marker: "dot"}),
      Plot.dot([path[0], path.at(-1)], {x: "cov", y: "u5", r: 6, fill: GREEN, stroke: "white"}),
      Plot.text(lab, {x: "cov", y: "u5", text: d => String(d.year), dx: -10, textAnchor: "end", fill: MUTED}),
      Plot.tip(path, Plot.pointer({x: "cov", y: "u5", title: d => `${d.year}\nMeasles coverage ${fmt(d.cov, 0)}%\nUnder-5 mortality ${fmt(d.u5, 1)}`})),
    ],
  });
}

// ---- Day 17 · Remake: the health budget, without the pie ---------------------
function budget(D) {
  const g = id => D.odp.filter(d => d.indicator_id === id && d.geography_level === "national").sort((a, b) => a.year - b.year);
  const moh = g("moh_budget_bn_sar"), share = g("moh_budget_share_pct");
  const rows = moh.map(d => ({year: d.year, moh: d.value, share: share.find(s => s.year === d.year)?.value}));
  return {rows, first: rows[0], last: rows.at(-1)};
}
function day17(D, {Plot, html, d3}, width) {
  const {rows, last} = budget(D);
  const narrow = width < 560, pieW = narrow ? width : 170, barW = narrow ? width : width - pieW - 24;
  const pie = d3.pie().sort(null)([last.share, 100 - last.share]), arc = d3.arc().innerRadius(0).outerRadius(60);
  const svg = d3.create("svg").attr("width", 140).attr("height", 140).attr("viewBox", [-70, -70, 140, 140]);
  svg.selectAll("path").data(pie).join("path").attr("d", arc).attr("fill", (d, i) => (i === 0 ? "#c9c9c9" : "#ececec")).attr("stroke", "white");
  svg.append("text").attr("text-anchor", "middle").attr("dy", "0.35em").attr("fill", "#999").attr("font-size", 11).text(`${last.share}%`);
  const after = Plot.plot({
    width: barW, height: 300, marginLeft: 40, marginTop: 34, marginBottom: 30, style: {fontSize: "11.5px"},
    x: {label: null, tickFormat: "d", padding: 0.3}, y: {label: "↑ MOH budget, billion SAR", grid: true, domain: [0, Math.ceil(last.moh / 20) * 20 + 10]},
    marks: [
      Plot.barY(rows, {x: "year", y: "moh", fill: d => (d.year === last.year ? GREEN : "#9fc9b8"), rx: 2}),
      Plot.text(rows, {x: "year", y: "moh", text: d => fmt(d.moh, 0), dy: -8, fill: INK, fontWeight: 600}),
      Plot.text(rows, {x: "year", y: "moh", text: d => `${fmt(d.share, 1)}%`, dy: 12, fill: "white", fontSize: 10.5}),
      Plot.ruleY([0]),
      Plot.tip(rows, Plot.pointerX({x: "year", y: "moh", title: d => `${d.year}\n${fmt(d.moh, 1)} billion SAR\n${fmt(d.share, 1)}% of government spending`})),
    ],
  });
  return html`<div class="ch-remake" style="grid-template-columns:${narrow ? "1fr" : `${pieW}px 1fr`}">
    <div class="ch-remake-before"><div class="ch-ms-k">Before</div><div class="ch-ms-t">The usual pie: one year, one share</div>${svg.node()}</div>
    <div><div class="ch-ms-k">After</div><div class="ch-ms-t">The budget over time, with its share of government spending inside each bar</div>${after}</div>
  </div>`;
}

// ---- Day 18 · Partner: Saudi Open Data: caesarean births ---------------------
export function csection(D) {
  const b = D.odp.filter(d => d.indicator_id === "live_births"), c = D.odp.filter(d => d.indicator_id === "live_births_caesarean");
  const year = d3max(c.map(d => d.year));
  const rate = (region, sector) => {
    const x = b.find(d => d.year === year && d.region_en === region && d.sector === sector)?.value, y = c.find(d => d.year === year && d.region_en === region && d.sector === sector)?.value;
    return x && y != null ? y / x : null;
  };
  const regions = [...new Set(b.filter(d => d.geography_level === "region" && d.year === year).map(d => d.region_en))];
  const rows = regions.map(r => ({region: r, total: rate(r, "total"), moh: rate(r, "moh"), private: rate(r, "private")})).filter(d => d.total != null).sort((a, z) => z.total - a.total);
  return {year, rows, nat: {total: rate("Saudi Arabia", "total"), moh: rate("Saudi Arabia", "moh"), private: rate("Saudi Arabia", "private")}};
}
function day18(D, {Plot}, width) {
  const {rows, nat} = csection(D);
  const long = rows.flatMap(d => [["moh", "Ministry of Health", GREEN], ["private", "Private", INK_GREEN]].filter(([k]) => d[k] != null).map(([k, label, color]) => ({region: d.region, label, color, v: d[k]})));
  return Plot.plot({
    width, height: rows.length * 26 + 60, marginLeft: 112, marginRight: 20, marginTop: 40, style: {fontSize: "11.5px"},
    x: {axis: "top", domain: [0.2, 0.7], tickFormat: "%", grid: true, label: "share of live births by caesarean section"},
    y: {domain: rows.map(d => d.region), label: null, tickSize: 0},
    marks: [
      Plot.ruleX([nat.total], {stroke: SAND_DEEP, strokeDasharray: "4 3"}),
      Plot.text([nat.total], {x: d => d, frameAnchor: "bottom", dy: 14, text: d => `National ${pct(d)}`, fill: SAND_DEEP, fontWeight: 600}),
      Plot.link(rows.filter(d => d.moh != null && d.private != null), {y1: "region", y2: "region", x1: "moh", x2: "private", stroke: "#d9d3c4", strokeWidth: 3}),
      Plot.dot(long, {y: "region", x: "v", r: 6, fill: "color", stroke: "white"}),
      Plot.dot(rows, {y: "region", x: "total", r: 3, fill: SAND}),
      Plot.tip(rows, Plot.pointerY({y: "region", x: "total", title: d => `${d.region}\nAll births ${pct(d.total)} caesarean\nMOH ${d.moh != null ? pct(d.moh) : "–"} · private ${d.private != null ? pct(d.private) : "–"}`})),
    ],
  });
}

// ---- Day 19 · Evolution: maternal mortality --------------------------------
function maternal(D) {
  const rows = D.mmr.filter(d => d.source === "world_bank" && d.sex === "both" && D.site.gcc.includes(d.iso3) && d.year >= 2000);
  const sau = rows.filter(d => d.iso3 === "SAU").sort((a, b) => a.year - b.year);
  const peak = sau.filter(d => d.year >= 2019).reduce((a, b) => (b.value > a.value ? b : a));
  return {rows, sau, first: sau[0], last: sau.at(-1), peak};
}
function day19(D, {Plot, d3}, width) {
  const {rows, sau} = maternal(D);
  const others = rows.filter(d => d.iso3 !== "SAU");
  const ends = latestBy(rows).map(d => ({...d, name: short(d.country)}));
  const y = d3.scaleLinear([0, d3.max(rows, d => d.value) * 1.08], [300, 20]);
  const lab = spread(ends, y, 14);
  return Plot.plot({
    width, height: 340, marginLeft: 40, marginRight: 120, marginTop: 20, marginBottom: 30, style: {fontSize: "11.5px"},
    x: {label: null, tickFormat: "d", ticks: 6}, y: {label: "↑ Maternal deaths per 100,000 live births", grid: true, domain: y.domain()},
    marks: [
      Plot.areaY(sau.filter(d => d.year >= 2019 && d.year <= 2022), {x: "year", y1: 0, y2: d => y.domain()[1], fill: SAND_LIGHT}),
      Plot.text([2020.5], {x: d => d, y: y.domain()[1], text: () => "COVID-19", dy: 10, fill: SAND_DEEP, fontSize: 10.5}),
      Plot.line(others, {x: "year", y: "value", z: "iso3", stroke: GREY, strokeWidth: 1.25}),
      Plot.line(sau, {x: "year", y: "value", stroke: GREEN, strokeWidth: 3}),
      Plot.text(lab, {x: "year", y: "ly", text: d => `${fmt(d.value, 0)} ${d.name}`, dx: 8, textAnchor: "start", fill: d => (d.iso3 === "SAU" ? GREEN : MUTED), fontWeight: d => (d.iso3 === "SAU" ? 700 : 500)}),
      Plot.tip(rows, Plot.pointer({x: "year", y: "value", title: d => `${short(d.country)}, ${d.year}\n${fmt(d.value, 0)} per 100,000 live births`})),
    ],
  });
}

// ---- Day 20 · Global change: the life expectancy lead ------------------------
function leGap(D) {
  const g = iso => D.le.filter(d => d.source === "world_bank" && d.sex === "both" && d.iso3 === iso);
  const s = g("SAU"), w = g("WLD");
  const rows = s.map(d => ({year: d.year, sau: d.value, wld: w.find(x => x.year === d.year)?.value})).filter(d => d.wld != null && d.year >= 2000)
    .map(d => ({...d, gap: d.sau - d.wld})).sort((a, b) => a.year - b.year);
  return {rows, first: rows[0], last: rows.at(-1)};
}
function day20(D, {Plot}, width) {
  const {rows} = leGap(D);
  return Plot.plot({
    width, height: 320, marginLeft: 40, marginTop: 24, marginBottom: 30, style: {fontSize: "11.5px"},
    x: {label: null, tickFormat: "d", padding: 0.2, ticks: 6, interval: 1}, y: {label: "↑ Years ahead of the world average", grid: true, nice: true},
    marks: [
      Plot.barY(rows, {x: "year", y: "gap", fill: d => (d.year === rows.at(-1).year || d.year === rows[0].year ? GREEN : "#9fc9b8"), rx: 1.5}),
      Plot.text([rows[0], rows.at(-1)], {x: "year", y: "gap", text: d => `+${fmt(d.gap, 1)}`, dy: -8, fill: GREEN, fontWeight: 700}),
      Plot.ruleY([0]),
      Plot.tip(rows, Plot.pointerX({x: "year", y: "gap", title: d => `${d.year}\nSaudi Arabia ${fmt(d.sau, 1)} · world ${fmt(d.wld, 1)}\nGap ${fmt(d.gap, 1)} years`})),
    ],
  });
}

// ---- Day 21 · Historical: forty years of deaths (IHME GBD) -------------------
function gbdDeaths(D) {
  const rows = D.gbd.filter(d => d.iso3 === "SAU" && d.measure === "deaths" && d.metric === "rate" && d.age === "age_standardized" && d.cause === "All causes" && d.sex === "both").sort((a, b) => a.year - b.year);
  return {rows, first: rows[0], last: rows.at(-1), y2019: rows.find(d => d.year === 2019), y2020: rows.find(d => d.year === 2020)};
}
function day21(D, {Plot}, width) {
  const {rows, y2020} = gbdDeaths(D);
  return Plot.plot({
    width, height: 340, marginLeft: 44, marginTop: 24, marginBottom: 30, style: {fontSize: "11.5px"},
    x: {label: null, tickFormat: "d", ticks: 8}, y: {label: "↑ Deaths per 100,000 people (age-standardised)", grid: true, zero: true},
    marks: [
      Plot.areaY(rows, {x: "year", y1: "lower", y2: "upper", fill: GREEN, fillOpacity: 0.14}),
      Plot.line(rows, {x: "year", y: "value", stroke: GREEN, strokeWidth: 2.5}),
      y2020 ? Plot.dot([y2020], {x: "year", y: "value", r: 5, fill: "#c2701c", stroke: "white"}) : null,
      y2020 ? Plot.text([y2020], {x: "year", y: "value", text: () => "2020: COVID-19", dy: -12, textAnchor: "end", fill: "#c2701c", fontWeight: 600}) : null,
      Plot.ruleY([0]),
      Plot.tip(rows, Plot.pointerX({x: "year", y: "value", title: d => `${d.year}\n${fmt(d.value, 0)} per 100,000 (${fmt(d.lower, 0)}–${fmt(d.upper, 0)})`})),
    ],
  });
}

// ---- Day 22 · New tool: regional small multiples in raw D3 -------------------
function phcPerPerson(D) {
  const pop = D.pop.filter(d => String(d.approx).toLowerCase() !== "true"), v = D.odp.filter(d => d.indicator_id === "phc_visits" && d.geography_level === "region");
  const rows = v.map(d => { const p = pop.find(x => x.region_en === d.region_en && x.year === d.year); return p ? {region: d.region_en, year: d.year, per: d.value / p.population} : null; }).filter(Boolean);
  const years = [...new Set(rows.map(d => d.year))].sort();
  const regions = [...new Set(rows.map(d => d.region))].map(r => {
    const s = rows.filter(d => d.region === r).sort((a, b) => a.year - b.year);
    return {region: r, s, first: s[0], last: s.at(-1)};
  }).sort((a, b) => b.last.per - a.last.per);
  return {years, regions};
}
function day22(D, {d3}, width) {
  const {years, regions} = phcPerPerson(D);
  const cols = width >= 760 ? 5 : width >= 480 ? 3 : 2, gap = 14, cw = Math.floor((width - gap * (cols - 1)) / cols), ch = 92;
  const rowsN = Math.ceil(regions.length / cols), H = rowsN * (ch + 26);
  const x = d3.scaleLinear(d3.extent(years), [6, cw - 34]);
  const y = d3.scaleLinear([0, d3.max(regions, r => d3.max(r.s, d => d.per)) * 1.1], [ch - 4, 6]);
  const svg = d3.create("svg").attr("width", width).attr("height", H).attr("viewBox", [0, 0, width, H]).attr("role", "img")
    .style("font", "11px 'IBM Plex Sans', sans-serif").style("max-width", "100%").style("height", "auto");
  const line = d3.line().x(d => x(d.year)).y(d => y(d.per));
  regions.forEach((r, i) => {
    const g = svg.append("g").attr("transform", `translate(${(i % cols) * (cw + gap)},${Math.floor(i / cols) * (ch + 26)})`);
    g.append("text").attr("y", 11).attr("font-weight", 600).attr("fill", INK).text(r.region);
    const p = g.append("g").attr("transform", "translate(0,16)");
    p.append("rect").attr("width", cw).attr("height", ch).attr("fill", "#fff").attr("stroke", "#e6dfcf").attr("rx", 6);
    p.append("line").attr("x1", 4).attr("x2", cw - 4).attr("y1", y(2)).attr("y2", y(2)).attr("stroke", "#eee6d4");
    p.append("path").attr("d", line(r.s)).attr("fill", "none").attr("stroke", r.last.per >= r.first.per ? GREEN : "#c2701c").attr("stroke-width", 2);
    p.append("circle").attr("cx", x(r.last.year)).attr("cy", y(r.last.per)).attr("r", 3).attr("fill", r.last.per >= r.first.per ? GREEN : "#c2701c");
    p.append("text").attr("x", x(r.last.year) + 6).attr("y", y(r.last.per)).attr("dy", "0.35em").attr("font-weight", 700).attr("fill", INK).text(fmt(r.last.per, 1));
    p.append("title").text(r.s.map(d => `${d.year}: ${fmt(d.per, 2)} visits per resident`).join("\n"));
  });
  return svg.node();
}

// ---- Day 23 · Seasons: Hajj moves through the solar year ---------------------
// Tabular Islamic calendar (accurate to a day or two against the Umm al-Qura calendar).
function hijriToDate(y, m, d) {
  const jd = d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948439.5 - 1;
  return new Date((jd - 2440587.5) * 86400000);
}
export function hajjDates(from = 1990, to = 2060) {
  const out = [];
  for (let h = 1405; h <= 1490; h++) {
    const dt = hijriToDate(h, 12, 9);
    const yr = dt.getUTCFullYear();
    if (yr < from || yr > to) continue;
    const doy = Math.floor((dt - Date.UTC(yr, 0, 1)) / 86400000);
    out.push({year: yr, doy, date: dt, month: dt.getUTCMonth()});
  }
  return out;
}
function day23(D, {Plot}, width) {
  const pts = hajjDates();
  const now = new Date().getUTCFullYear();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mStart = months.map((m, i) => ({m, doy: Math.floor((Date.UTC(2001, i, 1) - Date.UTC(2001, 0, 1)) / 86400000)}));
  return Plot.plot({
    width, height: 380, marginLeft: 40, marginRight: 14, marginTop: 20, marginBottom: 30, style: {fontSize: "11.5px"},
    x: {label: null, tickFormat: "d", ticks: 8, domain: [1990, 2060]},
    y: {domain: [0, 365], reverse: true, ticks: mStart.map(d => d.doy), tickFormat: d => mStart.find(m => m.doy === d)?.m, label: null},
    marks: [
      Plot.rectY([{y1: 152, y2: 244}], {x1: 1990, x2: 2060, y1: "y1", y2: "y2", fill: "#f6e2c7"}),
      Plot.text([{y: 152}], {x: 2059, y: "y", text: () => "Summer (Jun–Aug)", textAnchor: "end", dy: 10, fill: "#c2701c", fontWeight: 600}),
      Plot.ruleX([now], {stroke: INK, strokeDasharray: "3 3"}),
      Plot.text([now], {x: d => d, y: 0, text: () => "Today", dy: -8, fill: INK}),
      Plot.dot(pts, {x: "year", y: "doy", r: 3.5, fill: d => (d.year <= now ? GREEN : "white"), stroke: GREEN}),
      Plot.tip(pts, Plot.pointer({x: "year", y: "doy", title: d => `Hajj ${d.year}: about ${d.date.toLocaleDateString("en-GB", {day: "numeric", month: "long", timeZone: "UTC"})}`})),
    ],
  });
}
export function hajjSeasonFacts() {
  const now = new Date().getUTCFullYear();
  const pts = hajjDates(now, 2075);
  const summer = d => d.month >= 5 && d.month <= 7;
  const lastSummer = hajjDates(1990, now).filter(summer).at(-1);
  const nextSummer = pts.find(d => d.year > now && summer(d) && !summer(pts.find(p => p.year === d.year - 1) ?? {month: -1}));
  return {lastSummer, nextSummer};
}

// ---- Day 24 · Partner: GASTAT: who lives in each region ----------------------
function census(D) {
  const year = 2022;
  const rows = D.gastat.filter(d => d.year === year && d.geography_level === "region" && d.sex !== "both" && d.nationality !== "all");
  const regions = [...new Set(rows.map(d => d.region_en))].map(r => {
    const g = (sex, nat) => rows.find(d => d.region_en === r && d.sex === sex && d.nationality === nat)?.population ?? 0;
    return {region: r, ms: g("male", "saudi"), mn: g("male", "non_saudi"), fs: g("female", "saudi"), fn: g("female", "non_saudi")};
  }).map(d => ({...d, total: d.ms + d.mn + d.fs + d.fn})).sort((a, b) => b.total - a.total);
  const nat = D.gastat.filter(d => d.year === year && d.geography_level === "national");
  const n = (sex, nat_) => nat.find(d => d.sex === sex && d.nationality === nat_)?.population;
  return {year, regions, nonSaudiMale: n("male", "non_saudi") / n("both", "non_saudi"), saudiMale: n("male", "saudi") / n("both", "saudi"), nonSaudiShare: n("both", "non_saudi") / n("both", "all")};
}
function day24(D, {Plot}, width) {
  const {regions} = census(D);
  const bars = regions.flatMap(d => [
    {region: d.region, x1: -d.ms, x2: 0, fill: GREEN, label: "Saudi men", v: d.ms},
    {region: d.region, x1: -d.ms - d.mn, x2: -d.ms, fill: SAND, label: "Non-Saudi men", v: d.mn},
    {region: d.region, x1: 0, x2: d.fs, fill: GREEN, label: "Saudi women", v: d.fs},
    {region: d.region, x1: d.fs, x2: d.fs + d.fn, fill: SAND, label: "Non-Saudi women", v: d.fn},
  ]);
  const narrow = width < 520;
  return Plot.plot({
    width, height: regions.length * 26 + 60, marginLeft: narrow ? 96 : 116, marginRight: 14, marginTop: 40, style: {fontSize: "11.5px"},
    x: {axis: "top", tickFormat: d => `${fmt(Math.abs(d) / 1e6, 1)}M`, grid: true, ticks: narrow ? 4 : 8, label: "← Men · Women →", labelAnchor: "center",
      domain: (m => [-m, m])(Math.max(...regions.map(d => Math.max(d.ms + d.mn, d.fs + d.fn))) * 1.02)},
    y: {domain: regions.map(d => d.region), label: null, tickSize: 0, padding: 0.18},
    marks: [
      Plot.barX(bars, {y: "region", x1: "x1", x2: "x2", fill: "fill"}),
      Plot.ruleX([0], {stroke: "white", strokeWidth: 2}),
      Plot.tip(bars, Plot.pointer({y: "region", x: d => (d.x1 + d.x2) / 2, title: d => `${d.region}\n${d.label}: ${fmt(d.v)}`})),
    ],
  });
}

// ---- Day 25 · Space: hospital beds per 10,000 residents ---------------------
function bedsPer10k(D) {
  const pop = D.pop.filter(d => String(d.approx).toLowerCase() !== "true");
  const b = D.odp.filter(d => d.indicator_id === "hospital_beds" && d.geography_level === "region");
  const year = d3max(pop.filter(d => d.region_en !== "Saudi Arabia").map(d => d.year).filter(y => b.some(x => x.year === y && x.sector === "private")));
  const regions = Object.keys(TILES).map(r => {
    const moh = b.find(d => d.region_en === r && d.year === year && d.sector === "moh")?.value ?? 0;
    const priv = b.find(d => d.region_en === r && d.year === year && d.sector === "private")?.value ?? 0;
    const p = pop.find(d => d.region_en === r && d.year === year)?.population;
    return {region: r, col: TILES[r][0], row: TILES[r][1], beds: moh + priv, pop: p, rate: p ? (moh + priv) / p * 1e4 : null};
  });
  return {year, regions};
}
function day25(D, {html, d3}, width) {
  const {regions} = bedsPer10k(D);
  const color = d3.scaleSequential(d3.extent(regions, d => d.rate), t => d3.interpolateRgb("#e7f1ec", "#0b5a40")(t));
  const cols = 4, th = Math.max(80, Math.min(108, (width / cols) * 0.7));
  const grid = html`<div class="ch-tiles" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr)); grid-auto-rows: ${th}px;"></div>`;
  const ext = d3.extent(regions, d => d.rate);
  for (const d of regions) {
    const dark = (d.rate - ext[0]) / (ext[1] - ext[0]) > 0.5;
    grid.append(html`<div class="ch-tile" style="grid-column:${d.col + 1}; grid-row:${d.row + 1}; background:${color(d.rate)}; border-color:${color(d.rate)}; color:${dark ? "white" : INK}"
      title=${`${d.region}: ${fmt(d.rate, 1)} beds per 10,000 residents (${fmt(d.beds)} beds, ${fmt(d.pop)} people)`}>
      <div class="ch-tile-name" style="color:inherit">${width < 480 ? d.region.replace("Northern Borders", "N. Borders").replace("Eastern Province", "Eastern") : d.region}</div>
      <div class="ch-tile-num" style="color:inherit">${fmt(d.rate, 1)}</div>
      <div class="ch-tile-share" style="color:inherit; opacity:.8">per 10,000</div>
    </div>`);
  }
  const stops = d3.range(0, 1.01, 0.25).map(t => color(ext[0] + t * (ext[1] - ext[0])));
  return html`<div>${grid}<div class="ch-key"><span>${fmt(ext[0], 0)}</span><span style="display:inline-block;width:140px;height:10px;border-radius:3px;background:linear-gradient(90deg,${stops.join(",")})"></span><span>${fmt(ext[1], 0)} beds per 10,000 residents · tiles sit roughly where each region is on the map</span></div></div>`;
}

// ---- Day 26 · Trend: NCD mortality and the SDG target ------------------------
function ncdTarget(D) {
  const s = D.ncd.filter(d => d.source === "who_gho" && d.sex === "both" && d.iso3 === "SAU").sort((a, b) => a.year - b.year);
  const base = s.find(d => d.year === 2015), last = s.at(-1);
  const target = base.value * (2 / 3);
  const path = [{year: last.year, value: last.value}, {year: 2030, value: target}];
  const needed = (last.value - target) / (2030 - last.year);
  return {s, base, last, target, path, needed};
}
function day26(D, {Plot}, width) {
  const {s, base, target, path} = ncdTarget(D);
  return Plot.plot({
    width, height: 340, marginLeft: 40, marginRight: 20, marginTop: 24, marginBottom: 30, style: {fontSize: "11.5px"},
    x: {label: null, tickFormat: "d", domain: [2000, 2030], ticks: 7}, y: {label: "↑ Probability of dying of an NCD between 30 and 70 (%)", grid: true, domain: [0, 20]},
    marks: [
      Plot.ruleY([target], {stroke: SAND_DEEP, strokeDasharray: "4 3"}),
      Plot.text([target], {x: 2000.3, y: d => d, text: d => `SDG 2030 target: ${fmt(d, 1)}% (a third below 2015)`, textAnchor: "start", dy: -8, fill: SAND_DEEP, fontWeight: 600}),
      Plot.line(path, {x: "year", y: "value", stroke: SAND_DEEP, strokeDasharray: "2 4", strokeWidth: 2}),
      Plot.line(s, {x: "year", y: "value", stroke: GREEN, strokeWidth: 2.75}),
      Plot.dot([base], {x: "year", y: "value", r: 4, fill: "white", stroke: GREEN, strokeWidth: 2}),
      Plot.text([base], {x: "year", y: "value", text: d => `2015 baseline ${fmt(d.value, 1)}%`, dy: -14, fill: GREEN}),
      Plot.dot(s.slice(-1), {x: "year", y: "value", r: 5, fill: GREEN}),
      Plot.ruleY([0]),
      Plot.tip(s, Plot.pointerX({x: "year", y: "value", title: d => `${d.year}: ${fmt(d.value, 1)}%`})),
    ],
  });
}

// ---- Day 27 · Animation: GCC under-5 mortality, year by year -----------------
export function u5gcc(D) {
  const src = D.site.indicators.under5_mortality.primary;
  const rows = D.u5.filter(d => d.source === src && d.sex === "both" && D.site.gcc.includes(d.iso3) && d.year >= 2000);
  const years = [...new Set(rows.map(d => d.year))].sort();
  return {rows, years};
}
function day27(D, {Plot, html, d3}, width) {
  const {rows, years} = u5gcc(D);
  const max = d3.max(rows, d => d.value);
  const frame = y => {
    const r = rows.filter(d => d.year === y).sort((a, b) => b.value - a.value);
    return Plot.plot({
      width, height: 260, marginLeft: 96, marginRight: 50, marginTop: 10, style: {fontSize: "12px"},
      x: {domain: [0, max], grid: true, label: "Under-5 deaths per 1,000 live births →"}, y: {domain: r.map(d => short(d.country)), label: null, tickSize: 0},
      marks: [
        Plot.barX(r, {y: d => short(d.country), x: "value", fill: d => (d.iso3 === "SAU" ? GREEN : GREY), rx: 2}),
        Plot.text(r, {y: d => short(d.country), x: "value", text: d => fmt(d.value, 1), dx: 6, textAnchor: "start", fontWeight: 600}),
        Plot.text([y], {frameAnchor: "bottom-right", dx: -4, dy: -26, text: d => String(d), fontSize: 44, fontWeight: 600, fill: "#e6dfcf", fontFamily: "IBM Plex Serif"}),
      ],
    });
  };
  const holder = html`<div></div>`;
  const btn = html`<button class="ch-play" type="button">▶ Play</button>`;
  const slider = html`<input type="range" min=${years[0]} max=${years.at(-1)} step="1" value=${years[0]} aria-label="Year">`;
  const show = y => { holder.replaceChildren(frame(+y)); slider.value = y; };
  let timer = null;
  btn.onclick = () => {
    if (timer) { clearInterval(timer); timer = null; btn.textContent = "▶ Play"; return; }
    let y = +slider.value >= years.at(-1) ? years[0] : +slider.value;
    btn.textContent = "❚❚ Pause";
    timer = setInterval(() => { show(y); y++; if (y > years.at(-1)) { clearInterval(timer); timer = null; btn.textContent = "▶ Replay"; } }, 450);
  };
  slider.oninput = () => show(slider.value);
  show(years.at(-1));
  return html`<div><div class="ch-anim-controls">${btn}${slider}</div>${holder}</div>`;
}

// ---- Day 28 · Modeling: life expectancy to 2030 ------------------------------
function leModel(D) {
  const s = D.le.filter(d => d.source === "world_bank" && d.sex === "both" && d.iso3 === "SAU" && d.year >= 2000).sort((a, b) => a.year - b.year);
  const fit = s.filter(d => d.year !== 2020 && d.year !== 2021);
  const n = fit.length, mx = fit.reduce((a, d) => a + d.year, 0) / n, my = fit.reduce((a, d) => a + d.value, 0) / n;
  const sxx = fit.reduce((a, d) => a + (d.year - mx) ** 2, 0);
  const b = fit.reduce((a, d) => a + (d.year - mx) * (d.value - my), 0) / sxx, a0 = my - b * mx;
  const se = Math.sqrt(fit.reduce((a, d) => a + (d.value - (a0 + b * d.year)) ** 2, 0) / (n - 2));
  const t = 2.08; // two-sided 95%, about 21 degrees of freedom
  const proj = [];
  for (let y = 2000; y <= 2030; y++) {
    const yhat = a0 + b * y, h = t * se * Math.sqrt(1 + 1 / n + (y - mx) ** 2 / sxx);
    proj.push({year: y, fit: yhat, lo: yhat - h, hi: yhat + h});
  }
  return {s, proj, slope: b, p2030: proj.at(-1), last: s.at(-1)};
}
function day28(D, {Plot}, width) {
  const {s, proj, last} = leModel(D);
  const future = proj.filter(d => d.year >= last.year);
  return Plot.plot({
    width, height: 340, marginLeft: 40, marginRight: 50, marginTop: 24, marginBottom: 30, style: {fontSize: "11.5px"},
    x: {label: null, tickFormat: "d", domain: [2000, 2030], ticks: 7}, y: {label: "↑ Life expectancy at birth (years)", grid: true, nice: true},
    marks: [
      Plot.areaY(future, {x: "year", y1: "lo", y2: "hi", fill: GREEN, fillOpacity: 0.12}),
      Plot.line(proj, {x: "year", y: "fit", stroke: SAND_DEEP, strokeDasharray: "4 3"}),
      Plot.line(s, {x: "year", y: "value", stroke: GREEN, strokeWidth: 2.5}),
      Plot.dot(s.filter(d => d.year === 2020 || d.year === 2021), {x: "year", y: "value", r: 4, fill: "white", stroke: GREEN}),
      Plot.dot([proj.at(-1)], {x: "year", y: "fit", r: 5, fill: SAND_DEEP}),
      Plot.text([proj.at(-1)], {x: "year", y: "fit", text: d => fmt(d.fit, 1), dx: 8, textAnchor: "start", fill: SAND_DEEP, fontWeight: 700}),
      Plot.ruleX([last.year], {stroke: "#ccc"}),
      Plot.tip(proj, Plot.pointerX({x: "year", y: "fit", title: d => `${d.year}: trend ${fmt(d.fit, 1)} (${fmt(d.lo, 1)}–${fmt(d.hi, 1)})`})),
    ],
  });
}

// ---- Day 29 · Monochrome: suicide mortality ----------------------------------
function suicide(D) {
  const rows = D.suicide.filter(d => d.source === "un_sdg" && D.site.gcc.includes(d.iso3));
  const year = d3max(rows.map(d => d.year));
  const out = D.site.gcc.map(iso => {
    const g = sex => rows.find(d => d.iso3 === iso && d.year === year && d.sex === sex)?.value;
    const r = rows.find(d => d.iso3 === iso);
    return r ? {iso3: iso, country: short(r.country), male: g("male"), female: g("female"), both: g("both")} : null;
  }).filter(d => d && d.both != null).sort((a, b) => b.both - a.both);
  return {year, rows: out};
}
function day29(D, {Plot}, width) {
  const {rows} = suicide(D);
  const long = rows.flatMap(d => [["female", "Women", "#8fc3ab"], ["both", "Both sexes", GREEN], ["male", "Men", "#06402c"]].map(([k, l, c]) => ({country: d.country, sex: l, c, v: d[k]})).filter(x => x.v != null));
  return Plot.plot({
    width, height: rows.length * 40 + 60, marginLeft: 96, marginRight: 30, marginTop: 40, style: {fontSize: "12px"},
    x: {axis: "top", grid: true, label: "deaths per 100,000 people (age-standardised)", nice: true}, y: {domain: rows.map(d => d.country), label: null, tickSize: 0},
    marks: [
      Plot.link(rows, {y1: "country", y2: "country", x1: "female", x2: "male", stroke: "#cfe3d9", strokeWidth: 6, strokeLinecap: "round"}),
      Plot.dot(long, {y: "country", x: "v", r: d => (d.sex === "Both sexes" ? 4 : 7), fill: "c", stroke: "white", strokeWidth: 1.5}),
      Plot.text(rows, {y: "country", x: "male", text: d => fmt(d.male, 1), dx: 12, textAnchor: "start", fill: "#06402c", fontWeight: 700}),
      Plot.tip(long, Plot.pointer({y: "country", x: "v", title: d => `${d.country}, ${d.sex}\n${fmt(d.v, 1)} per 100,000`})),
    ],
  });
}

// ---- Day 30 · Partner: IHME: the burden of disease, with its uncertainty -----
function burden(D) {
  const rows = D.gbd.filter(d => d.measure === "dalys" && d.metric === "rate" && d.age === "age_standardized" && d.cause !== "All causes" && d.sex === "both");
  const year = d3max(rows.map(d => d.year));
  const NAME = {"Non-communicable diseases": "Non-communicable diseases", "Injuries": "Injuries", "Communicable, maternal, neonatal, and nutritional diseases": "Communicable, maternal, newborn and nutritional"};
  const pts = rows.filter(d => d.year === year).map(d => ({...d, group: NAME[d.cause] ?? d.cause, place: d.iso3 === "SAU" ? "Saudi Arabia" : "World"}));
  const g = (iso, c) => pts.find(d => d.iso3 === iso && d.cause === c);
  return {year, pts, g};
}
function day30(D, {Plot}, width) {
  const {pts} = burden(D);
  const order = ["Non-communicable diseases", "Communicable, maternal, newborn and nutritional", "Injuries"];
  const narrow = width < 560;
  const lab = narrow ? {"Communicable, maternal, newborn and nutritional": "Communicable", "Non-communicable diseases": "Non-communicable", "Injuries": "Injuries"} : {};
  return Plot.plot({
    width, height: 260, marginLeft: narrow ? 104 : 290, marginRight: 46, marginTop: 20, marginBottom: 40, style: {fontSize: "11.5px"},
    x: {label: "Healthy years lost (DALYs) per 100,000 people, age-standardised →", grid: true, nice: true, zero: true, tickFormat: "s"},
    y: {domain: order, label: null, tickSize: 0, tickFormat: d => lab[d] ?? d, padding: 0.3},
    marks: [
      ...[["SAU", -8, GREEN], ["WLD", 8, GREY]].flatMap(([iso, dy, c]) => [
        Plot.ruleY(pts.filter(d => d.iso3 === iso), {x1: "lower", x2: "upper", y: "group", dy, stroke: c, strokeWidth: 2.5}),
        Plot.dot(pts.filter(d => d.iso3 === iso), {x: "value", y: "group", dy, r: 6, fill: c, stroke: "white"}),
        Plot.text(pts.filter(d => d.iso3 === iso), {x: "upper", y: "group", dy, dx: 8, textAnchor: "start", text: d => fmt(d.value), fill: c, fontWeight: 600}),
      ]),
      Plot.tip(pts, Plot.pointer({x: "value", y: "group", title: d => `${d.place}: ${d.group}\n${fmt(d.value)} DALYs per 100,000\n95% interval ${fmt(d.lower)}–${fmt(d.upper)}`})),
    ],
  });
}

// ---- The built days ----------------------------------------------------------
export const DAYS = {
  1: {
    headline: D => {
      const p = workforce(D).profs, ph = p.find(d => d.id === "workforce_pharmacists"), doc = p.find(d => d.id === "workforce_physicians");
      return `${pct(ph.bySector.private / ph.total)} of pharmacists work in the private sector, but ${pct(doc.bySector.moh / doc.total)} of doctors work for the Ministry of Health`;
    },
    sub: D => `Who employs Saudi Arabia's health workforce, by profession, ${workforce(D).year}. Rows sorted by private-sector share.`,
    legend: SECTORS.map(s => [s.label, s.color]),
    note: "Pharmacy is the most private profession because most pharmacists work in community pharmacies. Nursing and medicine lean on the Ministry of Health's hospital network.",
    method: "Counts of staff by sector from the Ministry of Health Statistical Yearbook. Other government includes military, National Guard, university and other ministry hospitals.",
    source: "Ministry of Health, via the Saudi Open Data Platform",
    draw: day1,
  },
  2: {
    headline: D => {
      const r = docRows(D);
      const s = r.find(d => d.iso3 === "SAU");
      return r[0].iso3 === "SAU"
        ? `Saudi Arabia has ${fmt(s.value, 0)} doctors for every 10,000 people, the most in the GCC`
        : `Saudi Arabia has ${fmt(s.value, 0)} doctors for every 10,000 people, rank ${r.indexOf(s) + 1} of ${r.length} in the GCC`;
    },
    sub: () => "Medical doctors per 10,000 people, latest year each country reports. One figure is one doctor per 10,000.",
    note: "Years differ by country, so compare with care. Bahrain's latest figure is several years older than the others and much lower, so treat it with caution.",
    method: "Density of medical doctors (SDG indicator 3.c.1), from the UN SDG Global Database, which takes it from WHO's National Health Workforce Accounts. Values rounded to whole figures for the icons.",
    source: "UN SDG Global Database / WHO",
    draw: day2,
  },
  3: {
    headline: D => {
      const p = [...workforce(D).profs].sort((a, b) => b.saudiShare - a.saudiShare);
      const nurse = p.find(d => d.id === "workforce_nurses");
      return `${p[0].name} staff are ${pct(p[0].saudiShare)} Saudi; nurses, the biggest profession, are ${pct(nurse.saudiShare)}`;
    },
    sub: D => `Saudi and non-Saudi staff by profession, all sectors, ${workforce(D).year}. Column width shows the size of each profession.`,
    legend: [["Saudi", GREEN], ["Non-Saudi", SAND_LIGHT]],
    note: "Allied health (lab, radiology, therapy and similar roles) is almost fully Saudi. Nursing, medicine and midwifery still rely heavily on staff from abroad. Midwives are the thin column at the right; hover to see them.",
    method: "Ministry of Health, other government and private sector counts added together. The dashed line marks 50%.",
    source: "Ministry of Health, via the Saudi Open Data Platform",
    draw: day3,
  },
  4: {
    headline: D => {
      const {r0, r1, n, end} = slopeData(D);
      return r1 > r0
        ? `In 2000 Saudi Arabia had the GCC's ${ordinal(r0)} longest life expectancy. By ${end} it had the ${r1 === n ? "shortest" : ordinal(r1) + " longest"}`
        : `Saudi life expectancy moved from ${ordinal(r0)} to ${ordinal(r1)} in the GCC between 2000 and ${end}`;
    },
    sub: D => `Life expectancy at birth in years, 2000 and ${slopeData(D).end}, GCC countries.`,
    note: "Saudi Arabia gained about three years, but its neighbours gained more: Bahrain, Oman and Qatar each added six years or more. Saudi Arabia slipped from near the top to the bottom.",
    method: "WHO Global Health Observatory life expectancy estimates (both sexes). WHO models these years from vital registration and surveys, so small differences are within error.",
    source: "WHO Global Health Observatory",
    draw: day4,
  },
  5: {
    headline: D => {
      const {regions} = beds(D);
      const none = regions.filter(d => d.priv === 0).map(d => d.region);
      const top = [...regions].sort((a, b) => b.share - a.share)[0];
      return `${top.region} has the largest private share of hospital beds, ${pct(top.share)}${none.length ? `; ${listWords(none)} ${none.length === 1 ? "has" : "have"} none` : ""}`;
    },
    sub: D => `Hospital beds by region and sector, ${beds(D).year}. A tile map: each square is one of the 13 administrative regions.`,
    note: "Private hospitals cluster in Riyadh, the Eastern Province and Makkah. Most smaller regions depend almost entirely on Ministry of Health beds.",
    method: "Ministry of Health and private hospital beds from the Ministry of Health Statistical Yearbook. Other government hospitals are not broken down by region, so they are left out here.",
    source: "Ministry of Health, via the Saudi Open Data Platform",
    draw: day5,
  },
  6: {
    headline: D => {
      const {rows} = healthGap(D);
      const s = rows.find(d => d.iso === "SAU");
      const last = rows.at(-1).iso === "SAU";
      return `A Saudi newborn can expect ${fmt(s.hale, 1)} years in full health${last ? ", the fewest in the GCC" : ""}, and ${fmt(s.gap, 1)} more in less than full health`;
    },
    sub: D => `Healthy life expectancy (filled dot) and life expectancy (open dot) at birth, ${healthGap(D).year}. The sand bar is the years lived with illness or disability.`,
    note: "The gap is about 11 to 13 years in every GCC country. The difference between countries is mainly in healthy years, not in the gap.",
    method: "WHO's healthy life expectancy (HALE) and life expectancy at birth, both sexes. HALE subtracts the years lived with disease and injury, weighted by severity.",
    source: "WHO Global Health Observatory",
    draw: day6,
  },
  7: {
    headline: D => {
      const m = multiscale(D), s = m.intl.find(d => d.iso3 === "SAU"), moh = m.sectors.find(d => d.key === "moh");
      const top2 = m.regions.slice(0, 2), share = (top2[0].total + top2[1].total) / m.regions.reduce((a, r) => a + r.total, 0);
      return `Saudi Arabia has ${fmt(s.value, 1)} hospital beds per 1,000 people. ${pct(moh.value / m.total)} are Ministry of Health beds, and ${top2[0].region} and ${top2[1].region} hold ${pct(share)} of the regional total`;
    },
    sub: () => "One measure at three scales: Saudi Arabia among 20 comparison countries, then its beds by sector, then by region.",
    note: "Saudi Arabia sits in the upper half of the comparison group, level with the UK and a little below the US; Japan is far ahead of everyone. Inside the Kingdom, beds follow the population: the two biggest regions hold about a third of them.",
    method: "Panel 1 is World Bank beds per 1,000 people, latest year each country reports. Panels 2 and 3 are counts from the Ministry of Health Statistical Yearbook. Regional figures cover MOH and private beds only, because other government beds are not reported by region.",
    source: "World Bank; Ministry of Health via the Saudi Open Data Platform",
    draw: day7,
  },
  8: {
    headline: D => {
      const {first, last} = u5(D);
      return `Under-5 deaths in Saudi Arabia fell from ${fmt(first.value, 1)} to ${fmt(last.value, 1)} per 1,000 births since ${first.year}, a ${pct(1 - last.value / first.value)} drop`;
    },
    sub: D => `Under-5 mortality per 1,000 live births, Saudi Arabia, ${u5(D).first.year}–${u5(D).last.year}. One wedge per year, clockwise from the top; the dashed line is the world average.`,
    legend: [["Saudi Arabia", GREEN], ["World", INK]],
    note: "Each year's wedge is shorter than the last. The Saudi rate has stayed far inside the world line the whole time, and the gap has narrowed only because the world improved too.",
    method: "UN Inter-agency Group for Child Mortality Estimation (IGME) modelled estimates, published by the World Bank. Wedge length uses a radial scale so area tracks the value.",
    source: "World Bank / UN IGME",
    draw: day8,
  },
  9: {
    headline: D => {
      const {pts} = wealth(D), s = pts.find(d => d.iso3 === "SAU"), us = pts.find(d => d.iso3 === "USA");
      return `Saudi Arabia spends ${fmt(s.spend, 1)}% of GDP on health${us ? `, a third of the US share of ${fmt(us.spend, 1)}%,` : ""} and lives ${us && s.le - us.le > 1 ? "longer" : "about as long"}`;
    },
    sub: D => `Current health spending as a share of GDP against life expectancy at birth, ${wealth(D).year}, 20 comparison countries.`,
    note: "More spending does not buy proportionally longer lives. The United States spends the most by far, while Kuwait, the UAE and Qatar reach higher life expectancy on a third or less of that share.",
    method: "World Bank indicators SH.XPD.CHEX.GD.ZS (from the WHO Global Health Expenditure Database) and SP.DYN.LE00.IN, same year for both. Share of GDP falls when GDP rises, so oil-price swings move the Gulf points left and right.",
    source: "World Bank",
    draw: day9,
  },
  10: {
    headline: D => {
      const {heat} = hajj(D), pre = heat.filter(d => !d.restricted && d.year < 2023), last = heat.at(-1);
      return `Heat illness at Hajj jumped from ${fmt(pre.at(-1)?.value)} cases in ${pre.at(-1)?.year} to ${fmt(last.value)} in ${last.year}, as the pilgrimage moved into June`;
    },
    sub: () => "Heat exhaustion and heat stroke cases treated by the Ministry of Health during each Hajj season, with the Gregorian month the Hajj fell in. Few pilgrims were allowed in 2020 and 2021.",
    note: "Hajj follows the lunar calendar, so it moves about 11 days earlier each year and is now passing through the hottest weeks of the Saudi summer. Pilgrim numbers were sharply limited in 2020 and 2021, and back to full size from 2023.",
    method: "Ministry of Health Hajj season statistics via the Saudi Open Data Platform. The source reports the same totals under 'heat exhaustion' and 'heat stroke', so they are shown here as one series of heat illness cases.",
    source: "Ministry of Health, via the Saudi Open Data Platform",
    draw: day10,
  },
  11: {
    headline: D => {
      const {rows, end} = roads(D), s = rows.find(d => d.iso3 === "SAU");
      return `Saudi road deaths fell from ${fmt(s.v0, 1)} to ${fmt(s.v1, 1)} per 100,000 people between 2000 and ${end}, yet still rank ${ordinal(rows.indexOf(s) + 1) ?? rows.indexOf(s) + 1} highest of ${rows.length} countries`;
    },
    sub: D => `Road traffic deaths per 100,000 people, 2000 (dot) to ${roads(D).end} (arrowhead). Red arrows went up.`,
    note: "Most of the Saudi fall came after 2016, the same years that camera enforcement (Saher) expanded and seat-belt and phone-use rules tightened. The UAE fell even further, from a similar start.",
    method: "WHO Global Health Observatory road traffic death rate estimates (SDG 3.6.1), both sexes. WHO models these figures, so they differ from police-reported counts.",
    source: "WHO Global Health Observatory",
    draw: day11,
  },
  12: {
    headline: D => {
      const n = neonatal(D), s0 = n.pts.find(d => d.iso3 === "SAU" && d.year === 2000), s1 = n.pts.find(d => d.iso3 === "SAU" && d.year === n.end);
      return `Saudi newborn deaths fell from ${fmt(s0.value, 1)} to ${fmt(s1.value, 1)} per 1,000 births, moving from ${ordinal(n.r0.r) ?? n.r0.r} to ${ordinal(n.r1.r) ?? n.r1.r} lowest of ${n.r1.n} countries`;
    },
    sub: D => `Neonatal mortality per 1,000 live births in ${neonatal(D).years.join(", ")}. Each dot is a country; the dashed tick is the world average.`,
    legend: [["Saudi Arabia", GREEN], ["Other GCC", GREY], ["Other countries", LIGHT]],
    note: "The whole group moved left and drew closer together. Saudi Arabia started mid-pack and is now among the lowest, alongside the UAE, Japan and the UK.",
    method: "UN IGME neonatal mortality estimates, published by the World Bank (SH.DYN.NMRT). Countries are the 20 Mu'ashir comparison countries.",
    source: "World Bank / UN IGME",
    draw: day12,
  },
  13: {
    headline: D => {
      const {rows} = phc(D), a = rows[0], z = rows.at(-1);
      return `Each primary care centre in ${a.region} handles ${fmt(a.per / 1000, 0)}k visits a year; in ${z.region} it is ${fmt(z.per / 1000, 0)}k`;
    },
    sub: D => `Ministry of Health primary care centres and the visits they receive, by region, ${phc(D).year}. Green regions are busier than the national average.`,
    note: "The network is not built to the same load everywhere. Some regions have many small centres serving scattered villages; others have fewer, busier centres. A low figure can also mean people use hospitals or private clinics instead.",
    method: "PHC centre counts and PHC visits from the Ministry of Health Statistical Yearbook. Only Ministry of Health centres are counted; private clinics are not.",
    source: "Ministry of Health, via the Saudi Open Data Platform",
    draw: day13,
  },
  14: {
    headline: D => {
      const {by} = saudization(D), ph = by.find(b => b.prof === "Pharmacists"), nu = by.find(b => b.prof === "Nurses");
      return `The Saudi share of pharmacists rose from ${fmt(ph.first.value, 0)}% to ${fmt(ph.last.value, 0)}% in ${ph.last.year - ph.first.year} years; nursing moved from ${fmt(nu.first.value, 0)}% to ${fmt(nu.last.value, 0)}%`;
    },
    sub: D => `Share of health workers who are Saudi nationals, all sectors, ${saudization(D).rows[0].year}–${d3max(saudization(D).rows.map(d => d.year))}. The rest are recruited from abroad.`,
    note: "Saudization targets have moved every profession up, but at very different speeds. Pharmacy and dentistry, where the private sector dominates, moved fastest after 2019. The sudden drop for midwives in 2021 looks more like a change in how they were counted than a real fall, so read that line with care.",
    method: "Saudi share of each profession across Ministry of Health, other government and private sectors, from the Ministry of Health Statistical Yearbook.",
    source: "Ministry of Health, via the Saudi Open Data Platform",
    draw: day14,
  },
  15: {
    headline: D => {
      const {pts, r} = uhcHale(D), s = pts.find(d => d.iso3 === "SAU");
      return `Where health services reach more people, healthy lives are longer (r = ${fmt(r, 2)}). Saudi Arabia scores ${fmt(s.uhc, 0)} on coverage and ${fmt(s.hale, 1)} healthy years`;
    },
    sub: D => `UHC service coverage index against healthy life expectancy at birth, ${uhcHale(D).year}, 20 comparison countries. The line is the best straight-line fit.`,
    note: "The relationship is strong, but it is a correlation. Richer countries tend to have both better coverage and healthier populations, so part of the link runs through income, education and safer living conditions.",
    method: "UHC service coverage index (SDG 3.8.1) from the UN SDG database and WHO HALE estimates, same year. r is the Pearson correlation across the countries shown.",
    source: "UN SDG Global Database; WHO Global Health Observatory",
    draw: day15,
  },
  16: {
    headline: D => {
      const {first, last} = measlesU5(D);
      return `Measles vaccine coverage barely moved (${fmt(first.cov, 0)}% to ${fmt(last.cov, 0)}%), while under-5 deaths fell ${pct(1 - last.u5 / first.u5)}. Something else drove most of the drop`;
    },
    sub: D => `Saudi Arabia's path, ${measlesU5(D).first.year}–${measlesU5(D).last.year}: measles vaccine coverage against under-5 mortality, one dot per year.`,
    note: "A cross-country chart would show high vaccination and low child deaths together, and invite a causal reading. Following one country over time breaks that: Saudi coverage was already high in 2000, so the later fall in child deaths came from other things, such as better newborn care, hospital deliveries and safer pregnancies. Vaccines still matter: they keep outbreaks from undoing those gains.",
    method: "WHO/UNICEF measles first-dose coverage and UN IGME under-5 mortality, both via the World Bank. This chart shows why a correlation across countries is not proof of cause.",
    source: "World Bank (WHO/UNICEF, UN IGME)",
    draw: day16,
  },
  17: {
    headline: D => {
      const {first, last} = budget(D);
      return `The Ministry of Health budget rose from ${fmt(first.moh, 0)} to ${fmt(last.moh, 0)} billion riyals between ${first.year} and ${last.year}, and from ${fmt(first.share, 1)}% to ${fmt(last.share, 1)}% of government spending`;
    },
    sub: () => "A remake of the familiar budget pie. The pie shows one year's share; the bars show the trend and keep the share as a label.",
    note: "A pie can only show one year, and a 10% slice is hard to read. The bars show both the money and its share, so the 2023 dip and the 2024 jump are obvious.",
    method: "Ministry of Health budget and total government budget, in billion riyals, from the budget statements published on the Saudi Open Data Platform. Budgets are allocations, not actual spending.",
    source: "Ministry of Health, via the Saudi Open Data Platform",
    draw: day17,
  },
  18: {
    headline: D => {
      const {nat, rows} = csection(D);
      return `${pct(nat.total)} of Saudi births are by caesarean section, rising to ${pct(nat.private)} in private hospitals. ${rows[0].region} has the highest rate, ${pct(rows[0].total)}`;
    },
    sub: D => `Caesarean births as a share of live births by region and sector, ${csection(D).year}. Sand dot: all sectors.`,
    legend: [["Ministry of Health", GREEN], ["Private", INK_GREEN], ["All sectors", SAND]],
    note: "WHO suggests that rates above about 10 to 15% at population level do not further reduce maternal or newborn deaths. Every Saudi region is well above that. Private hospitals perform caesareans more often than Ministry of Health hospitals in most regions.",
    method: "Live births and caesarean live births by sector and region from the Ministry of Health Statistical Yearbook, via the Saudi Open Data Platform. Some regions have no private maternity data.",
    source: "Ministry of Health, via the Saudi Open Data Platform",
    draw: day18,
  },
  19: {
    headline: D => {
      const {first, last, peak} = maternal(D);
      return `Saudi maternal deaths fell from ${fmt(first.value, 0)} to ${fmt(last.value, 0)} per 100,000 births since ${first.year}, after a pandemic rise to ${fmt(peak.value, 0)} in ${peak.year}`;
    },
    sub: D => `Maternal mortality ratio, GCC countries, ${maternal(D).first.year}–${maternal(D).last.year}. The world average is far off this scale, at about 200.`,
    note: "Every GCC country now sits below 20, a fraction of the world average. COVID-19 left a sharp, short spike: Kuwait and Oman jumped to about 75 in 2021 before falling back, and the Saudi rise was much smaller.",
    method: "UN Maternal Mortality Estimation Inter-agency Group (MMEIG) modelled estimates, via the World Bank (SH.STA.MMRT). Values are rounded to whole numbers at source.",
    source: "World Bank / UN MMEIG",
    draw: day19,
  },
  20: {
    headline: D => {
      const {first, last} = leGap(D);
      return `A Saudi newborn can expect ${fmt(last.gap, 1)} more years of life than the world average, ${last.gap > first.gap ? "up" : "down"} from ${fmt(first.gap, 1)} in ${first.year}`;
    },
    sub: D => `Saudi life expectancy at birth minus the world average, in years, ${leGap(D).first.year}–${leGap(D).last.year}.`,
    note: "The lead stayed between about five and six years for most of the period. It peaked in 2017, dipped sharply in 2022 and has since recovered. In the pandemic years both Saudi Arabia and the world lost ground, so the gap moved less than either level.",
    method: "World Bank life expectancy at birth (SP.DYN.LE00.IN) for Saudi Arabia and the World aggregate, both from the UN World Population Prospects.",
    source: "World Bank / UN World Population Prospects",
    draw: day20,
  },
  21: {
    headline: D => {
      const {first, last, y2019, y2020} = gbdDeaths(D);
      return `Saudi Arabia's age-standardised death rate fell ${pct(1 - last.value / first.value)} between ${first.year} and ${last.year}${y2020 && y2019 ? `, despite a ${pct(y2020.value / y2019.value - 1)} spike in 2020` : ""}`;
    },
    sub: D => `Deaths per 100,000 people, all causes, age-standardised, ${gbdDeaths(D).first.year}–${gbdDeaths(D).last.year}. The band is the 95% uncertainty interval.`,
    note: "Age-standardising removes the effect of Saudi Arabia's young population, so the line shows the real change in the risk of dying. The 2020 spike is COVID-19; by 2023 the rate was back to its 2019 level.",
    method: "IHME Global Burden of Disease 2023, all causes, both sexes, age-standardised death rate. Used under IHME's non-commercial licence.",
    source: "IHME Global Burden of Disease 2023",
    draw: day21,
  },
  22: {
    headline: D => {
      const {regions} = phcPerPerson(D), top = regions[0], low = regions.at(-1);
      return `${top.region} residents average ${fmt(top.last.per, 1)} visits a year to Ministry of Health primary care; in ${low.region} it is ${fmt(low.last.per, 1)}`;
    },
    sub: D => `Ministry of Health primary care visits per resident by region, ${phcPerPerson(D).years[0]}–${d3max(phcPerPerson(D).years)}. Green lines rose, orange fell. Drawn by hand in D3 rather than Observable Plot.`,
    note: "Each panel uses the same scale, so regions can be compared directly. Rates tend to be highest in smaller regions, where Ministry of Health centres are the main source of care and private clinics are few.",
    method: "MOH primary care visits divided by GASTAT's census-consistent population for the same region and year. Only years with a GASTAT regional count are shown. The faint line marks two visits per person.",
    source: "Ministry of Health and GASTAT, via the Saudi Open Data Platform",
    draw: day22,
  },
  23: {
    headline: () => {
      const {lastSummer, nextSummer} = hajjSeasonFacts();
      return `Hajj fell in summer as recently as ${lastSummer.year}. It moves about 11 days earlier every year, so it will not reach summer again until ${nextSummer?.year ?? "the 2050s"}`;
    },
    sub: () => "Approximate date of the Day of Arafah (9 Dhu al-Hijjah) each year, 1990–2060. Filled dots are past seasons; the shaded band is June to August.",
    note: "The Islamic year is about 354 days, so Hajj walks backwards through the solar calendar and completes a full lap every 33 years. The heat illness surge on day 10 came in the last summer Hajj seasons; the next decade of Hajj falls in spring and winter.",
    method: "Dates from the tabular Islamic calendar, which can differ by a day or two from the Umm al-Qura calendar and moon sighting. Computed in the page, not taken from a dataset.",
    source: "Computed by Mu'ashir from the Islamic calendar",
    draw: day23,
  },
  24: {
    headline: D => {
      const c = census(D);
      return `${pct(c.nonSaudiMale)} of non-Saudis counted in the ${c.year} census were men, against ${pct(c.saudiMale)} of Saudis`;
    },
    sub: D => `Population by region, sex and nationality, Census ${census(D).year}. Men to the left, women to the right.`,
    legend: [["Saudi", GREEN], ["Non-Saudi", SAND]],
    note: "Saudi men and women are almost equal in number in every region. The imbalance is all in the non-Saudi population, most of whom are working-age men, and it is largest in Riyadh, Makkah and the Eastern Province.",
    method: "GASTAT Census 2022 counts by region, sex and nationality, published on the Saudi Open Data Platform. A population pyramid by age is not yet available at this level, so the chart compares sex and nationality instead.",
    source: "GASTAT, via the Saudi Open Data Platform",
    draw: day24,
  },
  25: {
    headline: D => {
      const {regions} = bedsPer10k(D), r = [...regions].sort((a, b) => b.rate - a.rate);
      return `${r[0].region} has ${fmt(r[0].rate, 0)} hospital beds for every 10,000 residents; ${r.at(-1).region} has ${fmt(r.at(-1).rate, 0)}`;
    },
    sub: D => `Ministry of Health and private hospital beds per 10,000 residents, by region, ${bedsPer10k(D).year}. Darker tiles have more beds per person.`,
    note: "Day 5 showed where the beds are; this shows how many each resident can count on. Some large regions with many beds have fewer per person than small northern regions, whose hospitals serve thinly spread populations.",
    method: "MOH and private hospital beds from the Ministry of Health Statistical Yearbook, divided by GASTAT's census-consistent population for the same year. Other government hospitals are not reported by region and are left out, so the true totals are higher.",
    source: "Ministry of Health and GASTAT, via the Saudi Open Data Platform",
    draw: day25,
  },
  26: {
    headline: D => {
      const {last, target, needed} = ncdTarget(D);
      return `To meet the SDG target, Saudi Arabia must cut premature NCD deaths from ${fmt(last.value, 1)}% to ${fmt(target, 1)}% by 2030, about ${fmt(needed, 1)} points a year`;
    },
    sub: D => `Probability that a 30-year-old dies before 70 from heart disease, cancer, diabetes or chronic lung disease, Saudi Arabia, 2000–${ncdTarget(D).last.year}, with the path to the 2030 target.`,
    note: "The rate fell from 2009 to 2018, jumped during COVID-19, and is now just below its 2015 level. The dotted line shows the steady fall needed from here: about twice as fast as the best sustained stretch in the record.",
    method: "WHO estimates of SDG indicator 3.4.1. SDG target 3.4 is a one-third reduction in premature NCD mortality from 2015 to 2030. The required path is a straight line from the latest value to the target.",
    source: "WHO Global Health Observatory",
    draw: day26,
  },
  27: {
    headline: D => {
      const {rows, years} = u5gcc(D);
      const s0 = rows.find(d => d.iso3 === "SAU" && d.year === years[0]), s1 = rows.find(d => d.iso3 === "SAU" && d.year === years.at(-1));
      const rank = y => rows.filter(d => d.year === y).sort((a, b) => a.value - b.value).findIndex(d => d.iso3 === "SAU") + 1;
      return `Saudi Arabia went from the GCC's ${ordinal(rank(years[0]))} lowest under-5 mortality in ${years[0]} to the ${ordinal(rank(years.at(-1)))} lowest in ${years.at(-1)}, cutting it from ${fmt(s0.value, 0)} to ${fmt(s1.value, 0)} per 1,000`;
    },
    sub: D => `Under-5 mortality per 1,000 live births, GCC, ${u5gcc(D).years[0]}–${u5gcc(D).years.at(-1)}. Press play, or drag the slider to any year.`,
    note: "Watch the order change: Saudi Arabia starts near the bottom of the group and climbs past several neighbours as its rate falls faster than theirs.",
    method: "UN IGME under-5 mortality estimates via the World Bank. The animation steps one year every half second.",
    source: "World Bank / UN IGME",
    draw: day27,
  },
  28: {
    headline: D => {
      const {p2030, slope} = leModel(D);
      return `If the 2000–2024 trend holds, a Saudi newborn in 2030 could expect about ${fmt(p2030.fit, 1)} years, give or take ${fmt((p2030.hi - p2030.lo) / 2, 1)}`;
    },
    sub: () => "Life expectancy at birth, Saudi Arabia, with a straight-line trend to 2030 and its 95% prediction interval. Open dots (2020–21) were left out of the fit.",
    note: "This is a simple trend, not a forecast. It assumes the next six years look like the last twenty. Vision 2030's goal of 80 years sits inside the band, so it is plausible but not assured on the current pace.",
    method: "Ordinary least squares on World Bank life expectancy, 2000–2024, excluding the COVID-19 years 2020 and 2021. The band is the 95% prediction interval for a single future year.",
    source: "World Bank / UN World Population Prospects; model by Mu'ashir",
    draw: day28,
  },
  29: {
    headline: D => {
      const {rows} = suicide(D), s = rows.find(d => d.iso3 === "SAU");
      const min = Math.min(...rows.map(d => d.both)), lowest = rows.filter(d => d.both === min);
      const top = [...rows].filter(d => d.female > 0).sort((a, b) => b.male / b.female - a.male / a.female)[0];
      const lead = s.both === min ? (lowest.length > 1 ? `Saudi Arabia shares the GCC's lowest recorded suicide rate, ${fmt(s.both, 1)} per 100,000` : `Saudi Arabia has the GCC's lowest recorded suicide rate, ${fmt(s.both, 1)} per 100,000`) : `Saudi Arabia's recorded suicide rate is ${fmt(s.both, 1)} per 100,000`;
      return `${lead}. Men's rates are higher everywhere, up to ${fmt(top.male / top.female, 0)} times women's in ${top.country}`;
    },
    sub: D => `Suicide mortality per 100,000 people, age-standardised, ${suicide(D).year}. Light dot: women; dark dot: men; small dot: both sexes.`,
    note: "Rates this low may partly reflect under-recording: in many countries suicide is reported under other causes. Comparisons between countries are less reliable than the pattern within each. In Saudi Arabia the gap between men and women is the smallest in the group.",
    method: "WHO estimates of SDG indicator 3.4.2 via the UN SDG Global Database. One colour, in shades, for every mark.",
    source: "UN SDG Global Database / WHO",
    draw: day29,
  },
  30: {
    headline: D => {
      const {g} = burden(D);
      const sn = g("SAU", "Non-communicable diseases"), wn = g("WLD", "Non-communicable diseases");
      const sc = g("SAU", "Communicable, maternal, neonatal, and nutritional diseases"), wc = g("WLD", "Communicable, maternal, neonatal, and nutritional diseases");
      return `Saudi Arabia loses ${sn.value > wn.value ? "more" : "fewer"} healthy years to non-communicable disease than the world average, but ${pct(1 - sc.value / wc.value)} fewer to infections, mothers' and newborns' conditions`;
    },
    sub: D => `Disability-adjusted life years (DALYs) per 100,000 people by cause group, age-standardised, ${burden(D).year}. Lines are 95% uncertainty intervals.`,
    legend: [["Saudi Arabia", GREEN], ["World", GREY]],
    note: "The intervals for non-communicable disease overlap, so the Saudi and world rates may be closer than the dots suggest. The gap for communicable, maternal and newborn conditions is far wider than its uncertainty. That makes it the clearest result here.",
    method: "IHME Global Burden of Disease 2023, both sexes, age-standardised DALY rates by level-1 cause group. Used under IHME's non-commercial licence.",
    source: "IHME Global Burden of Disease 2023",
    draw: day30,
  },
};

function ordinal(n) { return ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"][n] ?? `${n}th`; }
function listWords(xs) { return xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`; }

export function dayHref(n) { return `day-${pad2(n)}.html`; }
export function dayNum(n) { return pad2(n); }
export function weekOf(n) { return WEEKS[Math.floor((n - 1) / 6)]; }

// One entry: kicker, headline, subtitle, legend, chart, source. full = the day page.
export function entry(n, D, lib, width, {full = false} = {}) {
  const {html} = lib;
  const day = DAYS[n], prompt = PROMPTS[n - 1];
  if (!day) {
    return html`<div class="ch-card ch-soon"><div class="ch-kicker"><span class="ch-num">${pad2(n)}</span> ${prompt}</div><div class="ch-soon-note">Coming soon</div></div>`;
  }
  const headline = day.headline(D);
  const chart = day.draw(D, lib, width);
  chart.setAttribute?.("aria-label", headline);
  const legend = day.legend ? html`<div class="ch-legend">${day.legend.map(([l, c]) => html`<span><i style="background:${c}"></i>${l}</span>`)}</div>` : "";
  const head = full
    ? html`<div><div class="ch-kicker"><span class="ch-num">${pad2(n)}</span> ${prompt} · Week ${weekOf(n).n}, ${weekOf(n).name}</div><h1 class="ch-headline">${headline}</h1></div>`
    : html`<div><div class="ch-kicker"><span class="ch-num">${pad2(n)}</span> ${prompt}</div><h3 class="ch-headline"><a href=${dayHref(n)}>${headline}</a></h3></div>`;
  return html`<article class="ch-card${full ? " ch-full" : ""}">
    ${head}
    <p class="ch-sub">${day.sub(D)}</p>
    ${legend}
    <div class="ch-chart">${chart}</div>
    <div class="ch-source">Source: ${day.source} · Mu'ashir chart challenge, day ${n}</div>
    ${full ? "" : html`<a class="ch-more" href=${dayHref(n)}>Read the notes →</a>`}
  </article>`;
}

// A day's own page: the entry at full width, then what to notice, the method and links.
export function dayPage(n, D, lib, width) {
  const {html} = lib;
  const day = DAYS[n];
  const built = Object.keys(DAYS).map(Number);
  const prev = built.filter(k => k < n).at(-1), next = built.find(k => k > n);
  return html`<div class="ch-page">
    <a class="ch-back" href="index.html">← All charts</a>
    ${entry(n, D, lib, width, {full: true})}
    <div class="ch-notes">
      <div><h4>What to notice</h4><p>${day.note}</p></div>
      <div><h4>How it was made</h4><p>${day.method}</p></div>
    </div>
    <div class="ch-cta">Want the data behind this chart? Mu'ashir prepares any series for your report, dashboard or research. <a href="../contact.html">Get in touch</a>.</div>
    <nav class="ch-pager">
      ${prev ? html`<a href=${dayHref(prev)}>← Day ${prev} · ${PROMPTS[prev - 1]}</a>` : html`<span></span>`}
      ${next ? html`<a href=${dayHref(next)}>Day ${next} · ${PROMPTS[next - 1]} →</a>` : html`<span></span>`}
    </nav>
  </div>`;
}
