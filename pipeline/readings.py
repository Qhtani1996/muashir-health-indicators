"""Write a plain-language reading for every indicator, in English and Arabic.

Usage: python -m pipeline.readings [--data data] [--site site/data]
Run after site_data, gbd and odp. Writes site/data/readings.json, which the search box
(site/assets/ask.js) and the indicator pages use.

Every sentence comes from fixed rules applied to the data, never from a language model. A reading
has up to four parts: the level, the change over time, the rank or spread, and the largest
one-year change when it is unusual. Wording and per-indicator rules live in config/readings.yaml;
the rules themselves are explained on the Methods page.
"""
import argparse
import json
import re
from pathlib import Path
from statistics import median

import pandas as pd
import yaml

from pipeline.site_data import headline, load_config

ROOT = Path(__file__).resolve().parent.parent
MIN_EVENTS = 20          # below this many cases, no ranks and no percentages
COVID_YEARS = {2020, 2021}
THE = {"ARE", "GBR", "USA"}
JOBS = {"physicians": "physicians", "dentists": "dentists", "nurses": "nurses", "midwives": "midwives",
        "pharmacists": "pharmacists", "allied_health": "allied health staff"}
SECTOR_EN = {"total": "", "moh": "Ministry of Health ", "private": "private-sector ", "other_gov": "other government "}
COVID_THEMES = {"activity", "communicable_disease", "prevention", "primary_care"}
ORD_AR = ["", "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
          "الحادي عشر", "الثاني عشر", "الثالث عشر"]


# ---- small formatting helpers ----
def num(v, d=1):
    return "0" if v == 0 else f"{v:,.{d}f}"


def auto_decimals(v):
    """Whole numbers for counts; otherwise about three significant figures."""
    v = abs(v)
    return 0 if v >= 100 or v == int(v) else 1 if v >= 1 else 2


def ordinal(n):
    return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"


def after_colon(name, words):
    """The disease, vaccine or field in a series name such as "Reported cases: Measles"."""
    who = name.split(": ", 1)[-1]
    return words.get(who) or who[:1].lower() + who[1:]


def ar_name(name, sector=""):
    """A series name as it reads inside a sentence: "أ: ب" becomes "أ (ب)", and a sector replaces any
    bracketed remark. A "per 10,000" ending goes, because the unit follows the number."""
    name = re.sub(r" لكل [\d,]+ من السكان$", "", name).replace(" (القوى العاملة الصحية)", "")
    if sector:
        return f"{re.sub(r' [(][^)]*[)]$', '', name)} ({sector})"
    if ": " not in name:
        return name
    a, b = name.split(": ", 1)
    return f"{a} ({b.replace('(', '- ').replace(')', '')})" if "(" in b else f"{a} ({b})"


def region_ar(ar):
    return ar if ar.startswith("المنطقة") else f"منطقة {ar}"


def region_en(r):
    return f"the {r}" if r == "Eastern Province" else f"{r} region"


def join(parts):
    return {lang: " ".join(p[lang] for p in parts.values() if p) for lang in ("en", "ar")}


# ---- the rules ----
def change_part(series, *, kind, decimals, flat, better="neutral", suffix="", cases=None):
    """Change between the first and latest year, plus a turn in the last five years.

    kind "abs" gives plain differences (years, points); "rel" gives percentages. `cases` maps years to
    case counts for rare events: below MIN_EVENTS no percentage is given, and a change is only called
    a change when it is larger than chance alone would often produce (about two standard errors)."""
    (y0, a), (y1, b) = series[0], series[-1]
    if y1 - y0 < 3:
        return None
    a, b = round(a, decimals), round(b, decimals)

    def is_flat(ya, p, yb, q):
        if p == q:
            return True
        if cases and ya in cases and yb in cases:
            m, n = cases[ya], cases[yb]
            if abs(n - m) < 2 * (n + m) ** 0.5:
                return True
        return abs(q - p) < flat if kind == "abs" else p > 0 and abs(q / p - 1) < flat

    av = num(a, decimals) + suffix
    small = cases and min(cases.get(y0, 0), cases.get(y1, 0)) < MIN_EVENTS
    if small or a == 0:
        return {"en": f"The figure in {y0} was {av}.", "ar": f"وكان الرقم {av} عام {y0}."}
    same = is_flat(y0, a, y1, b)
    if same:
        out = {"en": f"That is little changed from {av} in {y0}.", "ar": f"ولم يتغير الرقم كثيرًا عن عام {y0} ({av})."}
    else:
        up = b > a
        verb = "ارتفع" if up else "انخفض"
        if kind == "abs" or b == 0 or (decimals == 0 and max(a, b) < 20):   # a percentage of a small whole number misleads
            en, ar = f"{'up' if up else 'down'} from {av} in {y0}", f"وقد {verb} الرقم من {av} عام {y0}"
        elif b / a >= 2:
            en = f"{num(b / a, 1)} times the {y0} figure of {av}"
            ar = f"وهو نحو {num(b / a, 1)} أضعاف رقم عام {y0} ({av})" if b / a >= 3 else f"وهو أكثر من ضعف رقم عام {y0} ({av})"
        else:
            p = num(abs(b / a - 1) * 100, 0)
            en = f"{'up' if up else 'down'} {p}% from {av} in {y0}"
            ar = f"وقد {verb} الرقم بنسبة {p}% عن عام {y0} ({av})"
        good = None if better == "neutral" else (up == (better == "higher"))
        en += "" if good is None else ", an improvement" if good else ", which is worse"
        ar += "" if good is None else "، وهذا تحسن" if good else "، وهذا تراجع"
        out = {"en": f"That is {en}.", "ar": f"{ar}."}
    # has it turned round in the last five years?
    recent = [(y, v) for y, v in series if y >= y1 - 5]
    if len(recent) >= 4 and recent[0][0] > y0:
        yr, r = recent[0][0], round(recent[0][1], decimals)
        if (same or (b - r) * (b - a) < 0) and not is_flat(yr, r, y1, b):
            up = b > r
            out["en"] += f" But since {yr} it has {'risen' if up else 'fallen'}, from {num(r, decimals)}{suffix}."
            out["ar"] += f" لكنه {'ارتفع' if up else 'انخفض'} منذ عام {yr} من {num(r, decimals)}{suffix}."
    return out


def unusual_part(series, *, decimals, min_abs=0, min_rel=0.0, suffix="", events=False, covid=True):
    """The one-year change that stands furthest outside the usual ones, if any does.

    Usual is the median one-year change; far outside is more than 3.5 robust standard deviations
    (1.4826 x the median absolute deviation) from it. Needs at least seven one-year changes."""
    steps = [(y1, a, b) for (y0, a), (y1, b) in zip(series, series[1:]) if y1 - y0 == 1]
    if len(steps) < 7:
        return None
    diffs = [b - a for _, a, b in steps]
    mid = median(diffs)
    spread = max(1.4826 * median(abs(d - mid) for d in diffs), 0.5 * 10 ** -decimals)
    y, a, b = max(steps, key=lambda s: abs(s[2] - s[1] - mid))
    jump = abs(b - a)
    if abs(b - a - mid) <= 3.5 * spread or jump <= min_abs or (a and jump / abs(a) < min_rel):
        return None
    if events and max(a, b) < MIN_EVENTS:
        return None
    during = covid and y in COVID_YEARS
    av, bv = num(a, decimals) + suffix, num(b, decimals) + suffix
    return {"en": f"The most unusual one-year change was in {y}{', during the COVID-19 pandemic' if during else ''}: from {av} to {bv}.",
            "ar": f"وأبرز تغير سنوي كان عام {y}{' خلال جائحة كوفيد-19' if during else ''}: من {av} إلى {bv}."}


def rank_of(value, values, better, decimals):
    """1 = best (or highest when better is "higher"). Equal figures, as displayed, share a rank."""
    v = round(value, decimals)
    vals = [round(x, decimals) for x in values]
    rank = 1 + sum(x < v if better == "lower" else x > v for x in vals)
    return rank, vals.count(v) > 1


def gcc_rank_part(h, place):
    if not h["rank"] or h["rank_of"] < 3:
        return None
    r, n, tied = h["rank"], h["rank_of"], h["tied"]
    of_en = f"the {n} GCC countries" + ("" if n == 6 else f" with {h['year']} data")
    of_ar = f"{n} دول" + (" في مجلس التعاون" if n == 6 else f" في مجلس التعاون لها بيانات لعام {h['year']}")
    joint, joint_ar = ("joint ", " مكرر") if tied else ("", "")
    if r == n and not tied:
        return {"en": f"{place} ranks last of {of_en}.", "ar": f"الترتيب الخليجي: الأخير بين {of_ar}."}
    best = "" if r == 1 else ", where 1st is best"
    return {"en": f"{place} ranks {joint}{ordinal(r)} of {of_en}{best}.",
            "ar": f"الترتيب الخليجي: {ORD_AR[r]}{joint_ar} بين {of_ar}{'' if r == 1 else '، والأول هو الأفضل'}."}


def regions_ar(n):
    return f"{n} مناطق" if n <= 10 else f"{n} منطقة"


# ---- international indicators ----
def international(site_dir, data_dir, ar, rules):
    countries, indicators = load_config()
    site = json.loads((site_dir / "site.json").read_text())
    df = pd.read_csv(data_dir / "indicators.csv")
    gcc = countries["groups"]["gcc"]
    out = {}
    for ind, meta in site["indicators"].items():
        spec, rule, names = indicators[ind], rules.get(ind, {}), ar["indicators"][ind]
        d = rule.get("decimals", meta["decimals"])
        suffix = "%" if meta["unit"].startswith("%") else ""
        better = rule.get("better", meta["better"])
        part = df[df.indicator == ind]
        kind = "abs" if "flat" in rule else "rel"
        flat = rule.get("flat", 0.03)
        readings = {}
        for iso, c in site["countries"].items():
            if c["group"] == "aggregate" and iso != "WLD":
                continue
            h = headline(df, ind, {**spec, "better": better}, iso, gcc)
            if not h:
                continue
            en = "the world" if iso == "WLD" else ("the " if iso in THE else "") + c["name"]
            level = say(rule, {"en": en, "ar": ar["countries"][iso]}, num(h["value"], d), h["year"],
                        meta["name"], names["name"], meta["unit"], names["unit"])
            if iso not in gcc or h["value"] >= rule.get("full", float("inf")):
                h["rank"] = None
            parts = {
                "level": level,
                "change": change_part(h["spark"], kind=kind, decimals=d, flat=flat, better=better, suffix=suffix),
                "rank": gcc_rank_part(h, en[:1].upper() + en[1:]),
                "unusual": unusual_part(h["spark"], decimals=d, suffix=suffix, min_abs=2 * flat if kind == "abs" else 0,
                                        min_rel=0 if kind == "abs" else 0.1),
            }
            r = {"value": round(h["value"], d), "year": h["year"], "source": h["source"], "series": h["spark"],
                 "text": join(parts)}
            if h["rank"]:
                r["rank"], r["rank_of"] = h["rank"], h["rank_of"]
            by_sex = {}
            for sex in ("female", "male"):
                s = part[(part.iso3 == iso) & (part.source == h["source"]) & (part.sex == sex) & (part.year == h["year"])]
                if len(s):
                    by_sex[sex] = round(float(s.value.iloc[0]), d)
            if by_sex:
                r["by_sex"] = by_sex
            readings[iso] = r
        out[ind] = {"kind": "country", "name": {"en": meta["name"], "ar": names["name"]},
                    "short": {"en": meta["short"], "ar": names["short"]},
                    "unit": {"en": meta["unit"], "ar": names["unit"]}, "decimals": d, "better": better,
                    "page": f"indicators/{ind.replace('_', '-')}.html", "note": rule.get("note"), "readings": readings}
    return out, site


def say(rule, place, value, year, name_en, name_ar, unit_en, unit_ar, **extra):
    """First sentence: the indicator's own wording, or "<name>, <place>: <value> <unit> in <year>"."""
    en = rule.get("en") or "{name}, {place}: {value}{unit} in {year}."
    text = rule.get("ar") or "{name} في {place}: {value}{unit} ({year})."
    glue = lambda u: "" if not u else u if u.startswith("%") else " " + u  # noqa: E731
    p = place["en"]
    e = en.format(place=p, Place=p[:1].upper() + p[1:], value=value, year=year, name=name_en, unit=glue(unit_en),
                  **{"sector": "", "who": "", "cases": "", "job": "", "hospitals": "", "who_heat": "", **extra})
    e = re.sub(r"\breported 0 cases\b", "reported no cases", e)
    return {"en": e[:1].upper() + e[1:],
            "ar": text.format(place=place["ar"], value=value, year=year, name=name_ar, unit=glue(unit_ar))}


# ---- Saudi Open Data Platform series ----
def rule_for(ind, rules):
    return next((r for r in rules if re.fullmatch(r["id"], ind)), {})


def saudi(site_dir, ar, rules, words):
    f = site_dir / "odp.csv"
    if not f.exists():
        return {}
    meta = json.loads((site_dir / "odp.json").read_text())["indicators"]
    df = pd.read_csv(f)
    df = df[(df.sex == "both") & (df.nationality == "all")]
    pop = pd.read_csv(site_dir / "population.csv").set_index(["region_en", "year"]) \
        if (site_dir / "population.csv").exists() else pd.DataFrame()
    table = {k: g.set_index("year").value.sort_index() for k, g in df.groupby(["indicator_id", "sector", "region_en"])}
    out = {}
    for ind, m in meta.items():
        rule = rule_for(ind, rules)
        count = m["unit"] in ("count", "persons")
        per = rule.get("per", 10000) if count else 0
        share_of = rule.get("share_of")
        base_ind = share_of or ind
        better, events = rule.get("better", "neutral"), rule.get("events", False)
        readings = {}
        for sector in m["sectors"]:
            keys = [k for k in table if k[0] == ind and k[1] == sector]
            full = {k[2]: table[k][lambda s: s.index <= rule.get("last_year", 9999)] for k in keys}
            full = {p: s for p, s in full.items() if len(s)}

            def rate(p, year, n):
                """(rate, population is an estimate) or None"""
                if share_of:
                    base = table.get((base_ind, sector, p))
                    return (n / base[year] * 100, False) if base is not None and base.get(year) else None
                if per and len(pop) and (p, year) in pop.index:
                    row = pop.loc[(p, year)]
                    return n / row.population * per, bool(row.approx)
                return None

            regions = {p: s for p, s in full.items() if p != "Saudi Arabia"}
            reg_year = max((s.index[-1] for s in regions.values()), default=None)
            reg_now = {p: float(s[reg_year]) for p, s in regions.items() if reg_year in s.index}
            reg_rate = {p: rate(p, reg_year, v) for p, v in reg_now.items()}
            by_rate = len(reg_rate) > 1 and all(reg_rate.values())
            compare = {p: r[0] for p, r in reg_rate.items()} if by_rate else {}
            enough = not events or sum(reg_now.values()) >= 5 * MIN_EVENTS
            rd = 1 if share_of else max((auto_decimals(x) for x in compare.values() if x), default=1)

            for p, s in full.items():
                series = [(int(y), float(v)) for y, v in s.items()]
                year, value = series[-1]
                national = p == "Saudi Arabia"
                r = rate(p, year, value)
                d = 0 if count or m["unit"] == "policies" else (1 if ind.endswith("_pct") or m["unit"] in ("percent", "billion SAR")
                                                               else max(auto_decimals(v) for _, v in series[-3:]))
                place = {"en": "Saudi Arabia" if national else region_en(p),
                         "ar": ar["regions"][p] if national else region_ar(ar["regions"][p])}
                who = after_colon(m["name"], words)
                suffix = "%" if m["unit"] == "percent" else ""
                name_a = ar_name(m["name_ar"], ar["sectors"][sector] if len(m["sectors"]) > 1 and sector != "total" else "")
                unit_a = "" if m["unit"] in ("count", "persons") else ar["units"].get(m["unit"], m["unit"])
                level = say(rule, place, num(value, d), year, m["name"], name_a,
                            "" if m["unit"] in ("count", "persons") else "%" if m["unit"] == "percent" else m["unit"], unit_a,
                            who=who, sector=SECTOR_EN[sector] if len(m["sectors"]) > 1 else "",
                            cases="case" if value == 1 else "cases", hospitals="hospital" if value == 1 else "hospitals",
                            job=next((v for k, v in JOBS.items() if ind.endswith(k)), ""),
                            who_heat="cases of " + ("heat stroke" if "stroke" in ind else "heat exhaustion"))
                parts = {"level": level}
                twin = table.get((ind.replace("_incidence", "_cases").replace("_prevalence", "_cases"), sector, p))
                cases = {int(y): float(v) for y, v in twin.items()} if events and twin is not None else None
                small = events and value < MIN_EVENTS
                if rule.get("trend", True):
                    parts["change"] = change_part(series, kind="abs" if "flat" in rule else "rel", decimals=d, suffix=suffix,
                                                  flat=rule.get("flat", 0.03), better=better, cases=cases)
                if r and not small:
                    d_r = 1 if share_of else auto_decimals(r[0])
                    rv = num(r[0], d_r)
                    if share_of:
                        rate_en, rate_ar = f"That is {rv}% {rule['share_en']}", f"أي {rv}% {rule['share_ar']}"
                    else:
                        rate_en = f"That works out at {'about ' if r[1] else ''}{rv} " + ("for each person" if per == 1 else f"for every {per:,} people")
                        rate_ar = f"أي {'نحو ' if r[1] else ''}{rv} " + ("لكل فرد" if per == 1 else f"لكل {per:,} نسمة")
                    if not national and by_rate and enough and year == reg_year:
                        rank, tied = rank_of(compare[p], compare.values(), "higher", rd)
                        n = len(compare)
                        j, ja = ("joint ", " مكرر") if tied else ("", "")
                        last = rank == n and not tied
                        top = "highest" if rank == 1 else "lowest" if last else f"{ordinal(rank)} highest"
                        top_ar = "الأعلى" if rank == 1 else "الأدنى" if last else f"{ORD_AR[rank]} من الأعلى"
                        rate_en += f", the {j}{top} of the {n} regions{'' if n == 13 else ' with data'}"
                        rate_ar += f"، وهو {top_ar}{ja} بين {regions_ar(n)}{'' if n == 13 else ' لها بيانات'}"
                    parts["rate"] = {"en": rate_en + ".", "ar": rate_ar + "."}
                if national and by_rate and enough and len(compare) >= 10:
                    lo, hi = min(compare, key=compare.get), max(compare, key=compare.get)
                    unit_e = "%" if share_of else ""
                    dd = (lambda v: 1) if share_of else auto_decimals
                    y_e = f" in {reg_year}" if reg_year != year else ""
                    per_e = f" {rule['share_en']}" if share_of else " per person" if per == 1 else f" per {per:,} people"
                    per_a = f" {rule['share_ar']}" if share_of else " لكل فرد" if per == 1 else f" لكل {per:,} نسمة"
                    parts["spread"] = {
                        "en": f"Across the {len(compare)} regions{'' if len(compare) == 13 else ' with data'} the {'share' if share_of else 'rate'} ranges from {num(compare[lo], dd(compare[lo]))}{unit_e} ({lo}) to {num(compare[hi], dd(compare[hi]))}{unit_e} ({hi}){per_e}{y_e}.",
                        "ar": f"و{'تراوحت النسبة' if share_of else 'تراوح المعدل'} بين المناطق{f' عام {reg_year}' if y_e else ''} من {num(compare[lo], dd(compare[lo]))}{unit_e} ({ar['regions'][lo]}) إلى {num(compare[hi], dd(compare[hi]))}{unit_e} ({ar['regions'][hi]}){per_a}."}
                if rule.get("trend", True) and (count or not events):   # rates of rare diseases follow their counts
                    parts["unusual"] = unusual_part(series, decimals=d, suffix=suffix, events=events, covid=m["theme"] in COVID_THEMES,
                                                    min_abs=2 * rule.get("flat", 0), min_rel=0.25)
                parts = {k: v for k, v in parts.items() if v}
                rated = "rate" in parts
                if value == 0:   # a rate and a rank add nothing to a zero
                    parts.pop("rate", None)
                rec = {"value": round(value, d), "year": year, "source": m["publishers"][0],
                       "series": [[y, round(v, 3)] for y, v in series], "text": join(parts)}
                if rated:
                    rec["rate"] = round(r[0], 3)
                    rec["approx"] = r[1]
                readings.setdefault("SAU" if national else p, {})[sector] = rec
        out[ind] = {"kind": "saudi", "theme": m["theme"], "name": {"en": m["name"], "ar": m["name_ar"]},
                    "short": {"en": m["name"].replace(" (health workforce)", ""), "ar": m["name_ar"].replace(" (القوى العاملة الصحية)", "")},
                    "unit": {"en": {"count": "", "persons": "people", "percent": "%"}.get(m["unit"], m["unit"]),
                             "ar": {"count": "", "percent": "%"}.get(m["unit"], ar["units"].get(m["unit"], m["unit"]))},
                    "decimals": d, "better": better, "page": "regions.html",
                    "rate_unit": rate_unit(rule, per, share_of), "note": rule.get("note"), "readings": readings}
    return out


def rate_unit(rule, per, share_of):
    if share_of:
        return {"en": f"% {rule['share_en']}", "ar": f"% {rule['share_ar']}"}
    if per:
        return {"en": "per person", "ar": "لكل فرد"} if per == 1 else {"en": f"per {per:,} people", "ar": f"لكل {per:,} نسمة"}
    return None


# ---- Global Burden of Disease ----
def burden(site_dir, rules):
    f = site_dir / "gbd.csv"
    if not f.exists():
        return {}
    df = pd.read_csv(f)
    df = df[(df.age == "age_standardized") & (df.sex == "both") & (df.metric == "rate")]
    words = {"deaths": ("Deaths from {c}", "الوفيات {c}", "deaths from {c}"),
             "dalys": ("Healthy years lost to {c} (DALYs)", "سنوات العمر الصحية المفقودة {c} (DALYs)", "healthy years of life lost to {c}")}
    out = {}
    for (measure, cause), g in df.groupby(["measure", "cause"], sort=False):
        if cause not in rules or measure not in words:
            continue
        c = rules[cause]
        t_en, t_ar, s_en = (w.format(c=c["en"]) if i != 1 else w.format(c=("من " if cause == "All causes" else "بسبب ") + c["ar"]) for i, w in enumerate(words[measure]))
        sau = g[g.iso3 == "SAU"].sort_values("year")
        if sau.empty:
            continue
        series = [(int(y), float(v)) for y, v in zip(sau.year, sau.value)]
        year, value = series[-1]
        parts = {"level": {"en": f"Saudi Arabia had {num(value, 0)} {s_en} per 100,000 people in {year}, adjusted for age.",
                           "ar": f"{t_ar} في السعودية: {num(value, 0)} لكل 100,000 نسمة بعد التعديل حسب العمر ({year})."}}
        world = g[(g.iso3 == "WLD") & (g.year == year)]
        if len(world):
            world, mine = world.iloc[0], sau.iloc[-1]
            w = float(world.value)
            overlap = mine.lower <= world.upper and world.lower <= mine.upper
            p, up = abs(value / w - 1) * 100, value > w
            parts["world"] = {"en": f"That is similar to the world rate ({num(w, 0)}): the uncertainty ranges overlap.",
                              "ar": f"وهو قريب من المعدل العالمي ({num(w, 0)})، إذ يتداخل مجالا عدم اليقين."} if overlap else \
                {"en": f"That is {num(p, 0)}% {'above' if up else 'below'} the world rate ({num(w, 0)}).",
                 "ar": f"أي {'أعلى' if up else 'أدنى'} من المعدل العالمي ({num(w, 0)}) بنسبة {num(p, 0)}%."}
        if len(series) >= 10:   # the cause groups start in 2020, a pandemic year, so they get no trend
            parts["change"] = change_part(series, kind="rel", decimals=0, flat=0.03, better="lower")
            parts["unusual"] = unusual_part(series, decimals=0, min_rel=0.1)
        parts = {k: v for k, v in parts.items() if v}
        out[f"gbd_{measure}_{c['slug']}"] = {
            "kind": "burden", "name": {"en": t_en, "ar": t_ar}, "short": {"en": t_en, "ar": t_ar},
            "unit": {"en": "per 100,000 people, age-standardised", "ar": "لكل 100,000 نسمة، معياري حسب العمر"},
            "decimals": 0, "better": "lower", "page": "causes.html",
            "note": {"en": "Modelled estimates from the Global Burden of Disease study, not counts of registered deaths.",
                     "ar": "تقديرات نموذجية من دراسة العبء العالمي للأمراض، وليست أعداد وفيات مسجلة."},
            "readings": {"SAU": {"value": round(value), "year": year, "source": "gbd", "series": [[y, round(v, 1)] for y, v in series],
                                 "text": join(parts)}}}
    return out


def build(data_dir: Path, site_dir: Path):
    rules = yaml.safe_load((ROOT / "config/readings.yaml").read_text())
    ar = yaml.safe_load((ROOT / "config/i18n/ar.yaml").read_text())
    search = yaml.safe_load((ROOT / "config/search_terms.yaml").read_text())
    intl, site = international(site_dir, data_dir, ar, rules["international"])
    inds = {**intl, **saudi(site_dir, ar, rules["saudi"], rules["who"]), **burden(site_dir, rules["gbd"])}
    for ind, r in search.get("boost", {}).items():
        if ind in inds:
            inds[ind]["boost"] = r
    for ind, tags in search.get("tags", {}).items():
        if ind in inds:
            inds[ind]["tags"] = tags
    sources = {s: {"en": n, "ar": ar["sources"].get(s, n)} for s, n in site["sources"].items()}
    sources |= {p: {"en": p, "ar": a} for p, a in ar["publishers"].items()}
    sources["gbd"] = {"en": "IHME, Global Burden of Disease 2023", "ar": "معهد IHME، دراسة العبء العالمي للأمراض 2023"}
    out = {
        "built_at": site["built_at"], "gcc": site["gcc"], "sources": sources,
        "sectors": {k: {"en": e, "ar": ar["sectors"][k]} for k, e in
                    {"total": "All sectors", "moh": "Ministry of Health", "other_gov": "Other government", "private": "Private sector"}.items()},
        "countries": {c: {"en": v["name"], "ar": ar["countries"][c]} for c, v in site["countries"].items()
                      if v["group"] != "aggregate" or c == "WLD"},
        "regions": {r: {"en": r, "ar": a} for r, a in ar["regions"].items() if r != "Saudi Arabia"},
        "terms": {k: search[k] for k in ("concepts", "missing", "places", "cities", "words", "stop")},
        "indicators": inds,
    }
    site_dir.mkdir(parents=True, exist_ok=True)
    (site_dir / "readings.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    # the indicator pages need only these texts, so they get a small file of their own
    small = {k: {"note": i["note"], "readings": {c: i["readings"][c]["text"] for c in site["gcc"] if c in i["readings"]}} for k, i in intl.items()}
    (site_dir / "readings_gcc.json").write_text(json.dumps(small, ensure_ascii=False, separators=(",", ":")))
    n = sum(len(i["readings"]) if i["kind"] != "saudi" else sum(map(len, i["readings"].values())) for i in inds.values())
    print(f"wrote {n} readings for {len(inds)} indicators")
    return out


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--data", default=str(ROOT / "data"))
    p.add_argument("--site", default=str(ROOT / "site/data"))
    a = p.parse_args()
    build(Path(a.data), Path(a.site))


if __name__ == "__main__":
    main()
