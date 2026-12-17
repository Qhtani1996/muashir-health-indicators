import json
from pathlib import Path

import pandas as pd
import pytest

from pipeline import build
from pipeline.schema import validate
from pipeline.sources import un_sdg, who_gho, world_bank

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
    monkeypatch.setattr(un_sdg, "fetch", lambda code, areas: [])
    df, failures = build.collect(indicators, iso3s, countries, NOW)
    assert failures == []
    df = validate(build.fill_country_names(df))
    build.write(df, tmp_path, indicators)
    out = pd.read_csv(tmp_path / "life_expectancy.csv")
    # WHO rows inherit the country name from World Bank rows
    assert out.loc[out.iso3 == "SAU", "country"].eq("Saudi Arabia").all()
    assert {"who_gho", "world_bank"} <= set(out["source"])
    # an aggregate with an empty countryiso3code keeps the code it was requested with
    assert out.loc[out.iso3 == "HIC", "country"].eq("High income").all()
    assert json.loads((tmp_path / "metadata.json").read_text())["rows"] == len(out)


def test_validate_drops_a_single_outlier_but_rejects_many():
    good = [dict(indicator="life_expectancy", source="who_gho", source_code="X", iso3="SAU",
                 country="Saudi Arabia", year=y, sex="both", value=74.0, lower=None,
                 upper=None, unit="years", retrieved_at=NOW) for y in range(1960, 2020)]
    one_bad = good + [{**good[0], "year": 2021, "value": 740.0}]
    assert len(validate(pd.DataFrame(one_bad))) == len(good)
    many_bad = good + [{**good[0], "year": 2021 + i, "value": 740.0} for i in range(5)]
    with pytest.raises(ValueError):
        validate(pd.DataFrame(many_bad))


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
    site_data.build(data, tmp_path / "out", tmp_path / "api")
    site = json.loads((tmp_path / "out/site.json").read_text())
    h = site["headlines"]["SAU"]["life_expectancy"]
    assert h["value"] == 75 and h["change"] == 5 and h["improved"] is True
    assert (h["rank"], h["rank_of"]) == (6, 6)   # lowest life expectancy of the six
    assert site["headlines"]["QAT"]["life_expectancy"]["rank"] == 1
    catalog = json.loads((tmp_path / "api/v1/index.json").read_text())
    assert catalog["indicators"][0]["csv"] == "https://muashir.org/api/v1/indicators/life_expectancy.csv"
    one = json.loads((tmp_path / "api/v1/countries/SAU.json").read_text())
    assert len(one["data"]) == 2 and one["data"][0]["lower"] is None


def test_un_sdg_to_tidy_prefers_global_and_filters_dims():
    recs = [
        {"geoAreaCode": "682", "geoAreaName": "Saudi Arabia", "timePeriodStart": 2021.0, "value": "3.1",
         "dimensions": {"Sex": "BOTHSEX", "Type of occupation": "PHYS", "Reporting Type": "N"}},
        {"geoAreaCode": "682", "geoAreaName": "Saudi Arabia", "timePeriodStart": 2021.0, "value": "29.5",
         "upperBound": "31", "lowerBound": "28",
         "dimensions": {"Sex": "BOTHSEX", "Type of occupation": "PHYS", "Reporting Type": "G"}},
        {"geoAreaCode": "682", "geoAreaName": "Saudi Arabia", "timePeriodStart": 2021.0, "value": "55",
         "dimensions": {"Sex": "BOTHSEX", "Type of occupation": "NURS", "Reporting Type": "G"}},
        {"geoAreaCode": "999", "geoAreaName": "Elsewhere", "timePeriodStart": 2021.0, "value": "1",
         "dimensions": {"Type of occupation": "PHYS"}},
    ]
    df = un_sdg.to_tidy(recs, "physicians", "per 10,000", "SH_MED_DEN", {682: "SAU"}, NOW,
                        dims={"Type of occupation": "PHYS"})
    assert len(df) == 1
    row = df.iloc[0]
    assert (row.iso3, row.sex, row.value, row.lower) == ("SAU", "both", 29.5, 28.0)


def test_collect_skips_a_failing_call(monkeypatch):
    def boom(code, iso3s):
        raise ConnectionError("down")
    monkeypatch.setattr(who_gho, "fetch", boom)
    monkeypatch.setattr(world_bank, "fetch", lambda code, iso3s: load("wb_sp_dyn_le00_in.json")[1]
                        if code == "SP.DYN.LE00.IN" else [])
    monkeypatch.setattr(un_sdg, "fetch", lambda code, areas: [])
    countries, indicators, iso3s = build.load_config()
    only = {"life_expectancy": indicators["life_expectancy"]}
    df, failures = build.collect(only, iso3s, countries, NOW)
    assert len(failures) == 1 and set(df.source) == {"world_bank"}


def test_collect_keeps_last_snapshot_when_a_source_is_down(monkeypatch):
    def boom(*a):
        raise ConnectionError("down")
    monkeypatch.setattr(who_gho, "fetch", lambda code, iso3s: [])
    monkeypatch.setattr(world_bank, "fetch", boom)
    monkeypatch.setattr(un_sdg, "fetch", lambda code, areas: [])
    countries, indicators, iso3s = build.load_config()
    only = {"life_expectancy": indicators["life_expectancy"]}
    prev = pd.DataFrame([{"indicator": "life_expectancy", "source": "world_bank", "source_code": code,
                          "iso3": "SAU", "country": "Saudi Arabia", "year": 2020, "sex": sex, "value": 76.0,
                          "lower": None, "upper": None, "unit": "years", "retrieved_at": "2026-01-01T00:00:00Z"}
                         for code, sex in [("SP.DYN.LE00.IN", "both"), ("SP.DYN.LE00.FE.IN", "female"), ("SP.DYN.LE00.MA.IN", "male")]])
    df, failures = build.collect(only, iso3s, countries, NOW, previous=prev, max_strikes=1)
    assert len(df) == 3 and set(df.value) == {76.0} and len(failures) == 3
    assert all("down" in f or "skipped" in f for f in failures)


def _gbd_rows():
    rows = []
    for loc in ("Saudi Arabia", "Kuwait", "Atlantis"):
        for cause_id, cause, v in ((491, "Cardiovascular diseases", 200.0), (688, "Transport injuries", 40.0)):
            for year in (2000, 2023):
                rows.append(dict(population_group_id=1, population_group_name="All Population", measure_id=1,
                                 measure_name="Deaths", location_id=1, location_name=loc, sex_id=3, sex_name="Both",
                                 age_id=27, age_name="Age-standardized", cause_id=cause_id, cause_name=cause,
                                 metric_id=3, metric_name="Rate", year=year, val=v, upper=v * 1.2, lower=v * 0.8))
    return rows


def test_gbd_import(tmp_path):
    from pipeline import gbd
    raw = tmp_path / "raw"
    raw.mkdir()
    pd.DataFrame(_gbd_rows()).to_csv(raw / "IHME-GBD_2023_DATA-test.csv", index=False)
    df = gbd.build(raw, tmp_path / "data", tmp_path / "site", tmp_path / "api")
    assert set(df.iso3) == {"SAU", "KWT"}          # unknown locations are dropped
    assert set(df.age) == {"age_standardized"} and set(df.measure) == {"deaths"}
    meta = json.loads((tmp_path / "site/gbd.json").read_text())
    assert meta["causes"] == 2 and meta["years"] == [2000, 2023]


def test_gbd_import_skips_when_empty(tmp_path):
    from pipeline import gbd
    (tmp_path / "raw").mkdir()
    assert gbd.build(tmp_path / "raw", tmp_path / "d", tmp_path / "s", tmp_path / "a").empty
    assert not (tmp_path / "s/gbd.json").exists()


def test_gbd_rejects_foreign_csv(tmp_path):
    from pipeline import gbd
    raw = tmp_path / "raw"
    raw.mkdir()
    pd.DataFrame({"a": [1]}).to_csv(raw / "other.csv", index=False)
    with pytest.raises(ValueError):
        gbd.build(raw, tmp_path / "d", tmp_path / "s", tmp_path / "a")


def _odp_rows():
    rows = []
    regions = ["Riyadh", "Makkah", "Atlantis"]
    for year in (2020, 2021, 2022):
        for i, reg in enumerate(regions):
            rows.append(dict(indicator_id="beds_per_10k", indicator_en="Hospital beds per 10,000", indicator_ar="أسرة",
                             theme="Hospitals", unit="per 10,000 population", geography_level="region", region_en=reg,
                             region_ar="", year=year, sector="", sex="", nationality="", value=20 + i + year - 2020,
                             publisher="Ministry of Health", dataset_id="abc", dataset_title_en="Beds",
                             source_url="https://open.data.gov.sa/en/datasets/view/abc", notes=""))
        rows.append(dict(rows[-1], geography_level="national", region_en="", value=22.0))
    return rows


def test_odp_import(tmp_path):
    from pipeline import odp
    raw = tmp_path / "raw"
    raw.mkdir()
    pd.DataFrame(_odp_rows()).to_csv(raw / "odp_indicators.csv", index=False)
    df = odp.build(raw, tmp_path / "d", tmp_path / "s", tmp_path / "a")
    assert "Atlantis" not in set(df.region_en)
    assert set(df.sector) == {"total"} and set(df.sex) == {"both"}
    meta = json.loads((tmp_path / "s/odp.json").read_text())
    assert meta["indicators"]["beds_per_10k"]["years"] == [2020, 2022]
    assert meta["indicators"]["beds_per_10k"]["regional"] is True


def test_odp_skips_when_absent(tmp_path):
    from pipeline import odp
    (tmp_path / "raw").mkdir()
    assert odp.build(tmp_path / "raw", tmp_path / "d", tmp_path / "s", tmp_path / "a").empty


def test_population_carries_regional_shares_forward(tmp_path):
    from pipeline import odp
    rows = [
        {"geography_level": "national", "region_en": "", "year": 2022, "sex": "both", "nationality": "all", "population": 100},
        {"geography_level": "region", "region_en": "Riyadh", "year": 2022, "sex": "both", "nationality": "all", "population": 40},
        {"geography_level": "region", "region_en": "Makkah", "year": 2022, "sex": "both", "nationality": "all", "population": 60},
        {"geography_level": "national", "region_en": "", "year": 2023, "sex": "both", "nationality": "all", "population": 200},
        {"geography_level": "national", "region_en": "", "year": 2023, "sex": "male", "nationality": "all", "population": 120},
    ]
    pd.DataFrame(rows).to_csv(tmp_path / "population.csv", index=False)
    p = odp.population(tmp_path)
    r23 = p[(p.region_en == "Riyadh") & (p.year == 2023)].iloc[0]
    assert r23.population == 80 and bool(r23.approx)
    assert not p[(p.region_en == "Saudi Arabia") & (p.year == 2023)].approx.iloc[0]
    assert len(p) == 6  # 2 national + 2 regions x 2 years


def test_share_exports_add_rates(tmp_path):
    from pipeline import share
    data, site = tmp_path / "data", tmp_path / "site"
    data.mkdir(); site.mkdir()
    pd.DataFrame([{"indicator_id": "beds", "indicator_en": "Beds", "indicator_ar": "", "theme": "t", "unit": "count",
                   "geography_level": "region", "region_en": "Riyadh", "region_ar": "", "year": 2022, "sector": "total",
                   "sex": "both", "nationality": "all", "value": 50, "publisher": "MOH", "dataset_id": "x",
                   "dataset_title_en": "", "source_url": "", "notes": ""}]).to_csv(data / "odp.csv", index=False)
    pd.DataFrame([{"region_en": "Riyadh", "year": 2022, "population": 100000, "approx": False}]).to_csv(data / "population.csv", index=False)
    sheets = share.build(data, site)
    assert sheets["saudi_regions"].value_per_10k.iloc[0] == 5.0
    assert (site / "share/muashir_open_data.xlsx").exists()
    assert (site / "share/muashir_saudi_regions.csv").read_bytes()[:3] == b"\xef\xbb\xbf"
