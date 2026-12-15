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
function slopeData(D) {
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
};

function ordinal(n) { return ["", "first", "second", "third", "fourth", "fifth", "sixth"][n] ?? `${n}th`; }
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
