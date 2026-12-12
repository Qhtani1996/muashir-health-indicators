"""Import IHME GBD Results Tool exports (data/raw/gbd/*.csv) into a tidy causes table.

Usage: python -m pipeline.gbd [--raw data/raw/gbd] [--out data] [--site site/data] [--api site/api]
Does nothing (and exits cleanly) when no export is present.
"""
import argparse
import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
REQUIRED = ["measure_name", "location_name", "sex_name", "age_name", "cause_id", "cause_name",
            "metric_name", "year", "val", "upper", "lower"]
LOCATIONS = {
    "Saudi Arabia": "SAU", "United Arab Emirates": "ARE", "Bahrain": "BHR", "Kuwait": "KWT",
    "Oman": "OMN", "Qatar": "QAT", "Egypt": "EGY", "Jordan": "JOR", "Iraq": "IRQ", "Lebanon": "LBN",
    "Morocco": "MAR", "Tunisia": "TUN", "Algeria": "DZA", "Yemen": "YEM", "United Kingdom": "GBR",
    "United States of America": "USA", "Japan": "JPN", "Türkiye": "TUR", "Turkey": "TUR",
    "Iran (Islamic Republic of)": "IRN", "Malaysia": "MYS", "Global": "WLD",
}
MEASURES = {"Deaths": "deaths", "DALYs (Disability-Adjusted Life Years)": "dalys", "DALYs": "dalys"}
SEXES = {"Both": "both", "Female": "female", "Male": "male"}
AGES = {"All ages": "all_ages", "Age-standardized": "age_standardized"}
METRICS = {"Number": "number", "Rate": "rate", "Percent": "percent"}
COLUMNS = ["iso3", "country", "measure", "metric", "age", "sex", "cause_id", "cause", "year",
           "value", "lower", "upper"]
ATTRIBUTION = ("Global Burden of Disease Collaborative Network. Global Burden of Disease Study 2023 "
               "(GBD 2023) Results. Seattle, United States: Institute for Health Metrics and "
               "Evaluation (IHME), 2025.")


def read_exports(raw: Path) -> pd.DataFrame:
    frames = []
    for f in sorted(raw.glob("*.csv")):
        df = pd.read_csv(f)
        missing = [c for c in REQUIRED if c not in df.columns]
        if missing:
            raise ValueError(f"{f.name} is not a GBD Results export (missing {missing})")
        frames.append(df)
    return pd.concat(frames, ignore_index=True) if frames else pd.DataFrame(columns=REQUIRED)


def tidy(df: pd.DataFrame) -> pd.DataFrame:
    if df.empty:
        return pd.DataFrame(columns=COLUMNS)
    out = pd.DataFrame({
        "iso3": df["location_name"].map(LOCATIONS),
        "country": df["location_name"],
        "measure": df["measure_name"].map(MEASURES),
        "metric": df["metric_name"].map(METRICS),
        "age": df["age_name"].map(lambda a: AGES.get(a, a)),
        "sex": df["sex_name"].map(SEXES),
        "cause_id": df["cause_id"].astype(int),
        "cause": df["cause_name"],
        "year": df["year"].astype(int),
        "value": df["val"].astype(float),
        "lower": df["lower"].astype(float),
        "upper": df["upper"].astype(float),
    })
    out = out.dropna(subset=["iso3", "measure", "metric", "age", "sex"])
    out = out.drop_duplicates(["iso3", "measure", "metric", "age", "sex", "cause_id", "year"], keep="last")
    bad = (out["value"] < 0) | (out["lower"] > out["value"] + 1e-9) | (out["upper"] < out["value"] - 1e-9)
    if bad.any():
        raise ValueError(f"{bad.sum()} GBD rows have negative values or bounds that exclude the estimate")
    return out.sort_values(["measure", "iso3", "cause", "year"])[COLUMNS]


def build(raw: Path, out: Path, site: Path, api: Path, base_url="https://muashir.org"):
    df = tidy(read_exports(raw))
    if df.empty:
        print("no GBD exports found; skipped")
        return df
    out.mkdir(parents=True, exist_ok=True)
    site.mkdir(parents=True, exist_ok=True)
    (api / "v1").mkdir(parents=True, exist_ok=True)
    df.to_csv(out / "gbd.csv", index=False)
    df.round(4).to_csv(site / "gbd.csv", index=False)
    df.to_csv(api / "v1" / "gbd.csv", index=False)
    meta = {"attribution": ATTRIBUTION, "licence": "IHME Free-of-Charge Non-commercial User Agreement",
            "years": [int(df.year.min()), int(df.year.max())], "causes": int(df.cause_id.nunique()),
            "measures": sorted(df.measure.unique()), "csv": f"{base_url}/api/v1/gbd.csv"}
    (site / "gbd.json").write_text(json.dumps(meta, ensure_ascii=False))
    (api / "v1" / "gbd.json").write_text(json.dumps({**meta, "data": json.loads(df.round(4).to_json(orient="records"))}, ensure_ascii=False))
    print(f"wrote {len(df)} GBD rows ({meta['causes']} causes, {meta['years'][0]}-{meta['years'][1]})")
    return df


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--raw", default=str(ROOT / "data/raw/gbd"))
    p.add_argument("--out", default=str(ROOT / "data"))
    p.add_argument("--site", default=str(ROOT / "site/data"))
    p.add_argument("--api", default=str(ROOT / "site/api"))
    a = p.parse_args()
    build(Path(a.raw), Path(a.out), Path(a.site), Path(a.api))


if __name__ == "__main__":
    main()
