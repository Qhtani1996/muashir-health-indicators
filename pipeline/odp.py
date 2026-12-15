"""Import curated Saudi Open Data Platform series (data/raw/odp/odp_indicators.csv).

The portal blocks servers outside Saudi Arabia, so the raw files are fetched and curated on a
machine in the Kingdom (see data/raw/odp/README.md) and the tidy result is committed here.

Usage: python -m pipeline.odp [--raw data/raw/odp] [--out data] [--site site/data] [--api site/api]
Does nothing when no curated file is present.
"""
import argparse
import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
REQUIRED = ["indicator_id", "indicator_en", "indicator_ar", "theme", "unit", "geography_level", "region_en",
            "region_ar", "year", "sector", "sex", "nationality", "value", "publisher", "dataset_id",
            "dataset_title_en", "source_url", "notes"]
REGIONS = ["Riyadh", "Makkah", "Madinah", "Qassim", "Eastern Province", "Asir", "Tabuk", "Hail",
           "Northern Borders", "Jazan", "Najran", "Al Baha", "Al Jawf"]
LICENCE = "Saudi Open Data License (https://open.data.gov.sa/en/pages/policies/license)"
KEY = ["indicator_id", "geography_level", "region_en", "year", "sector", "sex", "nationality"]


def load(raw: Path) -> pd.DataFrame:
    f = raw / "odp_indicators.csv"
    if not f.exists():
        return pd.DataFrame(columns=REQUIRED)
    df = pd.read_csv(f, dtype={"dataset_id": str})
    missing = [c for c in REQUIRED if c not in df.columns]
    if missing:
        raise ValueError(f"odp_indicators.csv is missing columns {missing}")
    return df[REQUIRED]


def tidy(df: pd.DataFrame) -> pd.DataFrame:
    if df.empty:
        return df
    df = df.copy()
    for c in ["sector", "notes", "region_ar", "indicator_ar"]:
        df[c] = df[c].astype("object").where(df[c].notna(), "")
    df["sector"] = df["sector"].replace("", "total")
    df["sex"] = df["sex"].fillna("both").replace("", "both")
    df["nationality"] = df["nationality"].fillna("all").replace("", "all")
    df["region_en"] = df["region_en"].fillna("").where(df["geography_level"] == "region", "Saudi Arabia")
    df["year"] = pd.to_numeric(df["year"], errors="coerce")
    df["value"] = pd.to_numeric(df["value"], errors="coerce")
    df = df.dropna(subset=["year", "value"])
    df["year"] = df["year"].astype(int)
    bad_region = df[(df.geography_level == "region") & ~df.region_en.isin(REGIONS)]
    if len(bad_region):
        print(f"dropping {len(bad_region)} rows with unknown regions: {sorted(bad_region.region_en.unique())[:8]}")
        df = df.drop(bad_region.index)
    neg = df[df.value < 0]
    if len(neg):
        raise ValueError(f"{len(neg)} negative values in ODP series")
    dup = df.duplicated(KEY, keep=False)
    if dup.any():
        print(f"warning: {dup.sum()} duplicate keys; keeping the last row of each")
        df = df.drop_duplicates(KEY, keep="last")
    return df.sort_values(["theme", "indicator_id", "geography_level", "region_en", "year"])


def catalogue(df: pd.DataFrame) -> dict:
    out = {}
    for ind, g in df.groupby("indicator_id", sort=False):
        first = g.iloc[0]
        out[ind] = {
            "name": first.indicator_en, "name_ar": first.indicator_ar, "theme": first.theme, "unit": first.unit,
            "years": [int(g.year.min()), int(g.year.max())],
            "regional": bool((g.geography_level == "region").any()),
            "national": bool((g.geography_level == "national").any()),
            "sectors": sorted(g.sector.unique()), "sexes": sorted(g.sex.unique()),
            "nationalities": sorted(g.nationality.unique()),
            "publishers": sorted(g.publisher.unique()),
            "sources": sorted(set(zip(g.dataset_id, g.dataset_title_en, g.source_url))),
        }
    return out


def build(raw: Path, out: Path, site: Path, api: Path, base_url="https://muashir.org"):
    df = tidy(load(raw))
    if df.empty:
        print("no curated ODP file found; skipped")
        return df
    for d in (out, site, api / "v1"):
        d.mkdir(parents=True, exist_ok=True)
    df.to_csv(out / "odp.csv", index=False)
    df.to_csv(site / "odp.csv", index=False)
    df.to_csv(api / "v1" / "odp.csv", index=False)
    meta = {"licence": LICENCE, "source": "Saudi Open Data Platform (open.data.gov.sa)",
            "regions": REGIONS, "indicators": catalogue(df), "csv": f"{base_url}/api/v1/odp.csv"}
    (site / "odp.json").write_text(json.dumps(meta, ensure_ascii=False, default=list))
    (api / "v1" / "odp.json").write_text(json.dumps(meta, ensure_ascii=False, default=list))
    pop = population(raw)
    if not pop.empty:
        pop.to_csv(out / "population.csv", index=False)
        pop.to_csv(site / "population.csv", index=False)
    print(f"wrote {len(df)} ODP rows ({len(meta['indicators'])} indicators), {len(pop)} population rows")
    return df


def population(raw: Path) -> pd.DataFrame:
    """Total population (both sexes, all nationalities) by region and year, from GASTAT.

    GASTAT publishes regional figures up to 2022 and national figures after that. For later
    years each region is estimated as its 2022 share of the national total; those rows carry
    approx=True so the site can label them as approximations."""
    f = raw / "population.csv"
    if not f.exists():
        return pd.DataFrame(columns=["region_en", "year", "population", "approx"])
    p = pd.read_csv(f)
    p = p[(p.sex == "both") & (p.nationality == "all")].copy()
    p["region_en"] = p["region_en"].where(p.geography_level == "region", "Saudi Arabia")
    if (p.population <= 0).any():
        raise ValueError("population.csv has non-positive values")
    unknown = set(p.loc[p.geography_level == "region", "region_en"]) - set(REGIONS)
    if unknown:
        raise ValueError(f"population.csv has unknown regions: {sorted(unknown)}")
    p = p[["region_en", "year", "population"]].astype({"year": int, "population": int})
    p["approx"] = False
    reg = p[p.region_en != "Saudi Arabia"]
    nat = p[p.region_en == "Saudi Arabia"].set_index("year").population
    last = reg.year.max()
    if pd.notna(last):
        share = reg[reg.year == last].set_index("region_en").population / nat[last]
        extra = [{"region_en": r, "year": y, "population": int(round(sh * nat[y])), "approx": True}
                 for y in nat.index if y > last for r, sh in share.items()]
        p = pd.concat([p, pd.DataFrame(extra)], ignore_index=True)
    return p.sort_values(["region_en", "year"]).reset_index(drop=True)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--raw", default=str(ROOT / "data/raw/odp"))
    p.add_argument("--out", default=str(ROOT / "data"))
    p.add_argument("--site", default=str(ROOT / "site/data"))
    p.add_argument("--api", default=str(ROOT / "site/api"))
    a = p.parse_args()
    build(Path(a.raw), Path(a.out), Path(a.site), Path(a.api))


if __name__ == "__main__":
    main()
