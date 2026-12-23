# Mu'ashir (مؤشر): open health indicators

Free, open and citable health indicators for Saudi Arabia, the GCC and global benchmarks,
starting with life expectancy and mortality. Non-commercial: no ads, no sponsorship.

## How it works

1. `pipeline/` pulls each enabled indicator in `config/indicators.yaml` from the
   WHO Global Health Observatory and World Bank APIs for the countries in `config/countries.yaml`.
2. Every source is converted into one tidy table and validated (`pipeline/schema.py`):
   types, plausible ranges, bounds around the estimate, no duplicate rows.
3. Output goes to `data/` as `indicators.csv`, `indicators.parquet`, one CSV per indicator and `metadata.json`.
4. `pipeline/site_data.py` writes the website's data (`site/data/`): one CSV per indicator and
   `site.json` with indicator metadata and GCC headline figures (latest value, change, rank).
5. `pipeline/readings.py` writes `site/data/readings.json`: a plain-language reading of every indicator in English and
   Arabic, from fixed rules (`config/readings.yaml`). The home page search, `site/assets/ask.js`, matches questions to these
   readings in the browser using the synonyms in `config/search_terms.yaml`. Arabic names come from `config/i18n/ar.yaml`.
6. `tools/generate_pages.py` generates a page per indicator and per GCC country from the config.
7. `site/` is a Quarto website; shared chart code lives in `site/assets/mu.js` (Observable Plot).
8. `.github/workflows/update.yml` runs tests, rebuilds the data on the 1st of each month
   (and on every push), commits the data snapshot and deploys the site to GitHub Pages.

## Use the data in R, Python or Stata

[`get-data/`](get-data/) has ready code that returns any indicator for Saudi Arabia alone, the GCC or the G20, as a table or a
bar chart. It reads `data/compare/`, which `pipeline/compare.py` rebuilds with each data update.

## Run locally

```bash
python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
pytest -q
python -m pipeline.build --out data
python -m pipeline.compare
python -m pipeline.site_data
python -m pipeline.gbd
python -m pipeline.odp
python -m pipeline.readings
python tools/generate_pages.py
quarto preview site
```

## Arabic site (muashir.org/ar)

`tools/build_ar.py` generates the Arabic pages in `site-ar/` from the English ones, so charts and
page code exist once. After changing English text, update the Arabic beside it:

- `config/i18n/ar.yaml`: names of indicators, countries, regions, sources and units (also used by the search)
- `config/i18n/pages/*.txt`: phrases on each page, as `EN:` / `AR:` pairs
- `config/i18n/pages/*.qmd`: About, Get the data and Methods, translated whole
- `site/assets/ar.scss`: the Arabic font (one variable) and right-to-left styles

`python tools/build_ar.py --check` lists anything out of step; the tests run it too. To preview both:

```bash
python tools/build_ar.py
quarto render site && quarto render site-ar && python tools/link_languages.py
python -m http.server -d site/_site
```

## Add an indicator

Add an entry to `config/indicators.yaml` with its WHO GHO and/or World Bank codes, set
`enabled: true`, a definition and direction, and a plausible range in `pipeline/schema.py`.
Pages are generated automatically. Add its Arabic name to `config/i18n/ar.yaml`.

## Data licences

- WHO GHO: CC BY 4.0, per the WHO datasets terms. Not endorsed by WHO.
- World Bank WDI: CC BY 4.0 for most series; check each indicator's metadata.

Code is MIT licensed.
