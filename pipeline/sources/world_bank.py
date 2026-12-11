"""World Bank Indicators API v2. Licence: CC BY 4.0 for most WDI series."""
import pandas as pd

from pipeline.http import get_json

BASE = "https://api.worldbank.org/v2"


def fetch(code, iso3s, start=2000, end=2030):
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


def to_tidy(records, indicator, unit, code, sex, retrieved_at, iso3=None):
    """iso3: set when the records are one aggregate (WLD, HIC...), whose
    countryiso3code the API can leave empty."""
    df = pd.DataFrame(records)
    if df.empty:
        return df
    df = df[df["value"].notna()]
    return pd.DataFrame({
        "indicator": indicator,
        "source": "world_bank",
        "source_code": code,
        "iso3": iso3 if iso3 else df["countryiso3code"],
        "country": df["country"].map(lambda c: c["value"]),
        "year": df["date"].astype(int),
        "sex": sex,
        "value": df["value"].astype(float),
        "lower": float("nan"),
        "upper": float("nan"),
        "unit": unit,
        "retrieved_at": retrieved_at,
    })
