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
html`<p class="mu-headline">${{h ? html`In <b>${{h.year}}</b>, Saudi Arabia: <b>${{fmt(h.value, meta.decimals)}} ${{meta.unit}}</b>, rank <b>${{h.rank}} of ${{h.rank_of}}</b> in the GCC (${{meta.better}} is better), ${{h.improved ? "better" : "worse"}} than in ${{h.base_year}} (${{fmt(h.base_value, meta.decimals)}}).` : ""}}</p>`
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
latest = d3.max(bySource.filter(d => d.iso3 === focus), d => d.year)
wld = bySource.find(d => d.iso3 === "WLD" && d.year === latest)
md`All countries in ${{latest}}, ${{meta.unit}}, ${{meta.better === "higher" ? "highest" : "lowest"}} (best) first.${{wld ? ` World average: ${{fmt(wld.value, meta.decimals)}}.` : ""}}`
```

```{{ojs}}
//| echo: false
rankChart(Plot, bySource.filter(d => d.year === latest), {{focus, better: meta.better, unit: meta.unit, decimals: meta.decimals, width}})
```

## About this indicator

```{{ojs}}
//| echo: false
md`**Definition.** ${{meta.definition}}

**Unit.** ${{meta.unit}}. **Better when** ${{meta.better}}.

**Sources.** ${{Object.entries(meta.sources).map(([s, c]) => `${{site.sources[s]}}: \\`${{typeof c === "string" ? c : Object.values(c).join(", ")}}\\``).join(" · ")}}. Licence CC BY 4.0. Data retrieved ${{site.built_at.slice(0, 10)}}.

[Download CSV](../data/{ind}.csv) · [Methods and sources](../methods.qmd)`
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
subtitle: "Life expectancy and mortality at a glance, with GCC ranks"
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
html`<div class="mu-tiles">${{Object.entries(site.indicators).map(([k, m]) =>
  tile(Plot, html, site.headlines[iso][k], m, {{href: `../indicators/${{k.replaceAll("_", "-")}}.html`, sources: site.sources}}))}}</div>`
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
subtitle: "Life expectancy and mortality, 2000 to latest year"
---

```{{ojs}}
//| echo: false
site = FileAttachment("../data/site.json").json()
html`<div class="mu-cards">${{Object.entries(site.indicators).map(([k, m]) =>
  html`<a class="mu-card" href="${{k.replaceAll("_", "-")}}.html"><b>${{m.short}}</b><span>${{m.unit}} · ${{Object.keys(m.available).map(s => site.sources[s]).join(", ")}}</span></a>`)}}</div>`
```
'''


def main():
    indicators = {k: v for k, v in yaml.safe_load((ROOT / "config/indicators.yaml").read_text())["indicators"].items()
                  if v.get("enabled")}
    countries = yaml.safe_load((ROOT / "config/countries.yaml").read_text())
    names = {"SAU": "Saudi Arabia", "ARE": "United Arab Emirates", "BHR": "Bahrain",
             "KWT": "Kuwait", "OMN": "Oman", "QAT": "Qatar"}
    (SITE / "indicators").mkdir(exist_ok=True)
    (SITE / "countries").mkdir(exist_ok=True)
    for old in (SITE / "indicators").glob("*.qmd"):
        old.unlink()
    for ind, spec in indicators.items():
        text = INDICATOR.format(ind=ind, name=spec["name"], definition=spec["definition"].replace('"', "'"))
        (SITE / "indicators" / f"{slug(ind)}.qmd").write_text(text)
    (SITE / "indicators" / "index.qmd").write_text(INDEX_INDICATORS.format())
    for iso3 in countries["groups"]["gcc"]:
        (SITE / "countries" / f"{iso3.lower()}.qmd").write_text(COUNTRY.format(iso3=iso3, name=names[iso3]))

    # navbar menus
    cfg_path = SITE / "_quarto.yml"
    cfg = yaml.safe_load(cfg_path.read_text())
    cfg["website"]["navbar"]["left"] = [
        {"href": "index.qmd", "text": "Home"},
        {"text": "Indicators", "menu": [{"href": "indicators/index.qmd", "text": "All indicators"}] +
            [{"href": f"indicators/{slug(k)}.qmd", "text": v["short"]} for k, v in indicators.items()]},
        {"text": "Countries", "menu": [{"href": f"countries/{c.lower()}.qmd", "text": names[c]}
                                       for c in countries["groups"]["gcc"]]},
        {"href": "methods.qmd", "text": "Methods and sources"},
        {"href": "about.qmd", "text": "About"},
    ]
    cfg_path.write_text(yaml.safe_dump(cfg, sort_keys=False, allow_unicode=True))
    print(f"generated {len(indicators)} indicator pages and {len(countries['groups']['gcc'])} country pages")


if __name__ == "__main__":
    main()
