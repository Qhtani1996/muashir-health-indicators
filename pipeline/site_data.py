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
SOURCE_LABELS = {"who_gho": "WHO", "world_bank": "World Bank"}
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
    """Latest value, change since 2000 and GCC rank for one country and indicator."""
    sub = df[(df.indicator == ind) & (df.source == spec["primary"]) & (df.sex == "both")]
    own = sub[sub.iso3 == iso3].sort_values("year")
    if own.empty:
        return None
    last = own.iloc[-1]
    base = own.iloc[0]
    year_vals = sub[(sub.year == last.year) & sub.iso3.isin(gcc)]
    ascending = spec["better"] == "lower"
    ranked = year_vals.sort_values("value", ascending=ascending).reset_index(drop=True)
    rank = int(ranked.index[ranked.iso3 == iso3][0]) + 1
    change = float(last.value - base.value)
    improved = change < 0 if ascending else change > 0
    return {
        "year": int(last.year), "value": round(float(last.value), 3),
        "base_year": int(base.year), "base_value": round(float(base.value), 3),
        "change": round(change, 3), "improved": bool(improved) if change else None,
        "rank": rank, "rank_of": int(len(ranked)), "source": spec["primary"],
        "spark": [[int(y), round(float(v), 3)] for y, v in zip(own.year, own.value)],
    }


def build(data_dir: Path, out: Path):
    countries, indicators = load_config()
    df = pd.read_csv(data_dir / "indicators.csv")
    ctab = country_table(df, countries)
    df["country"] = df["iso3"].map(lambda c: ctab.get(c, {}).get("name", c))
    df["group"] = df["iso3"].map(lambda c: ctab.get(c, {}).get("group", "other"))
    out.mkdir(parents=True, exist_ok=True)
    gcc = countries["groups"]["gcc"]
    site = {"sources": SOURCE_LABELS, "countries": ctab, "focus": countries["focus"],
            "gcc": gcc, "indicators": {}, "headlines": {c: {} for c in gcc}}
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
            "primary": spec["primary"], "headline": spec.get("headline", False),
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
    meta = json.loads((data_dir / "metadata.json").read_text())
    site["built_at"] = meta["built_at"]
    (out / "site.json").write_text(json.dumps(site, ensure_ascii=False))
    shutil.copy(data_dir / "indicators.csv", out / "indicators.csv")
    print(f"wrote site data for {len(indicators)} indicators to {out}")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--data", default=str(ROOT / "data"))
    p.add_argument("--out", default=str(ROOT / "site/data"))
    a = p.parse_args()
    build(Path(a.data), Path(a.out))


if __name__ == "__main__":
    main()
