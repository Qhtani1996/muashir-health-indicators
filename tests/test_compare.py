import importlib.util
from pathlib import Path

import pandas as pd
import pytest

from pipeline import compare

ROOT = Path(__file__).resolve().parent.parent
SPEC = {"x": {"name": "X", "short": "X", "unit": "%", "primary": "who_gho", "better": "lower"}}


def rows(source, year, values, sex="both"):
    return [{"indicator": "x", "source": source, "iso3": c, "country": c, "year": year, "sex": sex,
             "value": v, "lower": None, "upper": None, "unit": "%"} for c, v in values.items()]


def test_latest_is_a_year_saudi_and_most_members_report_from_the_primary_source():
    df = pd.DataFrame(rows("who_gho", 2020, {"SAU": 5, "ARE": 4, "OMN": 6})
                      + rows("who_gho", 2021, {"SAU": 5})                 # too few members
                      + rows("who_gho", 2022, {"ARE": 4, "OMN": 6})       # no Saudi figure
                      + rows("world_bank", 2020, {"SAU": 99}))            # not the primary source
    out = compare.group_table(df, SPEC, ["SAU", "ARE", "OMN"], "SAU")
    assert out[out.latest == 1].year.unique().tolist() == [2020]
    assert 99 not in out.value.tolist()
    assert not out.duplicated(["indicator", "iso3", "year", "sex"]).any()


@pytest.fixture
def helper(tmp_path):
    (tmp_path / "indicators.csv").write_bytes((ROOT / "data/indicators.csv").read_bytes())
    compare.build(tmp_path)
    spec = importlib.util.spec_from_file_location("muashir", ROOT / "get-data/python/muashir.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.BASE = str(tmp_path / "compare")
    return mod


def test_python_helper_tables(helper):
    gcc = helper.table("life_expectancy", "gcc")
    assert len(gcc) == 6 and gcc.year.nunique() == 1
    assert gcc.value.is_monotonic_decreasing                                      # best first
    assert helper.table("maternal_mortality", "gcc").value.is_monotonic_increasing
    saudi = helper.table("life_expectancy", "saudi")
    assert set(saudi.iso3) == {"SAU"} and saudi.year.is_monotonic_increasing and len(saudi) > 5
    assert len(helper.table("life_expectancy", "g20", year=2015, sex="female")) == 19
    assert helper._missing(gcc, "gcc") == ""
    assert "Qatar" in helper._missing(gcc[gcc.iso3 != "QAT"], "gcc")
    with pytest.raises(ValueError, match="unknown indicator"):
        helper.table("nope")
