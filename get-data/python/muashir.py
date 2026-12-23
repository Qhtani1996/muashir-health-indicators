"""Mu'ashir health indicators in Python: Saudi Arabia alone, or against the GCC or the G20.

    import muashir
    muashir.indicators()                       # what is available
    muashir.table("life_expectancy", "gcc")    # data table
    muashir.bar("life_expectancy", "g20")      # bar chart

Needs pandas, and matplotlib for charts. Data: https://muashir.org
"""
import pandas as pd

BASE = "https://raw.githubusercontent.com/Qhtani1996/muashir-health-indicators/main/data/compare"
GROUPS = {"saudi": "Saudi Arabia", "gcc": "GCC countries", "g20": "G20 countries"}
_cache = {}


def _load(group):
    group = group.lower()
    if group not in GROUPS:
        raise ValueError(f"group must be one of: {', '.join(GROUPS)}")
    if (BASE, group) not in _cache:
        _cache[BASE, group] = pd.read_csv(f"{BASE}/{group}.csv")
    return _cache[BASE, group]


def indicators():
    """Every indicator: the id to use in table() and bar(), its name and unit."""
    return _load("saudi")[["indicator", "name", "unit"]].drop_duplicates().reset_index(drop=True)


def _select(indicator, group, year, sex):
    d = _load(group)
    if indicator not in set(d.indicator):
        raise ValueError(f"unknown indicator '{indicator}'. Run muashir.indicators() for the list")
    d = d[(d.indicator == indicator) & (d.sex == sex)]
    if year is None:
        year = "all" if group.lower() == "saudi" else "latest"
    if year == "latest":
        d = d[d.latest == 1]
    elif year != "all":
        d = d[d.year == int(year)]
    if d.empty:
        raise ValueError(f"no {indicator} data for group '{group}', year {year}, sex '{sex}'")
    if d.year.nunique() > 1:
        return d.sort_values(["country", "year"])
    return d.sort_values("value", ascending=d.better.iloc[0] == "lower", kind="stable")


def _missing(d, group):
    """Members of the group with no figure in the year shown, as a sentence ("" if none)."""
    if d.year.nunique() > 1:
        return ""
    gone = sorted(set(_load(group).country) - set(d.country))
    return f"No {d.year.iloc[0]} figure for: {', '.join(gone)}" if gone else ""


def table(indicator, group="gcc", year=None, sex="both"):
    """Data table. year: None (Saudi alone: every year; groups: the latest comparable year),
    "latest", "all", or a year such as 2015. sex: "both", "female" or "male"."""
    cols = ["country", "iso3", "year", "sex", "value", "lower", "upper", "unit", "source"]
    d = _select(indicator, group, year, sex)
    if _missing(d, group):
        print(_missing(d, group))
    return d[cols].reset_index(drop=True)


def bar(indicator, group="gcc", year=None, sex="both", save=None):
    """Bar chart: one bar per year for Saudi Arabia alone, one bar per country for a group.
    save: optional file name such as "chart.png". Returns the matplotlib axes."""
    import matplotlib.pyplot as plt

    d = _select(indicator, group, year, sex)
    first, dec = d.iloc[0], int(d.decimals.iloc[0])
    single = d.iso3.nunique() == 1
    if not single and d.year.nunique() > 1:
        raise ValueError("a bar chart of a group needs one year: use year=\"latest\" or a year such as 2015")
    people = "" if sex == "both" else f", {sex}"
    if single:
        fig, ax = plt.subplots(figsize=(9, 4.8))
        bars = ax.bar(d.year.astype(str), d.value, color="#0b7a55")
        ax.set_ylabel(first.unit)
        ax.tick_params(axis="x", rotation=90 if len(d) > 12 else 0)
        title = f"{first['short']}{people}, {first.country}"
        if len(d) <= 12:
            ax.bar_label(bars, fmt=f"%.{dec}f", padding=3)
    else:
        fig, ax = plt.subplots(figsize=(9, 1.6 + 0.36 * len(d)))
        bars = ax.barh(d.country, d.value, color=["#0b7a55" if c == "SAU" else "#c9c9c9" for c in d.iso3])
        ax.invert_yaxis()
        ax.bar_label(bars, fmt=f"%.{dec}f", padding=3)
        ax.set_xlabel(first.unit)
        ax.margins(x=0.1)
        title = f"{first['short']}{people}, {GROUPS[group.lower()]}, {first.year}"
    ax.set_title(title, loc="left", fontweight="bold")
    ax.spines[["top", "right"]].set_visible(False)
    note = f"Source: {first.source}, via Mu'ashir (muashir.org)"
    gone = _missing(d, group)
    fig.text(0.01, 0.01, f"{gone}\n{note}" if gone else note, fontsize=8, color="#555555", wrap=True)
    fig.tight_layout(rect=(0, 0.08 if gone else 0.04, 1, 1))
    if save:
        fig.savefig(save, dpi=200)
    return ax
