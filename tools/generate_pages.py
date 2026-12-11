"""Generate the Quarto pages for every indicator and GCC country from config.

Usage: python tools/generate_pages.py
Pages are plain .qmd files with Observable JS that read site/data/*.
"""
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"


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
meta = site.indicators["{ind}"]
focus = site.focus
```

```{{ojs}}
//| echo: false
h = site.headlines[focus]["{ind}"]
html`<p class="mu-headline">${{h ? html`In <b>${{h.year}}</b>, Saudi Arabia: <b>${{fmt(h.value, meta.decimals)}} ${{meta.unit}}</b>${{h.rank ? html`, rank <b>${{h.rank}} of ${{h.rank_of}}</b> in the GCC (${{meta.better}} is better)` : ""}}${{h.improved == null ? html`, compared with ${{fmt(h.base_value, meta.decimals)}} in ${{h.base_year}}.` : html`, ${{h.improved ? "better" : "worse"}} than in ${{h.base_year}} (${{fmt(h.base_value, meta.decimals)}}).`}}` : html`No recent data for Saudi Arabia in this indicator.`}}</p>`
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
groupOrder = ({{gcc: 0, aggregate: 1, arab_region: 2, benchmarks: 3}})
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
trendChart(Plot, d3, rows, {{focus, highlight: site.gcc, unit: meta.unit, decimals: meta.decimals, width}})
```

## Latest year compared

```{{ojs}}
//| echo: false
bySource = raw.filter(d => d.source === source && d.sex === sex)
latest = d3.max(bySource.filter(d => d.iso3 === focus), d => d.year) ?? d3.max(bySource, d => d.year)
wld = bySource.find(d => d.iso3 === "WLD" && d.year === latest)
md`All countries in ${{latest}}, ${{meta.unit}}, ${{meta.better === "lower" ? "lowest (best) first" : meta.better === "higher" ? "highest (best) first" : "highest first"}}.${{wld ? ` World average: ${{fmt(wld.value, meta.decimals)}}.` : ""}}`
```

```{{ojs}}
//| echo: false
rankChart(Plot, bySource.filter(d => d.year === latest), {{focus, better: meta.better, unit: meta.unit, decimals: meta.decimals, width}})
```


## Use this data

::: {{.mu-use}}
Use these links directly in your own tools. They always point to the latest monthly update.

- CSV: <span class="mu-url">{base}/api/v1/indicators/{ind}.csv</span>
- JSON: <span class="mu-url">{base}/api/v1/indicators/{ind}.json</span>

::: {{.panel-tabset}}
## Python
```python
import pandas as pd

df = pd.read_csv("{base}/api/v1/indicators/{ind}.csv")
saudi = df[(df.iso3 == "SAU") & (df.sex == "both")]
print(saudi.pivot(index="year", columns="source", values="value").tail())
```

## R
```r
df <- read.csv("{base}/api/v1/indicators/{ind}.csv")
saudi <- subset(df, iso3 == "SAU" & sex == "both")
tail(saudi[order(saudi$year), c("year", "source", "value")])
```

## Excel / Power BI
1. **Excel:** Data → Get Data → From Other Sources → From Web. **Power BI:** Get data → Web.
2. Paste `{base}/api/v1/indicators/{ind}.csv` and choose Load.
3. Refresh the query any time to pull the latest monthly update.

In Google Sheets, type `=IMPORTDATA("{base}/api/v1/indicators/{ind}.csv")` in a cell.

## JavaScript
```js
const res = await fetch("{base}/api/v1/indicators/{ind}.json");
const {{data}} = await res.json();
const saudi = data.filter(d => d.iso3 === "SAU" && d.sex === "both");
```

## Embed
Paste this into any web page or blog to show a live chart. Change `country` to any ISO3 code, and `compare` to a comma-separated list.

```html
<iframe src="{base}/embed/{slug}.html?country=SAU&compare=ARE,KWT,QAT,BHR,OMN"
  width="100%" height="480" style="border:0" loading="lazy"
  title="{name}, Mu'ashir"></iframe>
```

## Cite
```text
{cite_source}. {name}. Compiled by Mu'ashir open health indicators, {base}/indicators/{slug}.html. Accessed [date].
```
Cite the original source as well; licences are listed below.
:::
:::

## About this indicator

```{{ojs}}
//| echo: false
md`**Definition.** ${{meta.definition}}

**Unit.** ${{meta.unit}}. ${{meta.better === "neutral" ? "**Direction.** Neither higher nor lower is simply better; read it with other indicators." : `**Better when** ${{meta.better}}.`}}

**Sources.** ${{Object.entries(meta.sources).map(([s, c]) => `${{site.sources[s]}}: \\`${{typeof c === "string" ? c : Object.values(c).join(", ")}}\\``).join(" · ")}}. Licences: ${{Object.keys(meta.available).map(s => `${{site.sources[s]}}: ${{site.licences[s]}}`).join("; ")}}. Data retrieved ${{site.built_at.slice(0, 10)}}.

[Download CSV](../data/{ind}.csv) · [Methods and sources](../methods.html)`
```

<details><summary>Data table</summary>

```{{ojs}}
//| echo: false
Inputs.table(rows, {{columns: ["country", "year", "sex", "value", "lower", "upper", "source"], sort: "year", reverse: true}})
```

</details>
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
title: "Causes of death and disability"
subtitle: "What people in the GCC die from, and what costs them healthy years, from the Global Burden of Disease study."
---

```{ojs}
//| echo: false
import {trendChart, fmt, COLORS} from "./assets/mu.js"
gbd = FileAttachment("data/gbd.csv").csv({typed: true})
gmeta = FileAttachment("data/gbd.json").json()
site = FileAttachment("data/site.json").json()
```

```{ojs}
//| echo: false
measureLabels = ({deaths: "Deaths", dalys: "DALYs (healthy years lost)"})
ageLabels = ({age_standardized: "Age-standardised rate", all_ages: "All-ages rate"})
sexLabels = ({both: "Both sexes", female: "Female", male: "Male"})
countryNames = Array.from(new Map(gbd.map(d => [d.iso3, d.country])).entries())
  .sort((a, b) => (a[0] === "SAU" ? -1 : b[0] === "SAU" ? 1 : a[1].localeCompare(b[1])))
viewof countryName = Inputs.select(countryNames.map(d => d[1]), {label: "Country", value: countryNames[0][1]})
iso = countryNames.find(d => d[1] === countryName)[0]
measures = ["deaths", "dalys"].filter(m => gbd.some(d => d.measure === m))
viewof measureLabel = Inputs.radio(measures.map(m => measureLabels[m]), {label: "Measure", value: measureLabels[measures[0]]})
measure = measures.find(m => measureLabels[m] === measureLabel)
ages = ["age_standardized", "all_ages"].filter(a => gbd.some(d => d.metric === "rate" && d.age === a))
viewof ageLabel = Inputs.radio(ages.map(a => ageLabels[a]), {label: "Rate", value: ageLabels[ages[0]]})
age = ages.find(a => ageLabels[a] === ageLabel)
sexes = ["both", "female", "male"].filter(s => gbd.some(d => d.sex === s))
viewof sexLabel = Inputs.radio(sexes.map(s => sexLabels[s]), {label: "Sex", value: sexLabels[sexes[0]]})
sex = sexes.find(s => sexLabels[s] === sexLabel)
rates = gbd.filter(d => d.metric === "rate" && d.measure === measure && d.age === age && d.sex === sex)
years = [...new Set(rates.filter(d => d.iso3 === iso).map(d => d.year))].sort()
viewof year = Inputs.range([years[0], years.at(-1)], {label: "Year", step: 1, value: years.at(-1)})
```

```{ojs}
//| echo: false
top = rates.filter(d => d.iso3 === iso && d.year === year).sort((a, b) => b.value - a.value).slice(0, 12)
html`<h3>Leading causes in ${countryName}, ${year}</h3>
<p class="mu-note">${measureLabels[measure]} per 100,000 people (${ageLabels[age].toLowerCase()}, ${sexLabels[sex].toLowerCase()}). Lines show the 95% uncertainty interval.</p>`
```

```{ojs}
//| echo: false
Plot.plot({
  width, height: 34 * top.length + 40, marginLeft: 260, marginRight: 60,
  x: {label: "per 100,000", grid: true, nice: true},
  y: {label: null, domain: top.map(d => d.cause)},
  marks: [
    Plot.barX(top, {x: "value", y: "cause", fill: COLORS.focus, rx: 4, insetTop: 6, insetBottom: 6}),
    Plot.ruleY(top, {x1: "lower", x2: "upper", y: "cause", stroke: "#17201c", strokeOpacity: 0.5}),
    Plot.text(top, {x: "upper", y: "cause", text: d => fmt(d.value, 1), dx: 6, textAnchor: "start", fill: "#3b4a44"}),
    Plot.tip(top, Plot.pointerY({x: "value", y: "cause", title: d => `${d.cause}\n${fmt(d.value, 1)} per 100,000\n95% UI ${fmt(d.lower, 1)} to ${fmt(d.upper, 1)}`})),
    Plot.ruleX([0])
  ]
})
```

```{ojs}
//| echo: false
causes = [...new Set(rates.map(d => d.cause))].sort()
viewof cause = Inputs.select(causes, {label: "Trend for cause", value: top[0]?.cause})
html`<h3>${cause}: ${countryName} compared with the region</h3>`
```

```{ojs}
//| echo: false
trendChart(Plot, d3, rates.filter(d => d.cause === cause).map(d => ({...d, country: d.country})),
  {focus: iso, highlight: site.gcc, unit: "per 100,000", decimals: 1, width})
```

<div class="mu-legend"><span><i style="background:#0b7a55;height:4px"></i>Selected country</span><span><i style="background:#8c8c8c"></i>Other GCC</span><span><i style="background:#c9c9c9"></i>Other countries</span><span><i style="border-top:2px dashed #17201c;height:0"></i>Global</span><span><i style="background:#0b7a55;opacity:.15;height:10px"></i>Uncertainty interval</span></div>

## Use this data

The full table is at [`api/v1/gbd.csv`](api/v1/gbd.csv) (one row per country, cause, year, sex, age and measure).

```python
import pandas as pd
gbd = pd.read_csv("https://muashir.org/api/v1/gbd.csv")
```

## About these estimates

GBD figures are **modelled estimates**, not counts from death registration. They fill gaps in national data with statistical models, so they come with uncertainty intervals and can change when IHME releases a new round. Rates per 100,000 are shown; age-standardised rates are the fair way to compare countries with different age structures.

::: {.callout-note appearance="simple"}
**Source and licence.** Global Burden of Disease Collaborative Network. Global Burden of Disease Study 2023 (GBD 2023) Results. Seattle, United States: Institute for Health Metrics and Evaluation (IHME), 2025. Available from https://vizhub.healthdata.org/gbd-results/. Used under the IHME Free-of-Charge Non-commercial User Agreement. Mu'ashir is a free, non-commercial site; reuse of these data is limited to non-commercial purposes.
:::

```{ojs}
//| echo: false
Inputs.table(rates.filter(d => d.iso3 === iso && d.year === year).sort((a, b) => b.value - a.value),
  {columns: ["cause", "value", "lower", "upper"], header: {cause: "Cause", value: "Rate", lower: "Lower 95%", upper: "Upper 95%"},
   format: {value: v => fmt(v, 1), lower: v => fmt(v, 1), upper: v => fmt(v, 1)}})
```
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
    names = {"SAU": "Saudi Arabia", "ARE": "United Arab Emirates", "BHR": "Bahrain",
             "KWT": "Kuwait", "OMN": "Oman", "QAT": "Qatar"}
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
    cfg["website"]["navbar"]["left"] = [
        {"href": "index.qmd", "text": "Home"},
        {"text": "Indicators", "menu": menu},
        {"text": "Countries", "menu": [{"href": f"countries/{c.lower()}.qmd", "text": names[c]}
                                       for c in countries["groups"]["gcc"]]},
        *([{"href": "causes.qmd", "text": "Causes of death"}] if has_gbd else []),
        {"href": "api.qmd", "text": "Use the data"},
        {"href": "methods.qmd", "text": "Methods"},
        {"href": "about.qmd", "text": "About"},
    ]
    (SITE / "_quarto.yml").write_text(yaml.safe_dump(cfg, sort_keys=False, allow_unicode=True))
    print(f"generated {len(indicators)} indicator and embed pages and {len(countries['groups']['gcc'])} country pages")


if __name__ == "__main__":
    main()
