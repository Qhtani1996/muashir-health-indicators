"""Generate the Quarto pages for every indicator and GCC country from config.

Usage: python tools/generate_pages.py
Pages are plain .qmd files with Observable JS that read site/data/*.
"""
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"


GCC_NAMES = {"SAU": "Saudi Arabia", "ARE": "United Arab Emirates", "BHR": "Bahrain",
             "KWT": "Kuwait", "OMN": "Oman", "QAT": "Qatar"}
# Menu links to the other language. tools/link_languages.py points each one at the matching page after rendering.
OTHER_LANGUAGE = {"en": "https://muashir.org/ar/", "ar": "https://muashir.org/"}


def slug(ind):
    return ind.replace("_", "-")


INDICATOR = '''---
title: "{name}"
subtitle: "{definition}"
---

```{{ojs}}
//| echo: false
import {{trendChart, rankChart, fmt, COLORS}} from "../assets/mu.js"
site = FileAttachment("../data/site.json").json()
raw = FileAttachment("../data/{ind}.csv").csv({{typed: true}})
readings = FileAttachment("../data/readings_gcc.json").json()
meta = site.indicators["{ind}"]
focus = site.focus
paneW = width >= 1200 ? Math.floor((width - 36) * 1.55 / 2.55) : width
sideW = width >= 1200 ? Math.floor((width - 36) / 2.55) : width
```

```{{ojs}}
//| echo: false
reading = readings["{ind}"]
lang = document.documentElement.lang.startsWith("ar") ? "ar" : "en"
html`<p class="mu-headline mu-reading">${{reading?.readings[focus] ? reading.readings[focus][lang] : "No recent data for Saudi Arabia in this indicator."}}</p>${{reading?.note ? html`<p class="mu-note">${{reading.note[lang]}}</p>` : ""}}`
```

```{{ojs}}
//| echo: false
sourceKeys = [meta.primary, ...Object.keys(meta.available).filter(s => s !== meta.primary)]
viewof sourceLabel = Inputs.radio(sourceKeys.map(s => site.sources[s]), {{label: "Source", value: site.sources[meta.primary]}})
source = sourceKeys.find(s => site.sources[s] === sourceLabel)
sexLabels = ({{both: "Both sexes", female: "Female", male: "Male"}})
sexKeys = meta.available[source]
viewof sexLabel = Inputs.radio(sexKeys.map(s => sexLabels[s]), {{label: "Sex", value: sexLabels[sexKeys.includes("both") ? "both" : sexKeys[0]]}})
sex = sexKeys.find(s => sexLabels[s] === sexLabel)
```

```{{ojs}}
//| echo: false
groupOrder = ({{gcc: 0, aggregate: 1, arab_region: 2, benchmarks: 3, g20: 4}})
choices = Array.from(new Map(raw.filter(d => d.source === source && d.iso3 !== focus).map(d => [d.country, d])).values())
  .sort((a, b) => (groupOrder[a.group] ?? 9) - (groupOrder[b.group] ?? 9) || a.country.localeCompare(b.country))
  .map(d => d.country)
defaults = choices.filter(c => raw.some(d => d.country === c && d.group === "gcc"))
viewof compare = {{
  const input = Inputs.checkbox(choices, {{label: "Compare with", value: defaults}});
  input.classList.add("mu-chips");
  return input;
}}
```

::: {{.mu-two}}
::: {{.mu-pane}}
### Trend over time

```{{ojs}}
//| echo: false
rows = raw.filter(d => d.source === source && d.sex === sex && (d.iso3 === focus || compare.includes(d.country)))
html`<div class="mu-legend">
  <span><i style="background:${{COLORS.focus}};height:4px"></i>Saudi Arabia</span>
  <span><i style="background:${{COLORS.gcc}}"></i>Other GCC</span>
  <span><i style="background:${{COLORS.context}}"></i>Other countries</span>
  <span><i style="border-top:2px dashed ${{COLORS.world}};height:0"></i>World</span>
  ${{rows.some(d => d.iso3 === focus && d.lower != null) ? html`<span><i style="background:${{COLORS.focus}};opacity:.15;height:10px"></i>Saudi uncertainty interval</span>` : ""}}
</div>`
```

```{{ojs}}
//| echo: false
trendChart(Plot, d3, rows, {{focus, highlight: site.gcc, unit: meta.unit, decimals: meta.decimals, width: paneW, height: 440}})
```

:::
::: {{.mu-pane}}
### Latest year compared

```{{ojs}}
//| echo: false
bySource = raw.filter(d => d.source === source && d.sex === sex)
latest = d3.max(bySource.filter(d => d.iso3 === focus), d => d.year) ?? d3.max(bySource, d => d.year)
wld = bySource.find(d => d.iso3 === "WLD" && d.year === latest)
md`All countries in ${{latest}}, ${{meta.unit}}, ${{meta.better === "lower" ? "lowest (best) first" : meta.better === "higher" ? "highest (best) first" : "highest first"}}.${{wld ? ` World average: ${{fmt(wld.value, meta.decimals)}}.` : ""}}`
```

```{{ojs}}
//| echo: false
rankChart(Plot, bySource.filter(d => d.year === latest), {{focus, better: meta.better, unit: meta.unit, decimals: meta.decimals, width: sideW}})
```

:::
:::

::: {{.mu-two .mu-two-even}}
::: {{.mu-pane}}
## Use this data

<div class="mu-cta"><div class="mu-cta-text"><span class="mu-promo-kicker">Need this data?</span><b>Get {name} as a ready-to-use dataset</b><span>Tell me what you need (countries, years, format) and I will send it with the quickest way to use it in Excel, Power BI, R, Python or Stata, or set up a live chart for your site.</span></div><div class="mu-cta-actions"><a class="mu-btn mu-btn-green" href="mailto:alqahtanimeshal96@gmail.com?subject=Mu%27ashir%20data%20request" data-name="{name}">Email</a><a class="mu-btn mu-btn-outline" href="https://wa.me/966566977946" target="_blank" rel="noopener">WhatsApp</a><a class="mu-btn mu-btn-outline" href="https://www.linkedin.com/in/meshal-al-qahtani-mph-1946b71a3" target="_blank" rel="noopener">LinkedIn</a></div></div>


:::
::: {{.mu-pane}}
## About this indicator

```{{ojs}}
//| echo: false
md`**Definition.** ${{meta.definition}}

**Unit.** ${{meta.unit}}. ${{meta.better === "neutral" ? "**Direction.** Neither higher nor lower is simply better; read it with other indicators." : `**Better when** ${{meta.better}}.`}}

**Sources.** ${{Object.entries(meta.sources).map(([s, c]) => `${{site.sources[s]}}: \\`${{typeof c === "string" ? c : Object.values(c).join(", ")}}\\``).join(" · ")}}. Licences: ${{Object.keys(meta.available).map(s => `${{site.sources[s]}}: ${{site.licences[s]}}`).join("; ")}}. Data retrieved ${{site.built_at.slice(0, 10)}}.

[Methods and sources](../methods.html)`
```

<details><summary>Data table</summary>

```{{ojs}}
//| echo: false
Inputs.table(rows, {{columns: ["country", "year", "sex", "value", "lower", "upper", "source"], sort: "year", reverse: true}})
```

</details>
:::
:::
'''

COUNTRY = '''---
title: "{name}"
subtitle: "Every indicator at a glance, with GCC ranks"
---

```{{ojs}}
//| echo: false
import {{tile, trendChart, fmt, COLORS}} from "../assets/mu.js"
site = FileAttachment("../data/site.json").json()
le = FileAttachment("../data/life_expectancy.csv").csv({{typed: true}})
iso = "{iso3}"
```

```{{ojs}}
//| echo: false
cats = Array.from(new Set(Object.values(site.indicators).map(m => m.category)))
html`${{cats.map(cat => html`<h3>${{cat}}</h3><div class="mu-tiles">${{Object.entries(site.indicators).filter(([k, m]) => m.category === cat).map(([k, m]) =>
  tile(Plot, html, site.headlines[iso][k], m, {{href: `../indicators/${{k.replaceAll("_", "-")}}.html`, sources: site.sources}}))}}</div>`)}}`
```

<p class="mu-note">Rank 1 is best in the GCC for that indicator. Change compares the latest year with the first year available, usually 2000.</p>

## Why WHO and the World Bank differ

```{{ojs}}
//| echo: false
both = le.filter(d => d.iso3 === iso && d.sex === "both")
Plot.plot({{
  width, height: 320,
  x: {{label: null, tickFormat: "d"}},
  y: {{label: "years", grid: true}},
  color: {{domain: ["who_gho", "world_bank", "un_sdg"], range: ["#0b7a55", "#e07a1f", "#6a4ce2"], legend: true, tickFormat: s => site.sources[s]}},
  marks: [
    Plot.line(both, {{x: "year", y: "value", stroke: "source", strokeWidth: 2}}),
    Plot.tip(both, Plot.pointer({{x: "year", y: "value", title: d => `${{site.sources[d.source]}}, ${{d.year}}\\n${{fmt(d.value, 1)}} years`}}))
  ]
}})
```

<p class="mu-note">Life expectancy at birth, both sexes. WHO builds its own life tables; the World Bank republishes UN World Population Prospects estimates. Different inputs and models give different values for the same year.</p>
'''

INDEX_INDICATORS = '''---
title: "Indicators"
subtitle: "Life expectancy, mortality and health system indicators, 2000 to latest year"
---

```{{ojs}}
//| echo: false
site = FileAttachment("../data/site.json").json()
cats = Array.from(new Set(Object.values(site.indicators).map(m => m.category)))
html`${{cats.map(cat => html`<h3>${{cat}}</h3><div class="mu-cards">${{Object.entries(site.indicators).filter(([k, m]) => m.category === cat).map(([k, m]) =>
  html`<a class="mu-card" href="${{k.replaceAll("_", "-")}}.html"><b>${{m.short}}</b><span>${{m.unit}} · ${{Object.keys(m.available).map(s => site.sources[s]).join(", ")}}</span></a>`)}}</div>`)}}`
```
'''



EMBED = '''---
title: "{name}"
body-classes: mu-embed
---

```{{ojs}}
//| echo: false
import {{trendChart, fmt, COLORS}} from "../assets/mu.js"
site = FileAttachment("../data/site.json").json()
raw = FileAttachment("../data/{ind}.csv").csv({{typed: true}})
meta = site.indicators["{ind}"]
params = new URLSearchParams(location.search)
focus = (params.get("country") || "SAU").toUpperCase()
compareIso = (params.get("compare") ?? site.gcc.filter(c => c !== focus).join(",")).toUpperCase().split(",").filter(Boolean)
source = params.get("source") || meta.primary
sex = params.get("sex") || (meta.available[source]?.includes("both") ? "both" : (meta.available[source] ?? ["both"])[0])
rows = raw.filter(d => d.source === source && d.sex === sex && (d.iso3 === focus || compareIso.includes(d.iso3)))
focusName = rows.find(d => d.iso3 === focus)?.country ?? focus
```

```{{ojs}}
//| echo: false
html`<div style="font-weight:600;color:#0e3b2e;font-size:1.05rem">${{meta.short}}: ${{focusName}} compared</div>
<div class="mu-embed-foot">${{meta.unit}} · ${{site.sources[source]}} · ${{sex === "both" ? "both sexes" : sex}}</div>`
```

```{{ojs}}
//| echo: false
trendChart(Plot, d3, rows, {{focus, highlight: site.gcc, unit: meta.unit, decimals: meta.decimals, width, height: 360}})
```

```{{ojs}}
//| echo: false
html`<div class="mu-embed-foot">Source: ${{site.sources[source]}}, compiled by <a href="https://muashir.org/indicators/{slug}.html" target="_blank" rel="noopener">Mu'ashir (muashir.org)</a> · updated ${{site.built_at.slice(0, 10)}}</div>`
```
'''


CAUSES = '''---
title: "Burden of disease"
subtitle: "Deaths and healthy years lost (DALYs) in Saudi Arabia, compared with the world, from the Global Burden of Disease study."
---

```{ojs}
//| echo: false
import {trendChart, fmt, COLORS} from "./assets/mu.js"
gbd = FileAttachment("data/gbd.csv").csv({typed: true})
site = FileAttachment("data/site.json").json()
measureLabels = ({deaths: "Deaths", dalys: "DALYs (healthy years lost)"})
sexLabels = ({both: "Both sexes", female: "Female", male: "Male"})
countryNames = Array.from(new Map(gbd.filter(d => d.cause === "All causes").map(d => [d.iso3, d.country])).entries())
  .sort((a, b) => (a[0] === "SAU" ? -1 : b[0] === "SAU" ? 1 : a[1].localeCompare(b[1])))
measures = ["deaths", "dalys"].filter(m => gbd.some(d => d.measure === m))
sexes = ["both", "female", "male"].filter(s => gbd.some(d => d.sex === s))
nCountries = countryNames.length
causeList = [...new Set(gbd.filter(d => d.cause !== "All causes").map(d => d.cause))]
```

```{ojs}
//| echo: false
viewof countryName = Inputs.select(countryNames.map(d => d[1]), {label: "Country", value: countryNames[0][1], disabled: nCountries < 2})
iso = countryNames.find(d => d[1] === countryName)[0]
viewof measureLabel = Inputs.radio(measures.map(m => measureLabels[m]), {label: "Measure", value: measureLabels[measures[0]]})
measure = measures.find(m => measureLabels[m] === measureLabel)
viewof sexLabel = Inputs.radio(sexes.map(s => sexLabels[s]), {label: "Sex", value: sexLabels[sexes[0]]})
sex = sexes.find(s => sexLabels[s] === sexLabel)
rows = gbd.filter(d => d.metric === "rate" && d.measure === measure && d.sex === sex)
allc = rows.filter(d => d.cause === "All causes")
```

```{ojs}
//| echo: false
ts = allc.filter(d => d.age === "age_standardized")
mine = ts.filter(d => d.iso3 === iso).sort((a, b) => a.year - b.year)
first = mine[0]
last = mine.at(-1)
change = last && first ? (last.value / first.value - 1) * 100 : null
html`<h3>All causes, age-standardised rate</h3>
${last ? html`<p class="mu-headline">In <b>${last.year}</b>, ${countryName} had <b>${fmt(last.value, 0)}</b> ${measure === "deaths" ? "deaths" : "DALYs"} per 100,000 people (age-standardised), <b>${fmt(Math.abs(change), 0)}% ${change < 0 ? "lower" : "higher"}</b> than in ${first.year} (${fmt(first.value, 0)}).</p>` : ""}`
```

```{ojs}
//| echo: false
trendChart(Plot, d3, ts, {focus: iso, highlight: site.gcc, unit: "per 100,000", decimals: 0, width})
```

```{ojs}
//| echo: false
{
  const has = c => ts.some(c);
  return html`<div class="mu-legend"><span><i style="background:${COLORS.focus};height:4px"></i>${countryName}</span>
  ${has(d => d.iso3 !== iso && site.gcc.includes(d.iso3)) ? html`<span><i style="background:${COLORS.gcc}"></i>Other GCC</span>` : ""}
  ${has(d => d.iso3 !== iso && d.iso3 !== "WLD" && !site.gcc.includes(d.iso3)) ? html`<span><i style="background:${COLORS.context}"></i>Other countries</span>` : ""}
  ${has(d => d.iso3 === "WLD") ? html`<span><i style="border-top:2px dashed ${COLORS.world};height:0"></i>Global</span>` : ""}
  <span><i style="background:${COLORS.focus};opacity:.15;height:10px"></i>95% uncertainty interval</span></div>
  ${mine.some(d => d.year === 2020) ? html`<p class="mu-note">The rise in 2020 and 2021 reflects deaths from the COVID-19 pandemic.</p>` : ""}`;
}
```

```{ojs}
//| echo: false
ageOrder = ["<5 years", "5-9 years", "10-14 years", "15-19 years", "20-24 years", "25-29 years", "30-34 years",
  "35-39 years", "40-44 years", "45-49 years", "50-54 years", "55-59 years", "60-64 years", "65-69 years",
  "70-74 years", "75-79 years", "80-84 years", "85-89 years", "90-94 years", "95+ years"]
byAge = allc.filter(d => d.iso3 === iso && ageOrder.includes(d.age))
ageYears = [...new Set(byAge.map(d => d.year))].sort()
viewof ageYear = Inputs.range([ageYears[0], ageYears.at(-1)], {label: "Year", step: 1, value: ageYears.at(-1)})
baseYear = ageYears.includes(1990) ? 1990 : ageYears[0]
html`<h3>By age, ${ageYear}</h3><p class="mu-note">All-cause ${measure === "deaths" ? "death" : "DALY"} rate per 100,000 people in each age group (log scale). Bars show ${ageYear}; the dark ticks show ${baseYear} for comparison.</p>`
```

```{ojs}
//| echo: false
{
  const cur = byAge.filter(d => d.year === ageYear);
  const base = byAge.filter(d => d.year === baseYear);
  const ages = ageOrder.filter(a => cur.some(d => d.age === a));
  return Plot.plot({
    width, height: 380, marginLeft: 60, marginBottom: 50,
    x: {domain: ages, label: null, tickRotate: -35},
    y: {type: "log", label: "per 100,000 (log scale)", grid: true},
    marks: [
      Plot.barY(cur, {x: "age", y1: d => Math.min(...cur.map(c => c.value)) / 2, y2: "value", fill: COLORS.focus, rx: 3, inset: 2}),
      Plot.tickY(base.filter(d => ages.includes(d.age)), {x: "age", y: "value", stroke: COLORS.world, strokeWidth: 2.5}),
      Plot.tip(cur, Plot.pointerX({x: "age", y: "value", title: d => {
        const b = base.find(x => x.age === d.age);
        return `${d.age}\\n${ageYear}: ${fmt(d.value, 1)} per 100,000\\n95% UI ${fmt(d.lower, 1)} to ${fmt(d.upper, 1)}` + (b ? `\\n${baseYear}: ${fmt(b.value, 1)}` : "");
      }}))
    ]
  });
}
```

<div class="mu-legend"><span><i style="background:#0b7a55;height:10px"></i>Selected year</span><span><i style="background:#17201c;height:3px"></i>Comparison year</span></div>

```{ojs}
//| echo: false
groupColors = ({"Non-communicable diseases": "#0e3b2e", "Communicable, maternal, neonatal, and nutritional diseases": "#d8b44a", "Injuries": "#b5602f"})
groupShort = ({"Non-communicable diseases": "Non-communicable", "Communicable, maternal, neonatal, and nutritional diseases": "Communicable, maternal and nutritional", "Injuries": "Injuries"})
groups = Object.keys(groupColors).filter(g => gbd.some(d => d.cause === g))
grp = gbd.filter(d => groups.includes(d.cause) && d.measure === measure && d.sex === "both")
grpStd = grp.filter(d => d.metric === "rate" && d.age === "age_standardized")
grpLast = d3.max(grpStd.filter(d => d.iso3 === "SAU"), d => d.year)
hasWorld = grpStd.some(d => d.iso3 === "WLD")
groups.length ? html`<h2>Saudi Arabia and the world, by cause group</h2>
<p class="mu-note">GBD sorts every cause into three groups: non-communicable diseases (heart disease, cancers, diabetes and others), communicable, maternal, neonatal and nutritional conditions, and injuries. ${measure === "deaths" ? "Deaths" : "DALYs"} per 100,000 people, age-standardised, ${grpLast}. Lines show the 95% uncertainty interval.</p>` : html`<div class="callout callout-style-simple callout-note"><div class="callout-body"><p><b>Coming next: leading causes.</b> A breakdown by cause will appear here when a cause-level export is added.</p></div></div>`
```

```{ojs}
//| echo: false
{
  if (!groups.length || !hasWorld) return html``;
  const cur = grpStd.filter(d => d.year === grpLast && (d.iso3 === "SAU" || d.iso3 === "WLD"));
  return Plot.plot({
    width, height: 80 * groups.length + 50, marginLeft: 250, marginRight: 140,
    x: {label: "per 100,000 (age-standardised)", grid: true, nice: true, zero: true},
    y: {label: null, domain: groups, tickFormat: g => groupShort[g]},
    marks: [
            ...[["SAU", -10, COLORS.focus], ["WLD", 10, COLORS.world]].flatMap(([c, off, col]) => {
        const r = cur.filter(d => d.iso3 === c);
        return [
          Plot.ruleY(r, {y: "cause", x1: "lower", x2: "upper", stroke: col, strokeOpacity: 0.3, strokeWidth: 7, dy: off}),
          Plot.dot(r, {y: "cause", x: "value", r: 7, dy: off, fill: c === "SAU" ? col : "#faf7f0", stroke: c === "SAU" ? "#faf7f0" : col, strokeWidth: 2}),
          Plot.text(r, {y: "cause", x: "upper", text: d => `${c === "SAU" ? "Saudi Arabia" : "Global"} ${fmt(d.value, 0)}`, dy: off, dx: 10, textAnchor: "start", fontSize: 11, fontWeight: 600, fill: col})
        ];
      }),
      Plot.tip(cur, Plot.pointer({y: "cause", x: "value", title: d => `${d.country}, ${groupShort[d.cause]}\\n${fmt(d.value, 1)} per 100,000\\n95% UI ${fmt(d.lower, 1)} to ${fmt(d.upper, 1)}`}))
    ]
  });
}
```

```{ojs}
//| echo: false
{
  if (!groups.length || !hasWorld) return html``;
  const cur = grpStd.filter(d => d.year === grpLast);
  const r = g => cur.find(d => d.cause === g && d.iso3 === "SAU")?.value / cur.find(d => d.cause === g && d.iso3 === "WLD")?.value;
  const ncd = r("Non-communicable diseases"), cmn = r("Communicable, maternal, neonatal, and nutritional diseases");
  return html`<p class="mu-headline">After adjusting for age, Saudi Arabia's ${measure === "deaths" ? "death" : "DALY"} rate from non-communicable diseases is <b>${fmt(Math.abs(ncd - 1) * 100, 0)}% ${ncd > 1 ? "above" : "below"}</b> the global rate, while communicable, maternal and nutritional conditions are <b>${fmt(Math.abs(cmn - 1) * 100, 0)}% ${cmn > 1 ? "above" : "below"}</b> it.</p>`;
}
```

```{ojs}
//| echo: false
grpTrend = grpStd.filter(d => d.iso3 === "SAU" || d.iso3 === "WLD")
groups.length && hasWorld ? html`<h3>Change since 2020</h3><p class="mu-note">Age-standardised ${measure === "deaths" ? "death" : "DALY"} rate per 100,000. Each panel has its own scale. The 2020 and 2021 peaks in communicable conditions reflect COVID-19, which GBD counts in this group.</p>` : html``
```

```{ojs}
//| echo: false
groups.length && hasWorld ? html`<div class="mu-sm mu-sm-3">${groups.map(g => {
  const rowsG = grpTrend.filter(d => d.cause === g);
  const yrs = [...new Set(rowsG.map(d => d.year))].sort();
  return html`<div class="mu-sm-cell"><div class="mu-sm-head"><b>${groupShort[g]}</b></div>${Plot.plot({
    width: Math.min(420, (width - 40) / 3), height: 200, marginLeft: 46, marginRight: 70,
    x: {label: null, ticks: yrs, tickFormat: d3.format("d")},
    y: {label: null, grid: true, nice: true},
    marks: [
      Plot.areaY(rowsG, {x: "year", y1: "lower", y2: "upper", z: "iso3", fill: d => d.iso3 === "SAU" ? COLORS.focus : COLORS.world, fillOpacity: 0.1}),
      Plot.lineY(rowsG, {x: "year", y: "value", z: "iso3", stroke: d => d.iso3 === "SAU" ? COLORS.focus : COLORS.world, strokeWidth: 2, strokeDasharray: d => d.iso3 === "SAU" ? null : "4,3"}),
      Plot.dot(rowsG, {x: "year", y: "value", fill: d => d.iso3 === "SAU" ? COLORS.focus : COLORS.world, r: 3}),
      Plot.text(rowsG.filter(d => d.year === yrs.at(-1)), {x: "year", y: "value", text: d => d.iso3 === "SAU" ? "Saudi" : "Global", dx: 8, textAnchor: "start", fontSize: 11, fill: d => d.iso3 === "SAU" ? COLORS.focus : COLORS.world}),
      Plot.tip(rowsG, Plot.pointer({x: "year", y: "value", title: d => `${d.country}, ${d.year}\\n${fmt(d.value, 1)} per 100,000`}))
    ]
  })}</div>`;
})}</div>` : html``
```

```{ojs}
//| echo: false
ageBands = ["<5 years", "5-9 years", "10-14 years", "15-19 years", "20-24 years", "25-29 years", "30-34 years",
  "35-39 years", "40-44 years", "45-49 years", "50-54 years", "55-59 years", "60-64 years", "65-69 years",
  "70-74 years", "75-79 years", "80-84 years", "85-89 years", "90-94 years", "95+ years"]
grpNum = grp.filter(d => d.metric === "number" && ageBands.includes(d.age) && d.year === grpLast)
groups.length && grpNum.length ? html`<h3>What drives ${measure === "deaths" ? "deaths" : "healthy years lost"} at each age, ${grpLast}</h3><p class="mu-note">Share of ${measure === "deaths" ? "deaths" : "DALYs"} in each age group by cause group. Injuries dominate from late childhood to the mid-30s; non-communicable diseases take over from middle age.</p>` : html``
```

```{ojs}
//| echo: false
viewof mixPlace = !grpNum.length ? Inputs.input("Saudi Arabia") : Inputs.radio(["Saudi Arabia", "Global"].filter(p => grpNum.some(d => d.country === p)), {label: "Show", value: "Saudi Arabia"})
```

```{ojs}
//| echo: false
{
  if (!grpNum.length) return html``;
  const sel = grpNum.filter(d => d.country === mixPlace);
  const ages = ageBands.filter(a => sel.some(d => d.age === a));
  const tot = d3.rollup(sel, v => d3.sum(v, d => d.value), d => d.age);
  const rowsM = sel.map(d => ({...d, share: tot.get(d.age) ? d.value / tot.get(d.age) : 0}));
  return Plot.plot({
    width, height: 340, marginBottom: 56, marginLeft: 46,
    x: {domain: ages, label: null, tickRotate: -35},
    y: {label: "share", percent: true, domain: [0, 100]},
    color: {domain: groups, range: groups.map(g => groupColors[g])},
    marks: [
      Plot.barY(rowsM, Plot.stackY({x: "age", y: "share", fill: "cause", order: groups, inset: 1})),
      Plot.tip(rowsM, Plot.pointerX(Plot.stackY({x: "age", y: "share", fill: "cause", order: groups, title: d => `${d.age}, ${groupShort[d.cause]}\\n${fmt(d.share * 100, 0)}% of ${measure === "deaths" ? "deaths" : "DALYs"}\\n${fmt(d.value, 0)} ${measure === "deaths" ? "deaths" : "DALYs"}`})))
    ]
  });
}
```

```{ojs}
//| echo: false
groups.length && grpNum.length ? html`<div class="mu-legend">${groups.map(g => html`<span><i style="background:${groupColors[g]};height:10px"></i>${groupShort[g]}</span>`)}</div>` : html``
```

## Use this data

<div class="mu-cta"><div class="mu-cta-text"><span class="mu-promo-kicker">Need this data?</span><b>Burden of disease data for your work</b><span>Deaths and DALYs by age, cause and year, prepared for your analysis or report. Get in touch and I will send it with guidance on using it.</span></div><div class="mu-cta-actions"><a class="mu-btn mu-btn-green" href="mailto:alqahtanimeshal96@gmail.com?subject=Mu%27ashir%20data%20request%3A%20burden%20of%20disease">Email</a><a class="mu-btn mu-btn-outline" href="https://wa.me/966566977946" target="_blank" rel="noopener">WhatsApp</a><a class="mu-btn mu-btn-outline" href="https://www.linkedin.com/in/meshal-al-qahtani-mph-1946b71a3" target="_blank" rel="noopener">LinkedIn</a></div></div>

## About these estimates

GBD figures are **modelled estimates**, not counts from death registration. IHME combines vital registration, surveys and other sources with statistical models, so every value has an uncertainty interval and figures can change when a new GBD round is released. Age-standardised rates remove the effect of different age structures, so they are the fair way to compare years and countries. DALYs add years of life lost to early death and years lived with disability.

::: {.callout-note appearance="simple"}
**Source and licence.** Global Burden of Disease Collaborative Network. Global Burden of Disease Study 2023 (GBD 2023) Results. Seattle, United States: Institute for Health Metrics and Evaluation (IHME), 2025. Available from https://vizhub.healthdata.org/gbd-results/. Used under the IHME Free-of-Charge Non-commercial User Agreement. Mu'ashir is a free, non-commercial site; reuse of these data is limited to non-commercial purposes.
:::
'''


REGIONS_PAGE = '''---
title: "Saudi Arabia by region"
subtitle: "Hospitals, beds, health workforce and services across the Kingdom's 13 regions, from the Saudi Open Data Platform."
---

```{ojs}
//| echo: false
import {fmt, COLORS} from "./assets/mu.js"
ctaRegions = html`<div class="mu-cta"><div class="mu-cta-text"><span class="mu-promo-kicker">Need this data?</span><b>Regional health data for your project</b><span>All 130 Saudi Open Data series, cleaned and joined by region and year. Contact me and I will send what you need.</span></div><div class="mu-cta-actions"><a class="mu-btn mu-btn-green" href="mailto:alqahtanimeshal96@gmail.com?subject=Mu%27ashir%20data%20request%3A%20Saudi%20regions">Email</a><a class="mu-btn mu-btn-outline" href="https://wa.me/966566977946" target="_blank" rel="noopener">WhatsApp</a><a class="mu-btn mu-btn-outline" href="https://www.linkedin.com/in/meshal-al-qahtani-mph-1946b71a3" target="_blank" rel="noopener">LinkedIn</a></div></div>`
odp = FileAttachment("data/odp.csv").csv({typed: true})
ometa = FileAttachment("data/odp.json").json()
pop = FileAttachment("data/population.csv").csv({typed: true})
readings = FileAttachment("data/readings.json").json()
lang = document.documentElement.lang.startsWith("ar") ? "ar" : "en"
// links from the search box: regions.html?indicator=hospital_beds&region=Asir
params = new URLSearchParams(location.search)
askedInd = ometa.indicators[params.get("indicator")] ? params.get("indicator") : null
askedRegion = params.get("region")
popKey = new Map(pop.map(d => [`${d.region_en}|${d.year}`, d]))
themeLabels = ({hospitals_beds: "Hospitals and beds", workforce: "Health workforce", primary_care: "Primary care", activity: "Hospital activity", births: "Births", insurance: "Health insurance", emergency_services: "Red Crescent", registered_practitioners: "Registered practitioners", communicable_disease: "Infectious diseases", prevention: "Prevention", finance: "Health spending", hajj: "Hajj health"})
themeOrder = Object.keys(themeLabels)
themes = [...new Set(Object.values(ometa.indicators).map(m => m.theme))].sort((a, b) => (themeOrder.indexOf(a) + 99) % 99 - (themeOrder.indexOf(b) + 99) % 99)
viewof themeLabel = Inputs.select(themes.map(t => themeLabels[t] ?? t), {label: "Theme", value: themeLabels[askedInd ? ometa.indicators[askedInd].theme : themes[0]] ?? themes[0]})
theme = themes.find(t => (themeLabels[t] ?? t) === themeLabel)
inds = Object.entries(ometa.indicators).filter(([k, m]) => m.theme === theme)
viewof indName = Inputs.select(inds.map(([k, m]) => m.name), {label: "Indicator", value: inds.some(([k]) => k === askedInd) ? ometa.indicators[askedInd].name : inds[0][1].name})
ind = inds.find(([k, m]) => m.name === indName)[0]
m = ometa.indicators[ind]
sectorLabels = ({total: "All sectors", moh: "Ministry of Health", other_gov: "Other government", private: "Private"})
viewof sectorLabel = m.sectors.length > 1 ? Inputs.radio(m.sectors.map(s => sectorLabels[s] ?? s), {label: "Sector", value: sectorLabels[defSector] ?? defSector}) : Inputs.input(sectorLabels[m.sectors[0]] ?? m.sectors[0])
sector = m.sectors.find(s => (sectorLabels[s] ?? s) === sectorLabel)
natLabels = ({all: "All", saudi: "Saudi", non_saudi: "Non-Saudi"})
viewof natLabel = m.nationalities.length > 1 ? Inputs.radio(m.nationalities.map(s => natLabels[s] ?? s), {label: "Nationality", value: natLabels[m.nationalities.includes("all") ? "all" : m.nationalities[0]]}) : Inputs.input(natLabels[m.nationalities[0]] ?? m.nationalities[0])
nationality = m.nationalities.find(s => (natLabels[s] ?? s) === natLabel)
canRate = (m.unit === "count" || m.unit === "persons") && pop.length > 0
viewof showAs = canRate ? Inputs.radio(["Number", "Per 10,000 people"], {label: "Show", value: "Per 10,000 people"}) : Inputs.input("Number")
perPop = canRate && showAs !== "Number"
rowsRaw = odp.filter(d => d.indicator_id === ind && d.sector === sector && d.sex === (m.sexes.includes("both") ? "both" : m.sexes[0]) && d.nationality === nationality)
rows = !perPop ? rowsRaw : rowsRaw.flatMap(d => {
  const p = popKey.get(`${d.geography_level === "national" ? "Saudi Arabia" : d.region_en}|${d.year}`);
  return p ? [{...d, count: d.value, population: p.population, approx: p.approx, unit: "per 10,000 people", value: d.value / p.population * 10000}] : [];
})
anyApprox = perPop && rows.some(d => d.approx)
u = perPop ? "per 10,000 people" : m.unit
nat = rows.filter(d => d.geography_level === "national").sort((a, b) => a.year - b.year)
reg = rows.filter(d => d.geography_level === "region")
regYears = [...new Set(reg.map(d => d.year))].sort()
unitText = ({count: "", persons: "people"})[u] ?? u
yLabel = u === "count" ? "number" : u
yearTicks = rs => { const ys = [...new Set(rs.map(d => d.year))].sort(); return ys.length > 12 ? undefined : ys; }
defSector = regSectors.includes("total") ? "total" : regSectors.length ? regSectors[0] : m.sectors.includes("total") ? "total" : m.sectors[0]
regSectors = m.sectors.filter(sc => odp.some(d => d.indicator_id === ind && d.sector === sc && d.geography_level === "region"))
paneW = width >= 1200 ? Math.floor((width - 36) * 1.55 / 2.55) : width
sideW = width >= 1200 ? Math.floor((width - 36) / 2.55) : width
```

```{ojs}
//| echo: false
{
  const last = nat.at(-1), first = nat[0];
  // the prepared readings cover both sexes and all nationalities; other choices get the plain figure
  const mine = nationality === "all" ? readings.indicators[ind]?.readings ?? {} : {};
  const here = [mine.SAU?.[sector], mine[region]?.[sector]].filter(Boolean);
  if (here.length) return html`${here.map(r => html`<p class="mu-headline mu-reading">${r.text[lang]}</p>`)}${readings.indicators[ind].note ? html`<p class="mu-note">${readings.indicators[ind].note[lang]}</p>` : ""}`;
  return html`<p class="mu-headline">${last ? html`<b>${m.name}</b>${m.sectors.length > 1 ? ` (${(sectorLabels[sector] ?? sector).toLowerCase()})` : ""}, Saudi Arabia, ${last.year}: <b>${fmt(last.value, last.value < 100 ? 1 : 0)}</b>${unitText ? " " + unitText : ""}${first && first.year !== last.year ? html`, compared with ${fmt(first.value, first.value < 100 ? 1 : 0)} in ${first.year}` : ""}.` : html`<b>${m.name}</b>, ${m.years[0]}–${m.years[1]}.`}</p>`;
}
```

::: {.mu-two}
::: {.mu-pane}
```{ojs}
//| echo: false
viewof regYear = regYears.length ? Inputs.range([regYears[0], regYears.at(-1)], {label: "Year", step: 1, value: regYears.at(-1)}) : Inputs.input(null)
html`<h3>${regYears.length ? `By region, ${regYear}` : "Over time, Saudi Arabia"}</h3>${perPop ? html`<p class="mu-note">Rates use GASTAT population figures (Census 2022 series).${reg.some(d => d.year === regYear && d.approx) ? ` GASTAT has not published regional population for ${regYear}, so each region's population is estimated from its 2022 share of the national total.` : ""}</p>` : ""}${!regYears.length && regSectors.length ? html`<p class="mu-note">Regional figures exist for: ${regSectors.map(sc => sectorLabels[sc] ?? sc).join(", ")}. Choose one above to see them.</p>` : ""}`
```

```{ojs}
//| echo: false
{
  if (!regYears.length) {
    return Plot.plot({width: paneW, height: 380, marginLeft: 70, y: {label: yLabel, grid: true, nice: true, zero: true}, x: {tickFormat: "d", label: null, ticks: yearTicks(nat)},
      marks: [Plot.lineY(nat, {x: "year", y: "value", stroke: COLORS.focus, strokeWidth: 3}), Plot.dot(nat, {x: "year", y: "value", fill: COLORS.focus, r: 3}),
              Plot.tip(nat, Plot.pointerX({x: "year", y: "value", title: d => `${d.year}: ${fmt(d.value, 1)} ${u}`}))]});
  }
  const cur = reg.filter(d => d.year === regYear).sort((a, b) => b.value - a.value);
  const natV = nat.find(d => d.year === regYear);
  return Plot.plot({
    width: paneW, height: 34 * cur.length + 50, marginLeft: 130, marginRight: 60,
    x: {label: yLabel, grid: true, nice: true}, y: {label: null, domain: cur.map(d => d.region_en)},
    marks: [
      Plot.barX(cur, {x: "value", y: "region_en", fill: COLORS.focus, rx: 4, insetTop: 6, insetBottom: 6}),
      Plot.text(cur, {x: "value", y: "region_en", text: d => fmt(d.value, d.value < 100 ? 1 : 0), dx: 6, textAnchor: "start", fill: "#3b4a44"}),
      natV && /per|%|rate/i.test(u) ? Plot.ruleX([natV.value], {stroke: COLORS.world, strokeDasharray: "4,3"}) : null,
      natV && /per|%|rate/i.test(u) ? Plot.text([natV], {x: "value", text: d => `Saudi Arabia ${fmt(d.value, 1)}`, frameAnchor: "top", dy: -12, fill: COLORS.world, fontSize: 11}) : null,
      Plot.tip(cur, Plot.pointerY({x: "value", y: "region_en", title: d => `${d.region_en} (${d.region_ar}), ${d.year}\\n${fmt(d.value, 1)} ${u}` + (perPop ? `\\n${fmt(d.count, 0)} in a population of ${fmt(d.population, 0)}${d.approx ? " (estimated)" : ""}` : "")})),
      Plot.ruleX([0])
    ].filter(Boolean)
  });
}
```
:::
::: {.mu-pane}
```{ojs}
//| echo: false
regions = [...new Set(reg.map(d => d.region_en))].sort()
viewof region = regions.length ? Inputs.select([...(nat.length ? ["Saudi Arabia (national)"] : []), ...regions], {label: "Trend for", value: regions.includes(askedRegion) ? askedRegion : undefined}) : Inputs.input("Saudi Arabia (national)")
trend = region === "Saudi Arabia (national)" ? nat : reg.filter(d => d.region_en === region).sort((a, b) => a.year - b.year)
regYears.length ? html`<h3>${region}: trend</h3>` : html``
```

```{ojs}
//| echo: false
!regYears.length ? html`` : trend.length > 1 ? Plot.plot({width: sideW, height: 320, marginLeft: 70, y: {label: yLabel, grid: true, nice: true, zero: true}, x: {tickFormat: "d", label: null, ticks: yearTicks(trend)},
  marks: [Plot.lineY(trend, {x: "year", y: "value", stroke: COLORS.focus, strokeWidth: 3}), Plot.dot(trend, {x: "year", y: "value", fill: COLORS.focus, r: 3.5}),
          Plot.tip(trend, Plot.pointerX({x: "year", y: "value", title: d => `${d.year}: ${fmt(d.value, 1)} ${u}`}))]})
  : html`<p class="mu-note">Only one year is available for this selection.</p>`
```
:::
:::

```{ojs}
//| echo: false
html`<div class="mu-use"><b>Source.</b> Saudi Open Data Platform (open.data.gov.sa), ${m.publishers.join(", ")}. Licensed under the <a href="https://open.data.gov.sa/en/pages/policies/license">Saudi Open Data License</a>. Curated by Mu'ashir from these datasets:
<ul>${m.sources.map(([id, t, u]) => html`<li><a href="${u}">${t}</a> <span class="mu-src">(${id})</span></li>`)}</ul></div>${ctaRegions}`
```

<details><summary>Data table</summary>

```{ojs}
//| echo: false
Inputs.table(rows, {columns: ["region_en", "year", "value", "unit", "sector", "publisher", "notes"], sort: "year", reverse: true})
```

</details>
'''


def main():
    import json
    cfg = yaml.safe_load((SITE / "_quarto.yml").read_text())
    base = cfg["website"]["site-url"].rstrip("/")
    all_ind = {k: v for k, v in yaml.safe_load((ROOT / "config/indicators.yaml").read_text())["indicators"].items()
               if v.get("enabled")}
    site_json = SITE / "data" / "site.json"
    if site_json.exists():  # only indicators that actually have data get pages
        have = json.loads(site_json.read_text())["indicators"]
        indicators = {k: v for k, v in all_ind.items() if k in have}
    else:
        indicators = all_ind
    countries = yaml.safe_load((ROOT / "config/countries.yaml").read_text())
    names = GCC_NAMES
    labels = {"who_gho": "World Health Organization, Global Health Observatory",
              "world_bank": "World Bank, World Development Indicators",
              "un_sdg": "United Nations Statistics Division, SDG Global Database"}
    for d in ("indicators", "countries", "embed"):
        (SITE / d).mkdir(exist_ok=True)
        for old in (SITE / d).glob("*.qmd"):
            old.unlink()
    for ind, spec in indicators.items():
        cite = labels[spec["primary"]]
        text = INDICATOR.format(ind=ind, name=spec["name"], definition=spec["definition"].replace('"', "'"),
                                base=base, slug=slug(ind), cite_source=cite)
        (SITE / "indicators" / f"{slug(ind)}.qmd").write_text(text)
        (SITE / "embed" / f"{slug(ind)}.qmd").write_text(EMBED.format(ind=ind, name=spec["name"], slug=slug(ind)))
    (SITE / "indicators" / "index.qmd").write_text(INDEX_INDICATORS.format())
    for iso3 in countries["groups"]["gcc"]:
        (SITE / "countries" / f"{iso3.lower()}.qmd").write_text(COUNTRY.format(iso3=iso3, name=names[iso3]))

    has_odp = (SITE / "data" / "odp.json").exists()
    regions_page = SITE / "regions.qmd"
    if has_odp:
        regions_page.write_text(REGIONS_PAGE)
    elif regions_page.exists():
        regions_page.unlink()
    has_gbd = (SITE / "data" / "gbd.json").exists()
    causes_page = SITE / "causes.qmd"
    if has_gbd:
        causes_page.write_text(CAUSES)
    elif causes_page.exists():
        causes_page.unlink()

    # navbar: indicators grouped by category
    menu = [{"href": "indicators/index.qmd", "text": "All indicators"}]
    cats = []
    for v in indicators.values():
        if v.get("category", "Other") not in cats:
            cats.append(v.get("category", "Other"))
    for cat in cats:
        menu += [{"text": "---"}, {"text": cat}]
        menu += [{"href": f"indicators/{slug(k)}.qmd", "text": v["short"]}
                 for k, v in indicators.items() if v.get("category", "Other") == cat]
    cfg["website"]["navbar"]["collapse-below"] = "xl"  # the English menu needs 1200px for one line
    cfg["website"]["navbar"]["left"] = [
        {"href": "index.qmd", "text": "Home"},
        {"href": "dashboard.qmd", "text": "Dashboard"},
        {"href": "insights.qmd", "text": "Insights"},
        {"href": "g20.qmd", "text": "G20"},
        {"text": "Indicators", "menu": menu},
        {"text": "Countries", "menu": [{"href": f"countries/{c.lower()}.qmd", "text": names[c]}
                                       for c in countries["groups"]["gcc"]]},
        *([{"href": "regions.qmd", "text": "Saudi regions"}] if has_odp else []),
        *([{"href": "causes.qmd", "text": "Burden of disease"}] if has_gbd else []),
        {"href": "contact.qmd", "text": "Get the data"},
        {"href": "methods.qmd", "text": "Methods"},
        {"href": "about.qmd", "text": "About"},
    ]
    cfg["website"]["navbar"]["right"] = [{"text": "العربية", "href": OTHER_LANGUAGE["en"]}]
    (SITE / "_quarto.yml").write_text(yaml.safe_dump(cfg, sort_keys=False, allow_unicode=True))
    print(f"generated {len(indicators)} indicator and embed pages and {len(countries['groups']['gcc'])} country pages")


if __name__ == "__main__":
    main()
