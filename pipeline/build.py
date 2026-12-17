"""Fetch every enabled indicator from every source, validate, and write data files.

Usage: python -m pipeline.build [--out data]

A source call that fails (network error, retired code) is logged and skipped so one bad
series cannot stop the monthly update; the run fails only if more than a quarter of calls fail.
"""
import argparse
import datetime as dt
import json
import time
from pathlib import Path

import pandas as pd
import yaml

from pipeline.schema import COLUMNS, validate
from pipeline.sources import un_sdg, who_gho, world_bank

ROOT = Path(__file__).resolve().parent.parent


def load_config():
    countries = yaml.safe_load((ROOT / "config/countries.yaml").read_text())
    indicators = yaml.safe_load((ROOT / "config/indicators.yaml").read_text())["indicators"]
    iso3s = sorted({c for g in countries["groups"].values() for c in g})
    return countries, indicators, iso3s


def _calls(ind, spec, iso3s, countries, retrieved_at):
    """Yield (label, function) pairs; each function returns a tidy frame."""
    unit, src = spec["unit"], spec["sources"]
    aggregates = countries.get("aggregates", [])
    if "who_gho" in src:
        code = src["who_gho"]
        yield f"who_gho {code}", lambda: who_gho.to_tidy(who_gho.fetch(code, iso3s), ind, unit, code, iso3s, retrieved_at)
    for sex, code in src.get("world_bank", {}).items():
        yield f"world_bank {code}", lambda code=code, sex=sex: world_bank.to_tidy(
            world_bank.fetch(code, iso3s + aggregates), ind, unit, code, sex, retrieved_at)
    if "un_sdg" in src:
        s = src["un_sdg"]
        s = {"code": s} if isinstance(s, str) else s
        m49 = countries["m49"]
        back = {v: k for k, v in m49.items()}
        yield f"un_sdg {s['code']}", lambda: un_sdg.to_tidy(
            un_sdg.fetch(s["code"], [m49[c] for c in iso3s + ["WLD"] if c in m49]),
            ind, unit, s["code"], back, retrieved_at, dims=s.get("dims"), scale=s.get("scale", 1.0))


def collect(indicators, iso3s, countries, retrieved_at, previous=None, max_strikes=3):
    """Fetch every source call. A call that fails falls back to the previous snapshot's rows for
    that indicator and source code, so one provider's outage does not blank the site. After
    max_strikes consecutive failures a source is treated as down and its remaining calls are
    served from the snapshot without waiting on more timeouts."""
    frames, failures, calls, lost = [], [], 0, 0
    strikes = {}
    for ind, spec in indicators.items():
        if not spec.get("enabled"):
            continue
        for label, fn in _calls(ind, spec, iso3s, countries, retrieved_at):
            calls += 1
            source, code = label.split(" ", 1)
            t = time.monotonic()
            try:
                if strikes.get(source, 0) >= max_strikes:
                    raise RuntimeError(f"{source} looks down; skipped")
                df = fn()
                strikes[source] = 0
            except Exception as e:  # noqa: BLE001 - log and continue, see module docstring
                strikes[source] = strikes.get(source, 0) + 1
                failures.append(f"{ind}: {label}: {e}")
                kept = None
                if previous is not None and len(previous):
                    kept = previous[(previous.indicator == ind) & (previous.source == source)
                                    & (previous.source_code == code)]
                if kept is not None and len(kept):
                    frames.append(kept)
                    print(f"FAILED {label}: {e}; kept {len(kept)} rows from the last snapshot", flush=True)
                else:
                    lost += 1
                    print(f"FAILED {label}: {e}; no earlier data", flush=True)
                continue
            print(f"{label}: {len(df)} rows in {time.monotonic() - t:.1f}s", flush=True)
            if len(df):
                frames.append(df)
    if calls and lost > calls / 4:
        raise RuntimeError(f"{lost} of {calls} source calls failed with no earlier data:\n" + "\n".join(failures))
    return pd.concat(frames, ignore_index=True), failures


def fill_country_names(df):
    names = (df[df.source == "world_bank"].dropna(subset=["country"])
             .drop_duplicates("iso3").set_index("iso3")["country"])
    df["country"] = df["iso3"].map(names).fillna(df["country"]).fillna(df["iso3"])
    return df


def write(df, out: Path, indicators, failures=()):
    out.mkdir(parents=True, exist_ok=True)
    df = df.sort_values(["indicator", "iso3", "sex", "year", "source"])[COLUMNS]
    df.to_parquet(out / "indicators.parquet", index=False)
    df.to_csv(out / "indicators.csv", index=False)
    for ind, part in df.groupby("indicator"):
        part.to_csv(out / f"{ind}.csv", index=False)
    meta = {
        "built_at": df["retrieved_at"].max(),
        "rows": len(df),
        "failed_calls": list(failures),
        "indicators": {k: {"name": v["name"], "unit": v["unit"]}
                       for k, v in indicators.items() if v.get("enabled")},
    }
    (out / "metadata.json").write_text(json.dumps(meta, indent=2))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--out", default=str(ROOT / "data"))
    args = p.parse_args()
    countries, indicators, iso3s = load_config()
    now = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    prev_f = Path(args.out) / "indicators.csv"
    previous = pd.read_csv(prev_f) if prev_f.exists() else None
    df, failures = collect(indicators, iso3s, countries, now, previous)
    df = validate(fill_country_names(df))
    write(df, Path(args.out), indicators, failures)
    print(f"wrote {len(df)} rows to {args.out}; {len(failures)} failed calls")


if __name__ == "__main__":
    main()
