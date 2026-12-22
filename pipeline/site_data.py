"""Turn data/indicators.csv into the small files the website reads.

Usage: python -m pipeline.site_data [--data data] [--out site/data]
Writes one CSV per indicator plus site.json (indicator metadata, country groups,
and headline figures for every GCC country).
"""
import argparse
import json
import shutil
from pathlib import Path

import pandas as pd
import yaml

ROOT = Path(__file__).resolve().parent.parent
SOURCE_LABELS = {"who_gho": "WHO", "world_bank": "World Bank", "un_sdg": "UN SDG database"}
SOURCE_LICENCES = {
    "who_gho": "CC BY 4.0 (WHO datasets terms)",
    "world_bank": "CC BY 4.0",
    "un_sdg": "UN SDG Global Database, free reuse with attribution to the UN Statistics Division and custodian agency",
}
AGGREGATE_NAMES = {"WLD": "World", "ARB": "Arab World", "HIC": "High income",
                   "UMC": "Upper middle income"}


def load_config():
    countries = yaml.safe_load((ROOT / "config/countries.yaml").read_text())
    indicators = yaml.safe_load((ROOT / "config/indicators.yaml").read_text())["indicators"]
    return countries, {k: v for k, v in indicators.items() if v.get("enabled")}


def country_table(df, countries):
    names = df.drop_duplicates("iso3").set_index("iso3")["country"].to_dict()
    names.update(AGGREGATE_NAMES)
    rows = {}
    for group, codes in countries["groups"].items():
        for c in codes:
            rows[c] = {"name": names.get(c, c), "group": group}
    for c in countries.get("aggregates", []):
        rows[c] = {"name": names.get(c, c), "group": "aggregate"}
    return rows


def headline(df, ind, spec, iso3, gcc):
    """Latest value, change since the first year and GCC rank for one country and indicator.
    Uses the primary source, or the first other source with data for this country."""
    order = [spec["primary"]] + [x for x in spec["sources"] if x != spec["primary"]]
    for source in order:
        sub = df[(df.indicator == ind) & (df.source == source) & (df.sex == "both")]
        own = sub[sub.iso3 == iso3].sort_values("year")
        if len(own):
            break
    else:
        return None
    last, base = own.iloc[-1], own.iloc[0]
    change = float(last.value - base.value)
    rank = rank_of = improved = None
    tied = False
    if spec["better"] in ("higher", "lower"):
        ascending = spec["better"] == "lower"
        # rank the figures as displayed, so countries showing the same number share a rank
        year_vals = sub[(sub.year == last.year) & sub.iso3.isin(gcc)].value.round(spec.get("decimals", 1))
        own_val = round(float(last.value), spec.get("decimals", 1))
        rank = 1 + int((year_vals < own_val).sum() if ascending else (year_vals > own_val).sum())
        rank_of = int(len(year_vals))
        tied = bool((year_vals == own_val).sum() > 1)
        if change:
            improved = bool(change < 0 if ascending else change > 0)
    return {
        "year": int(last.year), "value": round(float(last.value), 3),
        "base_year": int(base.year), "base_value": round(float(base.value), 3),
        "change": round(change, 3), "improved": improved,
        "rank": rank, "rank_of": rank_of, "tied": tied, "source": source,
        "spark": [[int(y), round(float(v), 3)] for y, v in zip(own.year, own.value)],
    }


API_COLS = ["indicator", "iso3", "country", "source", "year", "sex", "value", "lower", "upper", "unit"]


def _records(part):
    part = part[API_COLS].round({"value": 4, "lower": 4, "upper": 4})
    return [{k: (None if pd.isna(v) else v) for k, v in r.items()} for r in part.to_dict("records")]


def build_api(df, site, api: Path, base_url):
    """Static, versioned API: stable JSON and CSV URLs for every indicator and country."""
    v1 = api / "v1"
    (v1 / "indicators").mkdir(parents=True, exist_ok=True)
    (v1 / "countries").mkdir(parents=True, exist_ok=True)
    stamp = {"built_at": site["built_at"], "licence": site["licences"],
             "citation": "Mu'ashir open health indicators, https://muashir.org. Cite the original source of each series."}
    catalog = {**stamp, "version": "v1", "indicators": [], "countries": []}
    for ind, meta in site["indicators"].items():
        part = df[df.indicator == ind]
        url = f"{base_url}/api/v1/indicators/{ind}"
        (v1 / "indicators" / f"{ind}.json").write_text(json.dumps(
            {**stamp, "indicator": ind, **{k: meta[k] for k in ("name", "unit", "better", "definition", "sources")},
             "data": _records(part)}, ensure_ascii=False))
        part[API_COLS].to_csv(v1 / "indicators" / f"{ind}.csv", index=False)
        catalog["indicators"].append({"id": ind, "name": meta["name"], "unit": meta["unit"],
                                      "category": meta["category"], "sources": list(meta["available"]),
                                      "json": url + ".json", "csv": url + ".csv"})
    for iso3, c in site["countries"].items():
        part = df[df.iso3 == iso3]
        if part.empty:
            continue
        url = f"{base_url}/api/v1/countries/{iso3}"
        (v1 / "countries" / f"{iso3}.json").write_text(json.dumps(
            {**stamp, "iso3": iso3, "name": c["name"], "data": _records(part)}, ensure_ascii=False))
        part[API_COLS].to_csv(v1 / "countries" / f"{iso3}.csv", index=False)
        catalog["countries"].append({"iso3": iso3, "name": c["name"], "group": c["group"],
                                     "json": url + ".json", "csv": url + ".csv"})
    df[API_COLS].to_csv(v1 / "all.csv", index=False)
    catalog["all_csv"] = f"{base_url}/api/v1/all.csv"
    (v1 / "index.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=1))


def build(data_dir: Path, out: Path, api: Path | None = None, base_url="https://muashir.org"):
    countries, indicators = load_config()
    df = pd.read_csv(data_dir / "indicators.csv")
    ctab = country_table(df, countries)
    df["country"] = df["iso3"].map(lambda c: ctab.get(c, {}).get("name", c))
    df["group"] = df["iso3"].map(lambda c: ctab.get(c, {}).get("group", "other"))
    out.mkdir(parents=True, exist_ok=True)
    gcc = countries["groups"]["gcc"]
    site = {"sources": SOURCE_LABELS, "licences": SOURCE_LICENCES, "countries": ctab, "focus": countries["focus"],
            "gcc": gcc, "g20": countries.get("g20_members", []), "indicators": {}, "headlines": {c: {} for c in gcc}}
    for ind, spec in indicators.items():
        part = df[df.indicator == ind]
        if part.empty:
            print(f"warning: no data for {ind}, skipped")
            continue
        cols = ["iso3", "country", "group", "source", "year", "sex", "value", "lower", "upper"]
        part[cols].round({"value": 3, "lower": 3, "upper": 3}).to_csv(out / f"{ind}.csv", index=False)
        site["indicators"][ind] = {
            "name": spec["name"], "short": spec["short"], "unit": spec["unit"],
            "decimals": spec.get("decimals", 1), "better": spec["better"],
            "primary": spec["primary"] if spec["primary"] in part.source.unique() else part.source.iloc[0],
            "headline": spec.get("headline", False), "category": spec.get("category", "Other"),
            "definition": spec["definition"],
            "sources": {s: (c if isinstance(c, str) else c) for s, c in spec["sources"].items()},
            "available": {s: sorted(part[part.source == s].sex.unique().tolist())
                          for s in part.source.unique()},
            "latest_year": int(part.year.max()),
        }
        for c in gcc:
            h = headline(df, ind, spec, c, gcc)
            if h:
                site["headlines"][c][ind] = h
    g20 = countries.get("g20_members", [])
    if g20:
        keep = [(i, m["primary"]) for i, m in site["indicators"].items()]
        sel = pd.concat([df[(df.indicator == i) & (df.source == s)] for i, s in keep])
        sel = sel[(sel.sex == "both") & sel.iso3.isin(g20 + ["WLD"])]
        sel[["indicator", "iso3", "country", "year", "value"]].round({"value": 3}).to_csv(out / "g20.csv", index=False)
    meta = json.loads((data_dir / "metadata.json").read_text())
    site["built_at"] = meta["built_at"]
    (out / "site.json").write_text(json.dumps(site, ensure_ascii=False))
    shutil.copy(data_dir / "indicators.csv", out / "indicators.csv")
    if api is not None:
        build_api(df, site, api, base_url)
    print(f"wrote site data for {len(indicators)} indicators to {out}")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--data", default=str(ROOT / "data"))
    p.add_argument("--out", default=str(ROOT / "site/data"))
    p.add_argument("--api", default=str(ROOT / "site/api"))
    p.add_argument("--base-url", default="https://muashir.org")
    a = p.parse_args()
    build(Path(a.data), Path(a.out), Path(a.api), a.base_url)


if __name__ == "__main__":
    main()
