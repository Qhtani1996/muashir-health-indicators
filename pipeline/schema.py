"""The one tidy table every source is converted into, and the checks it must pass."""
import pandas as pd
import pandera.pandas as pa

COLUMNS = [
    "indicator", "source", "source_code", "iso3", "country", "year", "sex",
    "value", "lower", "upper", "unit", "retrieved_at",
]

SEXES = ["both", "female", "male"]

tidy_schema = pa.DataFrameSchema(
    {
        "indicator": pa.Column(str),
        "source": pa.Column(str, pa.Check.isin(["who_gho", "world_bank", "un_sdg"])),
        "source_code": pa.Column(str),
        "iso3": pa.Column(str, pa.Check.str_matches(r"^[A-Z0-9]{3}$")),
        "country": pa.Column(str, nullable=True),
        "year": pa.Column(int, pa.Check.in_range(1950, 2100)),
        "sex": pa.Column(str, pa.Check.isin(SEXES)),
        "value": pa.Column(float, nullable=False),
        "lower": pa.Column(float, nullable=True),
        "upper": pa.Column(float, nullable=True),
        "unit": pa.Column(str),
        "retrieved_at": pa.Column(str),
    },
    checks=[
        # bounds, when present, must contain the point estimate
        pa.Check(lambda d: ((d["lower"].isna()) | (d["lower"] <= d["value"])).all(),
                 error="lower bound above value"),
        pa.Check(lambda d: ((d["upper"].isna()) | (d["upper"] >= d["value"])).all(),
                 error="upper bound below value"),
    ],
    unique=["indicator", "source", "iso3", "year", "sex"],
    strict=True,
    ordered=True,
    coerce=True,
)

# Plausibility ranges per indicator, to catch unit changes or broken parses.
PLAUSIBLE = {
    "life_expectancy": (20.0, 95.0),
    "hale": (15.0, 85.0),
    "life_expectancy_60": (5.0, 40.0),
    "under5_mortality": (0.5, 400.0),
    "infant_mortality": (0.5, 250.0),
    "neonatal_mortality": (0.1, 100.0),
    "maternal_mortality": (0.0, 3000.0),
    "adult_mortality": (10.0, 900.0),
    "ncd_mortality": (1.0, 70.0),
    "crude_death_rate": (0.5, 60.0),
    "suicide_rate": (0.0, 100.0),
    "road_traffic_deaths": (0.0, 100.0),
    "uhc_index": (0.0, 100.0),
    "physicians_density": (0.0, 150.0),
    "nurses_density": (0.0, 300.0),
    "hospital_beds": (0.0, 20.0),
    "health_spending": (0.0, 25.0),
    "measles_immunization": (0.0, 100.0),
    "skilled_birth_attendance": (0.0, 100.0),
}


def validate(df, max_bad_share=0.02):
    """Schema check, then plausibility ranges. A handful of out-of-range points (at most
    max_bad_share of an indicator's rows) are dropped and reported; more than that means a
    unit change or broken parse, and the run fails."""
    df = tidy_schema.validate(df)
    keep = pd.Series(True, index=df.index)
    for ind, (lo, hi) in PLAUSIBLE.items():
        rows = df["indicator"] == ind
        bad = rows & ~df["value"].between(lo, hi)
        if not bad.any():
            continue
        shown = df.loc[bad, ["source", "iso3", "year", "sex", "value"]].head(10).to_string()
        if bad.sum() > max(1, max_bad_share * rows.sum()) or bad.sum() == rows.sum():
            raise ValueError(f"{ind}: {bad.sum()} values outside {lo}-{hi}\n{shown}")
        print(f"warning: dropped {bad.sum()} implausible {ind} values outside {lo}-{hi}:\n{shown}")
        keep &= ~bad
    return df[keep]
