# Mu'ashir (مؤشر): open health indicators

Free, open and citable health indicators for Saudi Arabia, the GCC and global benchmarks,
starting with life expectancy and mortality. Non-commercial: no ads, no sponsorship.

## How it works

1. `pipeline/` pulls each enabled indicator in `config/indicators.yaml` from the
   WHO Global Health Observatory and World Bank APIs for the countries in `config/countries.yaml`.
2. Every source is converted into one tidy table and validated (`pipeline/schema.py`):
   types, plausible ranges, bounds around the estimate, no duplicate rows.
3. Output goes to `data/` as `indicators.csv`, `indicators.parquet`, one CSV per indicator and `metadata.json`.
4. `site/` is a Quarto website with Observable Plot charts that reads those files.
5. `.github/workflows/update.yml` runs tests, rebuilds the data on the 1st of each month
   (and on every push), commits the data snapshot and deploys the site to GitHub Pages.

## Run locally

```bash
python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
pytest -q
python -m pipeline.build --out data
mkdir -p site/data && cp data/*.csv data/metadata.json site/data/
quarto preview site
```

## Add an indicator

Add an entry to `config/indicators.yaml` with its WHO GHO and/or World Bank codes, set
`enabled: true`, add a plausible range in `pipeline/schema.py`, and add a page under `site/indicators/`.

## Data licences

- WHO GHO: CC BY 4.0, per the WHO datasets terms. Not endorsed by WHO.
- World Bank WDI: CC BY 4.0 for most series; check each indicator's metadata.

Code is MIT licensed.
