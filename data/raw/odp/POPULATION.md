# Population denominators (GASTAT)

`population.csv`: 1,656 rows, UTF-8, long format. Columns: geography_level, region_en, region_ar, year, sex, nationality, population, source_publisher, dataset_id_or_url, notes. The region names are the same 13 English names used in `odp_indicators.csv`.

Built by `../population/build_population.py` from the files in `../population/raw/`. Re-run from the `muashir_odp` folder with `python -I -X utf8 population/build_population.py`. The download script is `../population/fetch_population.py`; it uses the platform's public gateway at a 3-second pace.

## Coverage

| Years | Geography | Breakdowns | Source |
|---|---|---|---|
| 2010–2021 | national + 13 regions | sex (both/male/female) × nationality (all/saudi/non_saudi) | GASTAT "Census2022 Population 2010 to 2022" (open.data.gov.sa dataset 5691afc5-9f55-4a58-8d05-33dba9ebf25c) |
| 2022 | national + 13 regions | sex × nationality | the same dataset; 2022 is the census count (reference date May 2022) |
| 2023, 2024 | national only | sex × nationality | GASTAT Population Estimates 2024 tables (https://www.stats.gov.sa/documents/d/guest/population-estimates-en): mid-year estimates |
| 2025 | – | – | not yet published by GASTAT |

The national 2010–2022 rows are the sums of the 13 regions. The 2023–2024 national rows are GASTAT's own totals.

## Sanity checks (all pass)

- The 13 regions add up exactly to the national figure for every year, sex and nationality (2010–2022).
- Male + female = total, and Saudi + non-Saudi = total, for every year.
- Census 2022: 32,175,224 people (the expected figure is about 32.2 million). Every region also matches a second GASTAT file, the city-level "Census2022 Population" (dataset d7366756), summed by region.
- Mid-2023 is 33,702,731 and mid-2024 is 35,300,280. These match GASTAT's published 33.7 M and 35.3 M, with 19.6 M Saudi and 15.7 M non-Saudi in 2024.
- No negative values.

## Caveats

- **Census-based series vs older estimates.** Before the 2022 census, GASTAT published population estimates based on the 2016 Demographic Research Bulletin. Those are in the raw file `934a5663…` (2009–2019, by region and sex) and were **not** used. They run 2–4 million higher than the census-consistent series: for 2019 they give 34,218,169, against 30,063,799 here. Do not mix the two series. Any per-capita rate a source computed with the old denominators (MOH yearbook "per 10,000" tables before about 2023 may have) will not match rates computed from this file.
- **Uneven years.** The census-consistent series is not smooth: 2017 is 30.98 M, 2018 30.20 M, 2019 30.06 M, 2020 31.55 M, 2021 30.78 M, then 2022 32.18 M. The Saudi population rises every year; all the falls are in the non-Saudi population (14.60 M in 2016, 12.56 M in 2019, 13.57 M in 2020, 12.40 M in 2021, 13.38 M in 2022). They are kept as published.
- **Different reference dates.** 2022 is the census day (May 2022). 2023 and 2024 are mid-year estimates. Earlier years are GASTAT's annual series. Small differences in timing are ignored.
- **No regional figures after 2022.** For regional per-10,000 rates in 2023–2024, use 2022 regional shares × the national total only as an explicit approximation, and label it as one.
- **Hijri vs Gregorian.** All years here are Gregorian.

## Raw files (`../population/raw/`)

| File | What it is | Used? |
|---|---|---|
| `5691afc5_census_population_csv_*.csv` / `.xlsx` | Census2022 Population 2010 to 2022, region × sex × nationality × year | yes: main source |
| `d7366756_census_population_*.csv` / `.xlsx` | Census2022 Population, city × governorate × region × sex × nationality | yes: 2022 cross-check |
| `gastat_population_estimates_2024_tables_en.xlsx` | GASTAT Population Estimates 2024: age × sex × nationality for 2023 and 2024 (national) | yes: 2023–2024 |
| `gastat_population_estimates_publication_2024_en.pdf`, `gastat_population_estimates_statistics_2024_en.pdf` | GASTAT one-page publications for 2024 | documentation |
| `934a5663_*.xlsx` | Older (pre-census) estimates 2009–2019 by region and sex | no: superseded |
| `6ae3596d_*`, `d077477f_*` | Population by region, governorate, city, sex and nationality (copies of the Census 2022 detail; Arabic and English labels) | no: duplicates of d7366756 |
| `11b0100a_*` | Census 2022 non-Saudi population by detailed nationality | no: no region field |
| `03c85809_*` | Population estimates 2010–2022 by age group | no: national only |
| `_sources.json` | Download log (dataset ids, resource names, sizes) | – |
