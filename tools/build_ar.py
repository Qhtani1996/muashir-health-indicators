"""Build the Arabic site (muashir.org/ar) from the English one.

Usage: python tools/build_ar.py [--check]

The Arabic pages are not written by hand. Each English page in site/ is copied to site-ar/ with every
English phrase swapped for its Arabic one, so charts and page code exist only once:
  config/i18n/ar.yaml          names of indicators, countries, regions, sources and units
  config/i18n/pages/*.txt      phrases on each page, as pairs of EN: / AR: lines
  config/i18n/pages/*.qmd      pages that are mostly prose, translated whole
The data files are copied with Arabic names in place of the English ones.

--check translates everything in memory and fails if a phrase in the catalogue is no longer on its
page. That means the English text changed and the Arabic has to follow. tests/test_arabic.py runs it.
"""
import argparse
import csv
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from tools import generate_pages as gen  # noqa: E402

SITE, OUT = ROOT / "site", ROOT / "site-ar"
I18N = ROOT / "config/i18n"
PHRASED = ["index", "dashboard", "insights", "g20"]     # site/<page>.qmd with a phrase catalogue
WHOLE = ["about", "contact", "methods"]                 # translated as whole pages
BASE = "https://muashir.org"
LANGUAGE = {
    "toc-title-document": "المحتويات", "search-no-results-text": "لا توجد نتائج",
    "search-matching-documents-text": "صفحة مطابقة", "search-copy-link-title": "انسخ رابط البحث",
    "search-hide-matches-text": "إخفاء النتائج الإضافية", "search-more-match-text": "نتيجة أخرى في هذه الصفحة",
    "search-more-matches-text": "نتائج أخرى في هذه الصفحة", "search-clear-button-title": "مسح",
    "search-text-placeholder": "", "search-detached-cancel-button-title": "إلغاء",
    "search-submit-button-title": "بحث", "search-label": "بحث", "toggle-navigation": "فتح القائمة",
    "toggle-section": "فتح القسم", "copy-button-tooltip": "نسخ", "copy-button-tooltip-success": "تم النسخ",
    "callout-note-title": "ملاحظة",
}




def names():
    return yaml.safe_load((I18N / "ar.yaml").read_text(encoding="utf-8"))


def catalogue(name):
    """Read EN:/AR: pairs. A phrase may continue on the following lines, up to the next blank line."""
    pairs, field = [], None
    for line in (I18N / "pages" / f"{name}.txt").read_text(encoding="utf-8").splitlines():
        if line.startswith("EN: "):
            pairs.append([line[4:], ""])
            field = 0
        elif line.startswith("AR: "):
            pairs[-1][1] = line[4:]
            field = 1
        elif not line.strip() or line.startswith("#") and field is None:
            field = None
        elif field is not None:
            pairs[-1][field] += "\n" + line
    return pairs


def translate(text, pairs, where, problems):
    """Swap every phrase in one pass, longest first, so Arabic text is never translated twice."""
    for en, _ in pairs:
        if en not in text:
            problems.append(f"{where}: not on the English page any more: {en[:110]}")
    table = dict(pairs)
    pattern = re.compile("|".join(re.escape(en) for en in sorted(table, key=len, reverse=True)))
    return pattern.sub(lambda m: table[m[0]], text)


def rtl_charts(text):
    """Send every chart through rtlPlot (site/assets/rtl.js)."""
    text = re.sub(r'import \{([^}]*)\} from "((?:\.\./|\./)assets/mu\.js)"', r'import {\1, rtlPlot} from "\2"', text)
    return text.replace("Plot.plot({", "rtlPlot(Plot, {")


def fingerprint(text):
    return hashlib.sha256(text.encode()).hexdigest()[:12]


def pages(ar, problems):
    """Return {path: text} for every Arabic page."""
    config = yaml.safe_load((ROOT / "config/indicators.yaml").read_text(encoding="utf-8"))["indicators"]
    out = {}

    def add(path, text, pairs, where):
        out[path] = rtl_charts(translate(text, pairs, where, problems))

    for page in PHRASED:
        add(f"{page}.qmd", (SITE / f"{page}.qmd").read_text(encoding="utf-8"), catalogue(page), page)
    add("causes.qmd", gen.CAUSES, catalogue("causes"), "causes")
    add("regions.qmd", gen.REGIONS_PAGE, catalogue("regions"), "regions")
    add("indicators/index.qmd", gen.INDEX_INDICATORS.format(), catalogue("indicators_index"), "indicators_index")

    for page in WHOLE:
        text = (I18N / "pages" / f"{page}.qmd").read_text(encoding="utf-8")
        now = fingerprint((SITE / f"{page}.qmd").read_text(encoding="utf-8"))
        known = yaml.safe_load((I18N / "pages/versions.yaml").read_text())[page]
        if now != known:
            problems.append(f"{page}: the English page changed. Update config/i18n/pages/{page}.qmd, "
                            f"then set {page}: {now} in versions.yaml")
        out[f"{page}.qmd"] = text

    def fill(pairs, **values):
        def sub(s):
            for k, v in values.items():
                s = s.replace("{" + k + "}", v)
            return s
        return [[sub(en), sub(a)] for en, a in pairs]

    indicator, embed, country = catalogue("indicators"), catalogue("embed"), catalogue("countries")
    for ind, spec in config.items():
        if not spec.get("enabled"):
            continue
        a, slug = ar["indicators"][ind], gen.slug(ind)
        definition = spec["definition"].replace('"', "'")
        values = dict(name=spec["name"], definition=definition, name_ar=a["name"], definition_ar=a["definition"])
        add(f"indicators/{slug}.qmd", gen.INDICATOR.format(ind=ind, name=spec["name"], definition=definition,
            base=BASE, slug=slug, cite_source=""), fill(indicator, **values), "indicators")
        add(f"embed/{slug}.qmd", gen.EMBED.format(ind=ind, name=spec["name"], slug=slug), fill(embed, **values), "embed")
    for iso3, name in gen.GCC_NAMES.items():
        add(f"countries/{iso3.lower()}.qmd", gen.COUNTRY.format(iso3=iso3, name=name),
            fill(country, name=name, name_ar=ar["countries"][iso3]), "countries")

    mu = translate((SITE / "assets/mu.js").read_text(encoding="utf-8"), catalogue("mu_js"), "mu_js", problems)
    out["assets/mu.js"] = (mu.replace("Plot.plot({", "rtlPlot(Plot, {") + "\n"
                           + (SITE / "assets/rtl.js").read_text(encoding="utf-8"))
    return out


def quarto_config(ar, have, problems):
    cfg = yaml.safe_load((SITE / "_quarto.yml").read_text(encoding="utf-8"))
    text = dict(catalogue("site"))
    config = yaml.safe_load((ROOT / "config/indicators.yaml").read_text(encoding="utf-8"))["indicators"]
    text.update({v["short"]: ar["indicators"][k]["short"] for k, v in config.items() if v["short"] not in text})
    text.update(ar["categories"])
    text.update({n: ar["countries"][c] for c, n in gen.GCC_NAMES.items()})

    def tr(s):
        if s != "---" and s not in text:
            problems.append(f"site: no Arabic for the menu or footer text: {s}")
        return text.get(s, s)

    web = cfg["website"]
    for k in ("title", "description"):
        web[k] = tr(web[k])
    web["site-url"] = web["site-url"].rstrip("/") + "/ar"
    nav = web["navbar"]
    nav["collapse-below"] = "lg"  # the Arabic menu is shorter and fits from 992px
    nav["logo-alt"] = tr(nav["logo-alt"])
    nav["left"] = [i for i in nav["left"] if "href" not in i or i["href"] in have]
    for item in nav["left"]:
        item["text"] = tr(item["text"])
        for sub in item.get("menu", []):
            sub["text"] = tr(sub["text"])
    nav["right"] = [{"text": "English", "href": gen.OTHER_LANGUAGE["ar"]}]
    for side in ("left", "right"):
        web["page-footer"][side] = tr(web["page-footer"][side])
    cfg["project"]["resources"] = [r for r in cfg["project"]["resources"] if r not in ("data/share/*", "CNAME")]
    cfg.update({"lang": "ar", "dir": "rtl", "language": LANGUAGE})
    cfg["format"]["html"]["theme"].append("assets/ar.scss")
    return cfg


def translate_notes(note):
    """Curation notes in odp.csv use a small set of sentences around dataset ids and dates."""
    rules = [
        (r"Editions disagree \(other value\(s\) in ([^)]*)\); newest edition kept", r"تختلف الإصدارات (قيمة أخرى في \1)، واعتُمد الأحدث"),
        (r"Sum of MOH health regions/branches in this administrative region", "مجموع مديريات وفروع وزارة الصحة في هذه المنطقة الإدارية"),
        (r"2025 file covers 11 regions only \(no Riyadh, Makkah\); national figure is the file's own total", "يغطي ملف 2025 إحدى عشرة منطقة فقط (دون الرياض ومكة المكرمة)، ورقم المملكة هو إجمالي الملف نفسه"),
        (r"Hajj season of the Hijri year shown in the source; year = Gregorian equivalent given by the source", "موسم الحج للسنة الهجرية الواردة في المصدر، والسنة هي المقابل الميلادي كما ورد فيه"),
        (r"Stock at end of month 12 (\d+)", r"العدد في نهاية ديسمبر \1"),
        (r"Stock at end of Q(\d) (\d+)", r"العدد في نهاية الربع \1 من \2"),
        (r"Stock at Dec (\d+)", r"العدد في ديسمبر \1"),
        (r"Stock at Q(\d) (\d+)", r"العدد في الربع \1 من \2"),
        (r" by region of the insured", " حسب منطقة المؤمَّن له"),
        (r"\(latest point available for this year; not year-end\)", "(أحدث قيمة متاحة لهذه السنة، وليست نهاية السنة)"),
        (r"summed from the CHI breakdown file", "مجموعة من ملف مجلس الضمان الصحي التفصيلي"),
        (r"\(not year-end\)", "(ليست نهاية السنة)"),
        (r"Snapshot published Jan 2026 without a stated reference date; shown as 2025", "لقطة نُشرت في يناير 2026 دون تاريخ مرجعي، وتُعرض ضمن 2025"),
        (r"Sum over professional ranks in the SCFHS growth-rate file; the latest year may be part-year", "مجموع الدرجات المهنية في ملف النمو لدى هيئة التخصصات الصحية، وقد لا تكون السنة الأخيرة كاملة"),
        (r"File titled 2025G holds 2024 data; it omits Tabuk, Najran and Qunfudah, so Tabuk, Najran and Makkah have no MOH regional workforce rows", "الملف المعنون 2025 يتضمن بيانات 2024 ولا يشمل تبوك ونجران والقنفذة، ولذلك لا توجد صفوف للقوى العاملة لدى الوزارة في تبوك ونجران ومكة المكرمة"),
        (r"; ", "؛ "),
    ]
    for pattern, ar in rules:
        note = re.sub(pattern, ar, note)
    return note


def data_files(ar, src, dst):
    """Copy site/data with Arabic names. Codes such as iso3, sector and sex stay as they are."""
    dst.mkdir(parents=True, exist_ok=True)
    (dst / "share").mkdir(exist_ok=True)
    shutil.copy(src / "share/manifest.json", dst / "share/manifest.json")
    keep_codes = {"count", "persons"}      # the regions page compares these two
    unit = lambda u: u if u in keep_codes else ar["units"].get(u, u)  # noqa: E731
    region = lambda r: ar["regions"].get(r, r)                         # noqa: E731

    site = json.loads((src / "site.json").read_text(encoding="utf-8"))
    for k, m in site["indicators"].items():
        a = ar["indicators"].get(k, {})
        m.update({f: a[f] for f in ("name", "short", "unit", "definition") if f in a})
        m["category"] = ar["categories"].get(m["category"], m["category"])
    for iso3, c in site["countries"].items():
        c["name"] = ar["countries"].get(iso3, c["name"])
    site["sources"] = {k: ar["sources"].get(k, v) for k, v in site["sources"].items()}
    site["licences"] = {k: ar["licences"].get(k, v) for k, v in site["licences"].items()}
    (dst / "site.json").write_text(json.dumps(site, ensure_ascii=False), encoding="utf-8")

    changes = {"country": lambda r: ar["countries"].get(r["iso3"], r["country"]),
               "region_en": lambda r: region(r["region_en"]),
               "indicator_en": lambda r: r["indicator_ar"] or r["indicator_en"],
               "publisher": lambda r: ar["publishers"].get(r["publisher"], r["publisher"]),
               "unit": lambda r: unit(r["unit"]), "notes": lambda r: translate_notes(r["notes"])}
    for f in sorted(src.glob("*.csv")):
        if f.name == "indicators.csv":     # full download, not read by any page
            continue
        with f.open(encoding="utf-8", newline="") as fin, (dst / f.name).open("w", encoding="utf-8", newline="") as fout:
            reader = csv.DictReader(fin)
            writer = csv.DictWriter(fout, reader.fieldnames)
            writer.writeheader()
            todo = [c for c in reader.fieldnames if c in changes]
            for row in reader:
                row.update({c: changes[c](row) for c in todo})
                writer.writerow(row)

    if (src / "odp.json").exists():
        odp = json.loads((src / "odp.json").read_text(encoding="utf-8"))
        odp["region_codes"] = {region(r): r for r in odp["regions"]}
        odp["regions"] = [region(r) for r in odp["regions"]]
        for m in odp["indicators"].values():
            m["name"], m["unit"] = m["name_ar"] or m["name"], unit(m["unit"])
            m["publishers"] = [ar["publishers"].get(p, p) for p in m["publishers"]]
            m["sources"] = [[i, t, u.replace("/en/datasets/", "/ar/datasets/")] for i, t, u in m["sources"]]
        (dst / "odp.json").write_text(json.dumps(odp, ensure_ascii=False), encoding="utf-8")
    for f in src.glob("*.json"):
        if not (dst / f.name).exists():
            shutil.copy(f, dst / f.name)


def check():
    problems, ar = [], names()
    out = pages(ar, problems)
    quarto_config(ar, set(out), problems)
    return problems


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--check", action="store_true")
    if p.parse_args().check:
        problems = check()
        print("\n".join(problems) or "Arabic catalogue matches the English pages")
        sys.exit(1 if problems else 0)

    problems, ar = [], names()
    out = pages(ar, problems)
    have = json.loads((SITE / "data/site.json").read_text())["indicators"]
    ready = {gen.slug(k) for k in have}
    out = {k: v for k, v in out.items() if not re.match(r"(indicators|embed)/(?!index)", k) or Path(k).stem in ready}
    for page, needs in (("regions.qmd", "odp.json"), ("causes.qmd", "gbd.json")):
        if not (SITE / "data" / needs).exists():
            out.pop(page)
    cfg = quarto_config(ar, set(out), problems)

    for old in OUT.glob("*"):              # keep Quarto's own cache folder, which starts with a dot
        shutil.rmtree(old) if old.is_dir() else old.unlink()
    shutil.copytree(SITE / "assets", OUT / "assets", dirs_exist_ok=True)
    theme = OUT / "assets/theme.scss"      # the Arabic site has its own font, so skip downloading the English ones
    theme.write_text(re.sub(r"@import url\([^\n]*\n", "", theme.read_text(encoding="utf-8")), encoding="utf-8")
    shutil.copy(SITE / "favicon.svg", OUT / "favicon.svg")
    for path, text in out.items():
        (OUT / path).parent.mkdir(parents=True, exist_ok=True)
        (OUT / path).write_text(text, encoding="utf-8")
    (OUT / "_quarto.yml").write_text(yaml.safe_dump(cfg, sort_keys=False, allow_unicode=True), encoding="utf-8")
    data_files(ar, SITE / "data", OUT / "data")
    for line in problems:
        print("warning:", line)
    print(f"generated {sum(k.endswith('.qmd') for k in out)} Arabic pages in {OUT.name}/")


if __name__ == "__main__":
    main()
