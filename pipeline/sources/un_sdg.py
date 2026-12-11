"""UN SDG Global Database API (unstats.un.org/sdgapi). Open data, attribution to the
UN Statistics Division and the custodian agency named in each series."""
import pandas as pd

from pipeline.http import get_json

BASE = "https://unstats.un.org/sdgapi/v1/sdg/Series/Data"
SEX_MAP = {"BOTHSEX": "both", "FEMALE": "female", "MALE": "male"}


def fetch(code, m49_codes):
    rows = []
    for area in m49_codes:   # one call per area keeps requests small and predictable
        page = 1
        while True:
            d = get_json(BASE, {"seriesCode": code, "areaCode": area, "pageSize": 2000, "page": page})
            rows.extend(d.get("data", []))
            if page >= (d.get("totalPages") or 1):
                break
            page += 1
    return rows


def to_tidy(records, indicator, unit, code, m49_to_iso3, retrieved_at, dims=None, scale=1.0):
    """dims: required dimension values, e.g. {"Type of occupation": "PHYS"}."""
    out = []
    for r in records:
        d = r.get("dimensions") or {}
        if dims and any(d.get(k) != v for k, v in dims.items()):
            continue
        sex = SEX_MAP.get(d.get("Sex", "BOTHSEX"))
        iso3 = m49_to_iso3.get(int(r["geoAreaCode"]))
        try:
            value = float(r["value"]) * scale
        except (TypeError, ValueError):
            continue
        if sex is None or iso3 is None:
            continue
        def num(x):
            try:
                return float(x) * scale
            except (TypeError, ValueError):
                return float("nan")
        out.append({
            "indicator": indicator, "source": "un_sdg", "source_code": code, "iso3": iso3,
            "country": r.get("geoAreaName"), "year": int(float(r["timePeriodStart"])), "sex": sex,
            "value": value, "lower": num(r.get("lowerBound")), "upper": num(r.get("upperBound")),
            "unit": unit, "retrieved_at": retrieved_at,
            "_reporting": d.get("Reporting Type", "G"),
        })
    df = pd.DataFrame(out)
    if df.empty:
        return df
    # prefer globally harmonised ("G") figures over national ones, one row per country-year-sex
    df = df.sort_values("_reporting", key=lambda s: s.ne("G")).drop_duplicates(["iso3", "year", "sex"])
    return df.drop(columns="_reporting")
