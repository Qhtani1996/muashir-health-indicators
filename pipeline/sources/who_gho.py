"""WHO Global Health Observatory OData API. Licence: CC BY 4.0 (WHO datasets terms)."""
import pandas as pd

from pipeline.http import get_json

BASE = "https://ghoapi.azureedge.net/api"
SEX_MAP = {"SEX_BTSX": "both", "BTSX": "both", "SEX_FMLE": "female", "FMLE": "female",
           "SEX_MLE": "male", "MLE": "male"}


def fetch(code, iso3s):
    """Country rows for one GHO indicator code (raw OData records)."""
    url = f"{BASE}/{code}"
    countries = " or ".join(f"SpatialDim eq '{c}'" for c in iso3s)
    params = {"$filter": f"SpatialDimType eq 'COUNTRY' and ({countries})"}
    rows = []
    while url:
        data = get_json(url, params)
        rows.extend(data.get("value", []))
        url, params = data.get("@odata.nextLink"), None
    return rows


def to_tidy(records, indicator, unit, code, iso3s, retrieved_at):
    df = pd.DataFrame(records)
    if df.empty:
        return df
    df = df[df["SpatialDim"].isin(iso3s) & df["NumericValue"].notna()]
    sex = df["Dim1"].map(SEX_MAP) if "Dim1" in df else pd.Series("both", index=df.index)
    out = pd.DataFrame({
        "indicator": indicator,
        "source": "who_gho",
        "source_code": code,
        "iso3": df["SpatialDim"],
        "country": None,
        "year": df["TimeDim"].astype(int),
        "sex": sex,
        "value": df["NumericValue"].astype(float),
        "lower": pd.to_numeric(df.get("Low"), errors="coerce"),
        "upper": pd.to_numeric(df.get("High"), errors="coerce"),
        "unit": unit,
        "retrieved_at": retrieved_at,
    })
    return out[out["sex"].notna()]
