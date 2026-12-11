"""Fetch every enabled indicator from every source, validate, and write data files.

Usage: python -m pipeline.build [--out data]
"""
import argparse
import datetime as dt
import json
import time
from pathlib import Path

import pandas as pd
import yaml

from pipeline.schema import COLUMNS, validate
from pipeline.sources import who_gho, world_bank

ROOT = Path(__file__).resolve().parent.parent


def load_config():
    countries = yaml.safe_load((ROOT / "config/countries.yaml").read_text())
    indicators = yaml.safe_load((ROOT / "config/indicators.yaml").read_text())["indicators"]
    iso3s = sorted({c for g in countries["groups"].values() for c in g})
    return countries, indicators, iso3s


def collect(indicators, iso3s, aggregates, retrieved_at):
    frames = []
    for ind, spec in indicators.items():
        if not spec.get("enabled"):
            continue
        unit, src = spec["unit"], spec["sources"]
        if "who_gho" in src:
            t = time.monotonic()
            recs = who_gho.fetch(src["who_gho"], iso3s)
            print(f"who_gho {src['who_gho']}: {len(recs)} records in {time.monotonic() - t:.1f}s", flush=True)
            frames.append(who_gho.to_tidy(recs, ind, unit, src["who_gho"], iso3s, retrieved_at))
        for sex, code in src.get("world_bank", {}).items():
            t = time.monotonic()
            recs = world_bank.fetch(code, iso3s + aggregates)
            frames.append(world_bank.to_tidy(recs, ind, unit, code, sex, retrieved_at))
            print(f"world_bank {code}: {len(recs)} records in {time.monotonic() - t:.1f}s", flush=True)
    df = pd.concat([f for f in frames if len(f)], ignore_index=True)
    return df


def fill_country_names(df):
    names = df.dropna(subset=["country"]).drop_duplicates("iso3").set_index("iso3")["country"]
    df["country"] = df["country"].fillna(df["iso3"].map(names)).fillna(df["iso3"])
    return df


def write(df, out: Path, indicators):
    out.mkdir(parents=True, exist_ok=True)
    df = df.sort_values(["indicator", "iso3", "sex", "year", "source"])[COLUMNS]
    df.to_parquet(out / "indicators.parquet", index=False)
    df.to_csv(out / "indicators.csv", index=False)
    for ind, part in df.groupby("indicator"):
        part.to_csv(out / f"{ind}.csv", index=False)
    meta = {
        "built_at": df["retrieved_at"].max(),
        "rows": len(df),
        "indicators": {k: {"name": v["name"], "unit": v["unit"]}
                       for k, v in indicators.items() if v.get("enabled")},
    }
    (out / "metadata.json").write_text(json.dumps(meta, indent=2))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--out", default=str(ROOT / "data"))
    args = p.parse_args()
    countries, indicators, iso3s = load_config()
    now = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    df = collect(indicators, iso3s, countries.get("aggregates", []), now)
    df = validate(fill_country_names(df))
    write(df, Path(args.out), indicators)
    print(f"wrote {len(df)} rows to {args.out}")


if __name__ == "__main__":
    main()
