# Get the data in R, Python or Stata

Pick an indicator and compare **Saudi Arabia alone**, against the **GCC**, or against the **G20**, as a data table or a bar chart.
The code reads the latest Mu'ashir data straight from GitHub. No account or key is needed.

| Group | Use it for | Data file (opens in Excel too) |
|---|---|---|
| `saudi` | Saudi Arabia over the years | [saudi.csv](https://raw.githubusercontent.com/Qhtani1996/muashir-health-indicators/main/data/compare/saudi.csv) |
| `gcc` | Saudi Arabia, UAE, Bahrain, Kuwait, Oman, Qatar | [gcc.csv](https://raw.githubusercontent.com/Qhtani1996/muashir-health-indicators/main/data/compare/gcc.csv) |
| `g20` | The 19 G20 member countries (not the EU or African Union) | [g20.csv](https://raw.githubusercontent.com/Qhtani1996/muashir-health-indicators/main/data/compare/g20.csv) |

## R

No packages needed.

```r
source("https://raw.githubusercontent.com/Qhtani1996/muashir-health-indicators/main/get-data/r/muashir.R")

muashir_indicators()                                    # list of indicators
muashir_table("life_expectancy", "saudi")               # table, Saudi Arabia alone
muashir_table("life_expectancy", "gcc")                 # table, GCC
muashir_bar("life_expectancy", "g20")                   # bar chart, G20
muashir_table("life_expectancy", "gcc", year = 2015, sex = "female")
```

## Python

Needs `pandas` and `matplotlib`.

```python
from urllib.request import urlretrieve
urlretrieve("https://raw.githubusercontent.com/Qhtani1996/muashir-health-indicators/main/get-data/python/muashir.py", "muashir.py")
import muashir

muashir.indicators()                                    # list of indicators
muashir.table("life_expectancy", "saudi")               # table, Saudi Arabia alone
muashir.table("life_expectancy", "gcc")                 # table, GCC
muashir.bar("life_expectancy", "g20", save="g20.png")   # bar chart, G20
muashir.table("life_expectancy", "gcc", year=2015, sex="female")
```

## Stata

Stata 14 or later. Install once, then use it like any command.

```stata
net install muashir, from("https://raw.githubusercontent.com/Qhtani1996/muashir-health-indicators/main/get-data/stata") replace

muashir list
muashir life_expectancy, group(saudi) clear
muashir life_expectancy, group(gcc) clear
muashir life_expectancy, group(g20) bar clear
muashir life_expectancy, group(gcc) year(2015) sex(female) clear
```

Without installing anything:

```stata
import delimited using "https://raw.githubusercontent.com/Qhtani1996/muashir-health-indicators/main/data/compare/gcc.csv", clear varnames(1) encoding("utf-8")
keep if indicator == "life_expectancy" & sex == "both" & latest == 1
list country year value
```

## What the bar charts look like

![Maternal mortality in the G20](img/g20.png)

![Life expectancy in the GCC](img/gcc.png)

## Indicators

| Use this name | Indicator | Unit | Source |
|---|---|---|---|
| `adult_mortality` | Adult mortality (probability of dying between 15 and 60) | per 1,000 adults | WHO |
| `crude_death_rate` | Crude death rate | per 1,000 people | World Bank |
| `hale` | Healthy life expectancy (HALE) at birth | years | WHO |
| `health_spending` | Current health expenditure (% of GDP) | % of GDP | World Bank |
| `hospital_beds` | Hospital beds per 1,000 people | per 1,000 people | World Bank |
| `infant_mortality` | Infant mortality rate | per 1,000 live births | World Bank |
| `life_expectancy` | Life expectancy at birth | years | WHO |
| `life_expectancy_60` | Life expectancy at age 60 | years | WHO |
| `maternal_mortality` | Maternal mortality ratio | per 100,000 live births | World Bank |
| `measles_immunization` | Measles immunisation (% of children 12-23 months) | % of children | World Bank |
| `ncd_mortality` | Probability of dying from the 4 main NCDs between 30 and 70 (SDG 3.4.1) | % | WHO |
| `neonatal_mortality` | Neonatal mortality rate | per 1,000 live births | World Bank |
| `physicians_density` | Medical doctors per 10,000 population | per 10,000 population | UN SDG database |
| `road_traffic_deaths` | Road traffic death rate | per 100,000 population | WHO |
| `skilled_birth_attendance` | Births attended by skilled health personnel | % of births | UN SDG database |
| `suicide_rate` | Suicide mortality rate | per 100,000 population | UN SDG database |
| `uhc_index` | UHC service coverage index | index (0-100) | UN SDG database |
| `under5_mortality` | Under-5 mortality rate | per 1,000 live births | World Bank |

## How the comparison works

- Every country in a comparison comes from the **same source**, the one listed above.
- Every country is shown for the **same year**: the latest one that Saudi Arabia and more than half of the group report
  (`latest = 1` in the files). Members with no figure that year are named under the table and chart.
- Tables of one year are sorted best first. Hospital beds, health spending and the crude death rate have no better or worse
  direction, so they are sorted from highest to lowest.
- `lower` and `upper` are the uncertainty interval, where the source gives one.
- The data refreshes on the 1st of each month.

Please cite the original source and Mu'ashir (https://muashir.org). WHO and World Bank data are CC BY 4.0; UN SDG data is free
to reuse with attribution. None of them endorses Mu'ashir.
