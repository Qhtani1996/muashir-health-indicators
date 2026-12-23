"""Write the comparison files that the R, Python and Stata helpers in get-data/ read.

Usage: python -m pipeline.compare [--data data]
Writes data/compare/saudi.csv, gcc.csv and g20.csv: one row per indicator, country, year and sex,
from each indicator's primary source only, so every country in a comparison is measured the same way.
"""
import argparse
from pathlib import Path

import pandas as pd

from pipeline.site_data import SOURCE_LABELS, load_config

ROOT = Path(__file__).resolve().parent.parent
COLUMNS = ["indicator", "name", "short", "unit", "decimals", "better", "iso3", "country", "year", "sex",
           "value", "lower", "upper", "source", "latest"]


def comparison_year(rows, members, focus):
    """Latest year that the focus country and more than half of the group report.
    Falls back to the focus country's own latest year, then to the latest year of anyone."""
    counts = rows.groupby("year")["iso3"].nunique()
    own = set(rows.loc[rows.iso3 == focus, "year"])
    good = [y for y in own if counts[y] * 2 > len(members)]
    return max(good or own or counts.index)


def group_table(df, indicators, members, focus):
    parts = []
    for ind, spec in indicators.items():
        rows = df[(df.indicator == ind) & (df.source == spec["primary"]) & df.iso3.isin(members)]
        for _, part in rows.groupby("sex"):
            year = comparison_year(part, members, focus)
            parts.append(part.assign(name=spec["name"], short=spec["short"], decimals=spec.get("decimals", 1),
                                     better=spec["better"], source=SOURCE_LABELS[spec["primary"]],
                                     latest=(part.year == year).astype(int)))
    out = pd.concat(parts)[COLUMNS].round({"value": 4, "lower": 4, "upper": 4})
    return out.sort_values(["indicator", "sex", "iso3", "year"]).reset_index(drop=True)


def build(data: Path):
    countries, indicators = load_config()
    focus = countries["focus"]
    groups = {"saudi": [focus], "gcc": countries["groups"]["gcc"], "g20": countries["g20_members"]}
    df = pd.read_csv(data / "indicators.csv")
    out = data / "compare"
    out.mkdir(parents=True, exist_ok=True)
    for name, members in groups.items():
        table = group_table(df, indicators, members, focus)
        table.to_csv(out / f"{name}.csv", index=False)
        print(f"wrote {len(table)} rows to {out / name}.csv")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--data", default=str(ROOT / "data"))
    build(Path(p.parse_args().data))


if __name__ == "__main__":
    main()
