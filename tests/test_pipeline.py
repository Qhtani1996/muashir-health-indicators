import json
from pathlib import Path

import pandas as pd
import pytest

from pipeline import build
from pipeline.schema import validate
from pipeline.sources import who_gho, world_bank

FIX = Path(__file__).parent / "fixtures"
NOW = "2026-12-11T00:00:00Z"


def load(name):
    return json.loads((FIX / name).read_text())


def test_who_to_tidy_maps_sex_and_filters_countries():
    recs = load("who_whosis_000001.json")["value"]
    df = who_gho.to_tidy(recs, "life_expectancy", "years", "WHOSIS_000001", ["SAU", "ARE"], NOW)
    assert set(df["iso3"]) == {"SAU", "ARE"}
    assert set(df["sex"]) == {"both", "female", "male"}
    sau = df[(df.iso3 == "SAU") & (df.sex == "both")]
    assert sau["value"].item() == pytest.approx(74.27)


def test_world_bank_to_tidy_drops_missing_values():
    recs = load("wb_sp_dyn_le00_in.json")[1]
    df = world_bank.to_tidy(recs, "life_expectancy", "years", "SP.DYN.LE00.IN", "both", NOW)
    assert list(df["iso3"]) == ["SAU", "ARE"]
    assert df.loc[df.iso3 == "SAU", "country"].item() == "Saudi Arabia"


def test_world_bank_fetch_follows_pages(monkeypatch):
    pages = {1: [{"pages": 2}, [{"a": 1}]], 2: [{"pages": 2}, [{"a": 2}]]}
    monkeypatch.setattr(world_bank, "get_json", lambda url, params: pages[params["page"]])
    assert world_bank.fetch("X", ["SAU"]) == [{"a": 1}, {"a": 2}]


def test_end_to_end_build_writes_valid_files(tmp_path, monkeypatch):
    # fixtures cover life expectancy only; every other indicator returns no rows
    monkeypatch.setattr(who_gho, "fetch", lambda code, iso3s: load("who_whosis_000001.json")["value"]
                        if code == "WHOSIS_000001" else [])
    wb = load("wb_sp_dyn_le00_in.json")[1]
    agg_row = {**wb[0], "countryiso3code": "", "country": {"id": "XD", "value": "High income"}}
    monkeypatch.setattr(world_bank, "fetch",
                        lambda code, iso3s: wb + [agg_row] if code.startswith("SP.DYN.LE00") else [])
    countries, indicators, iso3s = build.load_config()
    df = build.collect(indicators, iso3s, countries["aggregates"], NOW)
    df = validate(build.fill_country_names(df))
    build.write(df, tmp_path, indicators)
    out = pd.read_csv(tmp_path / "life_expectancy.csv")
    # WHO rows inherit the country name from World Bank rows
    assert out.loc[out.iso3 == "SAU", "country"].eq("Saudi Arabia").all()
    assert {"who_gho", "world_bank"} <= set(out["source"])
    # an aggregate with an empty countryiso3code keeps the code it was requested with
    assert out.loc[out.iso3 == "HIC", "country"].eq("High income").all()
    assert json.loads((tmp_path / "metadata.json").read_text())["rows"] == len(out)


def test_validate_rejects_implausible_values():
    row = dict(indicator="life_expectancy", source="who_gho", source_code="X", iso3="SAU",
               country="Saudi Arabia", year=2019, sex="both", value=740.0, lower=None,
               upper=None, unit="years", retrieved_at=NOW)
    with pytest.raises(ValueError):
        validate(pd.DataFrame([row]))


def test_validate_rejects_duplicates():
    row = dict(indicator="life_expectancy", source="who_gho", source_code="X", iso3="SAU",
               country="Saudi Arabia", year=2019, sex="both", value=74.0, lower=None,
               upper=None, unit="years", retrieved_at=NOW)
    with pytest.raises(Exception):
        validate(pd.DataFrame([row, row]))


def test_site_data_headlines_and_ranks(tmp_path):
    from pipeline import site_data
    rows = []
    vals = {"SAU": (70, 75), "ARE": (72, 80), "BHR": (71, 79), "KWT": (73, 78), "OMN": (69, 77), "QAT": (74, 81)}
    for iso, (a, b) in vals.items():
        for year, v in ((2000, a), (2023, b)):
            rows.append(dict(indicator="life_expectancy", source="who_gho", source_code="X", iso3=iso,
                             country=iso, year=year, sex="both", value=float(v), lower=None, upper=None,
                             unit="years", retrieved_at=NOW))
    data = tmp_path / "data"
    data.mkdir()
    pd.DataFrame(rows).to_csv(data / "indicators.csv", index=False)
    (data / "metadata.json").write_text(json.dumps({"built_at": NOW}))
    site_data.build(data, tmp_path / "out")
    site = json.loads((tmp_path / "out/site.json").read_text())
    h = site["headlines"]["SAU"]["life_expectancy"]
    assert h["value"] == 75 and h["change"] == 5 and h["improved"] is True
    assert (h["rank"], h["rank_of"]) == (6, 6)   # lowest life expectancy of the six
    assert site["headlines"]["QAT"]["life_expectancy"]["rank"] == 1
