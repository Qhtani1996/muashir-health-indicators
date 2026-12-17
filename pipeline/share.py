"""Write the colleague-facing exports: one Excel workbook and matching CSVs with stable names.

Usage: python -m pipeline.share [--data data] [--site site/data]
Writes site/data/share/ (served at https://muashir.org/data/share/). Each file is skipped quietly
when its input is missing. CSVs are UTF-8 with a byte-order mark so Excel shows Arabic correctly.
"""
import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
RATE_UNITS = {"count", "persons"}

README = [
    ("Mu'ashir open health data", ""),
    ("Built", "{built}"),
    ("Website", "https://muashir.org"),
    ("", ""),
    ("Sheet", "What it holds"),
    ("indicators", "Global and GCC indicators (WHO, World Bank, UN SDG) for Saudi Arabia, the GCC, the Arab region, the G20 and benchmarks. One row per indicator, country, source, year and sex."),
    ("saudi_regions", "Saudi Open Data Platform indicators by region and year. value_per_10k is added for counts, using GASTAT population; population_estimated = TRUE means the regional population was estimated from its 2022 share."),
    ("population", "GASTAT population, both sexes, all nationalities, national and by region. Regions after 2022 are estimated from 2022 shares (approx = TRUE)."),
    ("gbd", "IHME Global Burden of Disease 2023: deaths and DALYs for Saudi Arabia and the world, by cause group, age and year."),
    ("", ""),
    ("Licences", ""),
    ("WHO GHO, World Bank", "CC BY 4.0. Credit the source."),
    ("UN SDG Global Database", "Free to use with attribution."),
    ("Saudi Open Data Platform", "Saudi Open Data License. Credit: Saudi Open Data Platform (open.data.gov.sa) and the publisher named in each row."),
    ("IHME GBD 2023", "Non-commercial use only, with attribution: Global Burden of Disease Collaborative Network. GBD 2023 Results. IHME, 2025."),
    ("", ""),
    ("Questions", "Meshal Al-Qahtani, alqahtanimeshal96@gmail.com"),
]


def _csv(df: pd.DataFrame, path: Path):
    df.to_csv(path, index=False, encoding="utf-8-sig")


def indicators(data: Path, site: Path) -> pd.DataFrame:
    f, meta_f = data / "indicators.csv", site / "site.json"
    if not f.exists() or not meta_f.exists():
        return pd.DataFrame()
    meta = json.loads(meta_f.read_text())
    df = pd.read_csv(f)
    names = {k: v["name"] for k, v in meta["indicators"].items()}
    df = df[df.indicator.isin(names)].copy()
    df.insert(1, "indicator_name", df.indicator.map(names))
    groups = {k: v["group"] for k, v in meta["countries"].items()}
    cnames = {k: v["name"] for k, v in meta["countries"].items()}
    df["country"] = df.iso3.map(cnames).fillna(df.country)
    df.insert(df.columns.get_loc("country") + 1, "country_group", df.iso3.map(groups).fillna("other"))
    df["g20_member"] = df.iso3.isin(meta.get("g20", []))
    cols = ["indicator", "indicator_name", "unit", "iso3", "country", "country_group", "g20_member",
            "source", "year", "sex", "value", "lower", "upper"]
    return df[cols].sort_values(["indicator", "iso3", "source", "sex", "year"]).reset_index(drop=True)


def regions(data: Path) -> tuple[pd.DataFrame, pd.DataFrame]:
    f, pf = data / "odp.csv", data / "population.csv"
    if not f.exists():
        return pd.DataFrame(), pd.DataFrame()
    odp = pd.read_csv(f)
    pop = pd.read_csv(pf) if pf.exists() else pd.DataFrame(columns=["region_en", "year", "population", "approx"])
    out = odp.merge(pop.rename(columns={"approx": "population_estimated"}), on=["region_en", "year"], how="left")
    rate = out.unit.isin(RATE_UNITS) & out.population.notna()
    out["value_per_10k"] = (out.value / out.population * 10000).where(rate).round(3)
    out["population"] = out.population.where(rate)
    out["population_estimated"] = out.population_estimated.astype("object").where(rate)
    cols = ["indicator_id", "indicator_en", "indicator_ar", "theme", "unit", "geography_level", "region_en",
            "region_ar", "year", "sector", "sex", "nationality", "value", "population", "population_estimated",
            "value_per_10k", "publisher", "dataset_id", "dataset_title_en", "source_url", "notes"]
    return out[cols], pop


def build(data: Path, site: Path):
    share = site / "share"
    share.mkdir(parents=True, exist_ok=True)
    built = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    sheets = {}
    ind = indicators(data, site)
    if not ind.empty:
        sheets["indicators"] = ind
    reg, pop = regions(data)
    if not reg.empty:
        sheets["saudi_regions"] = reg
    if not pop.empty:
        sheets["population"] = pop
    gbd_f = data / "gbd.csv"
    if gbd_f.exists():
        sheets["gbd"] = pd.read_csv(gbd_f)
    if not sheets:
        print("no data to share; skipped")
        return {}
    for name, df in sheets.items():
        _csv(df, share / f"muashir_{name}.csv")
    readme = pd.DataFrame([(a, b.format(built=built)) for a, b in README], columns=["item", "detail"])
    with pd.ExcelWriter(share / "muashir_open_data.xlsx", engine="openpyxl") as xl:
        readme.to_excel(xl, sheet_name="README", index=False, header=False)
        xl.sheets["README"].column_dimensions["A"].width = 28
        xl.sheets["README"].column_dimensions["B"].width = 120
        for name, df in sheets.items():
            df.to_excel(xl, sheet_name=name, index=False)
            ws = xl.sheets[name]
            ws.freeze_panes = "A2"
            ws.auto_filter.ref = ws.dimensions
    manifest = {"built": built, "files": {n: {"rows": len(d), "csv": f"muashir_{n}.csv"} for n, d in sheets.items()},
                "xlsx": "muashir_open_data.xlsx"}
    (share / "manifest.json").write_text(json.dumps(manifest, indent=1))
    print("wrote share exports: " + ", ".join(f"{n} ({len(d)} rows)" for n, d in sheets.items()))
    return sheets


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--data", default=str(ROOT / "data"))
    p.add_argument("--site", default=str(ROOT / "site/data"))
    a = p.parse_args()
    build(Path(a.data), Path(a.site))


if __name__ == "__main__":
    main()
