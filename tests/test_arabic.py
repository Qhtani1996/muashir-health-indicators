import yaml

from tools import build_ar, link_languages
from tools.generate_pages import OTHER_LANGUAGE


def test_arabic_text_matches_the_english_pages():
    assert build_ar.check() == []


def test_every_indicator_and_country_has_an_arabic_name():
    ar = build_ar.names()
    ind = yaml.safe_load((build_ar.ROOT / "config/indicators.yaml").read_text())["indicators"]
    cty = yaml.safe_load((build_ar.ROOT / "config/countries.yaml").read_text())
    codes = {c for g in cty["groups"].values() for c in g} | set(cty["aggregates"])
    assert set(ind) == set(ar["indicators"])
    assert all(set(v) == {"name", "short", "unit", "definition"} for v in ar["indicators"].values())
    assert codes == set(ar["countries"])


def test_replaced_text_is_not_translated_again():
    problems = []
    assert build_ar.translate("Mortality rate", [["Mortality rate", "x Mortality"], ["Mortality", "y"]], "t", problems) == "x Mortality"
    build_ar.translate("abc", [["gone", "z"]], "t", problems)
    assert len(problems) == 1


def test_language_links_point_to_the_same_page(tmp_path):
    for rel, lang in (("index.html", "en"), ("a/p.html", "en"), ("only-en.html", "en"), ("ar/index.html", "ar"), ("ar/a/p.html", "ar")):
        f = tmp_path / rel
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(f'<head></head><a href="{OTHER_LANGUAGE[lang]}">x</a>')
    link_languages.link(tmp_path)
    assert 'href="../ar/a/p.html"' in (tmp_path / "a/p.html").read_text()
    assert 'href="../../a/p.html"' in (tmp_path / "ar/a/p.html").read_text()
    assert 'hreflang="ar"' in (tmp_path / "a/p.html").read_text()
    only = (tmp_path / "only-en.html").read_text()
    assert 'href="ar/index.html"' in only and "hreflang" not in only
