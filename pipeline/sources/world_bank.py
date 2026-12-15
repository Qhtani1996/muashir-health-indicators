"""World Bank Indicators API v2. Licence: CC BY 4.0 for most WDI series."""
import pandas as pd

from pipeline.http import get_json

BASE = "https://api.worldbank.org/v2"


BATCH = 15  # the API returns 502 when asked for too many countries at once


def fetch(code, iso3s, start=2000, end=2030):
    rows = []
    for i in range(0, len(iso3s), BATCH):
        rows.extend(_fetch_batch(code, iso3s[i:i + BATCH], start, end))
    return rows


def _fetch_batch(code, iso3s, start, end):
    countries = ";".join(iso3s)
    url = f"{BASE}/country/{countries}/indicator/{code}"
    page, rows = 1, []
    while True:
        meta, data = get_json(url, {"format": "json", "per_page": 1000,
                                    "date": f"{start}:{end}", "page": page})
        rows.extend(data or [])
        if page >= meta["pages"]:
            return rows
        page += 1


# The API can leave countryiso3code empty for aggregates; map their 2-character ids.
AGGREGATE_IDS = {"1W": "WLD", "1A": "ARB", "XD": "HIC", "XT": "UMC", "XM": "LIC", "XN": "LMC"}


def to_tidy(records, indicator, unit, code, sex, retrieved_at):
    df = pd.DataFrame(records)
    if df.empty:
        return df
    df = df[df["value"].notna()]
    if df.empty:
        return df
    iso3 = df["countryiso3code"].where(df["countryiso3code"].fillna("") != "",
                                       df["country"].map(lambda c: AGGREGATE_IDS.get(c["id"])))
    out = pd.DataFrame({
        "indicator": indicator,
        "source": "world_bank",
        "source_code": code,
        "iso3": iso3,
        "country": df["country"].map(lambda c: c["value"]),
        "year": df["date"].astype(int),
        "sex": sex,
        "value": df["value"].astype(float),
        "lower": float("nan"),
        "upper": float("nan"),
        "unit": unit,
        "retrieved_at": retrieved_at,
    })
    return out[out["iso3"].notna()]
