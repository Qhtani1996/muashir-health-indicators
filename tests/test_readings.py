import json
import re
import shutil
import subprocess
from pathlib import Path

import pandas as pd
import pytest
import yaml

from pipeline import gbd, odp, readings, site_data

ROOT = Path(__file__).resolve().parent.parent


@pytest.fixture(scope="module")
def site(tmp_path_factory):
    """Site data and readings built from the committed data snapshot."""
    tmp = tmp_path_factory.mktemp("site")
    site_data.build(ROOT / "data", tmp)
    gbd.build(ROOT / "data/raw/gbd", tmp / "out", tmp, tmp / "api")
    odp.build(ROOT / "data/raw/odp", tmp / "out", tmp, tmp / "api")
    return tmp, readings.build(ROOT / "data", tmp)


def each(out):
    for ind, i in out["indicators"].items():
        for place, r in i["readings"].items():
            for sector, x in (r.items() if i["kind"] == "saudi" else [(None, r)]):
                yield ind, i, place, sector, x


def test_every_indicator_has_a_saudi_reading_in_both_languages(site):
    _, out = site
    meta = json.loads((site[0] / "site.json").read_text())["indicators"]
    saudi = json.loads((site[0] / "odp.json").read_text())["indicators"]
    assert set(meta) | set(saudi) <= set(out["indicators"])
    for ind, i in out["indicators"].items():
        assert "SAU" in i["readings"], ind
    for ind, _, place, _, x in each(out):
        assert not re.search(r"[{}]|\bnan\b|\bNone\b", x["text"]["en"] + x["text"]["ar"]), (ind, place, x["text"])
        assert re.search(r"[\u0600-\u06FF]", x["text"]["ar"])


def test_readings_quote_the_source_tables(site):
    """The value and year in each reading are the ones in the published CSV files."""
    tmp, out = site
    saudi = pd.read_csv(tmp / "odp.csv")
    saudi = saudi[(saudi.sex == "both") & (saudi.nationality == "all")].set_index(["indicator_id", "sector", "region_en", "year"]).value
    checked, tables = 0, {}
    for ind, i, place, sector, x in each(out):
        if i["kind"] == "saudi":
            v = saudi[(ind, sector, "Saudi Arabia" if place == "SAU" else place, x["year"])]
        elif i["kind"] == "country":
            if ind not in tables:
                tables[ind] = pd.read_csv(tmp / f"{ind}.csv")
            d = tables[ind]
            v = d[(d.iso3 == place) & (d.year == x["year"]) & (d.source == x["source"]) & (d.sex == "both")].value.item()
        else:
            continue
        half_a_digit = 0.5 * 10 ** -(1 if i["kind"] == "country" and ind == "skilled_birth_attendance" else i["decimals"])
        assert x["value"] == pytest.approx(v, abs=half_a_digit + 1e-6), (ind, place)
        if not (x["value"] == 0):
            shown = [f"{x['value']:,.{n}f}" for n in (0, 1, 2)]
            assert any(s in x["text"]["en"] for s in shown) and any(s in x["text"]["ar"] for s in shown), (ind, place, x)
        checked += 1
    assert checked > 1000


def test_change_wording():
    def change(series, **kw):
        return readings.change_part(series, **{"kind": "rel", "decimals": 1, "flat": 0.03, "better": "lower", **kw})["en"]
    assert change([(2000, 20.0), (2020, 10.0)]) == "That is down 50% from 20.0 in 2000, an improvement."
    assert change([(2000, 10.0), (2020, 15.0)]) == "That is up 50% from 10.0 in 2000, which is worse."
    assert change([(2000, 10.0), (2020, 10.1)]) == "That is little changed from 10.0 in 2000."
    assert change([(2000, 70.0), (2020, 75.0)], kind="abs", flat=0.5, better="higher") == "That is up from 70.0 in 2000, an improvement."
    assert readings.change_part([(2023, 1.0), (2024, 2.0)], kind="rel", decimals=1, flat=0.03) is None


def test_small_counts_get_no_percentage_and_chance_is_not_a_trend():
    few = readings.change_part([(2017, 5), (2024, 12)], kind="rel", decimals=0, flat=0.03, cases={2017: 5, 2024: 12})
    assert few["en"] == "The figure in 2017 was 5."
    noise = readings.change_part([(2017, 50), (2024, 60)], kind="rel", decimals=0, flat=0.03, cases={2017: 50, 2024: 60})
    assert "little changed" in noise["en"]


def test_unusual_change_needs_a_long_series_and_a_real_outlier():
    steady = [(2000 + i, 50 + 0.3 * i) for i in range(12)]
    assert readings.unusual_part(steady, decimals=1) is None
    shock = [(y, v - 5 if y >= 2008 else v) for y, v in steady]
    assert "2008" in readings.unusual_part(shock, decimals=1)["en"]
    assert readings.unusual_part(shock[5:10], decimals=1) is None


def test_equal_figures_share_a_rank():
    assert readings.rank_of(0.9, [0.94, 0.9, 1.7], "lower", 1) == (1, True)
    assert readings.rank_of(5.0, [9.0, 5.0, 1.0], "higher", 1) == (2, False)


def test_synonyms_point_at_things_that_exist(site):
    _, out = site
    terms = yaml.safe_load((ROOT / "config/search_terms.yaml").read_text())
    ids = set(out["indicators"])
    assert set(terms["boost"]) <= ids and set(terms["tags"]) <= ids
    assert {n for m in terms["missing"].values() for n in m["near"]} <= ids
    assert set(terms["places"]) | set(terms["cities"]) <= set(out["countries"]) | set(out["regions"])
    assert {c for t in terms["tags"].values() for c in t} <= set(terms["concepts"])


@pytest.mark.skipif(not shutil.which("node"), reason="node is not installed")
def test_search(site, tmp_path):
    module = tmp_path / "ask.mjs"
    module.write_text((ROOT / "site/assets/ask.js").read_text())
    run = subprocess.run(["node", str(ROOT / "tests/ask.test.mjs"), str(module), str(site[0] / "readings.json")], capture_output=True, text=True)
    assert run.returncode == 0, run.stderr
