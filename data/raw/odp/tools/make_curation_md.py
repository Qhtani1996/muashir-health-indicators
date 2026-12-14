"""Write curated/CURATION.md from curated/_build_log.json plus the notes below.
Run after build_indicators.py:  python -I -X utf8 curated/make_curation_md.py"""
import json, os, re, collections

HERE = os.path.dirname(os.path.abspath(__file__))
L = json.load(open(os.path.join(HERE, "_build_log.json"), encoding="utf-8"))

DEF = [
    (r"^hospitals$", "Number of hospitals at year end. National rows by sector (MOH, other government, private, total); regional rows for MOH and private hospitals only."),
    (r"^hospital_beds$", "Number of hospital beds at year end. National rows by sector; regional rows for MOH and private beds only (other-government beds are not published by region)."),
    (r"^hospital_beds_per_10k$", "Hospital beds per 10,000 population, as computed and published by MOH (national only, by sector)."),
    (r"^private_medical_complexes$", "Private medical complexes (polyclinics), by MOH health region aggregated to administrative region."),
    (r"^phc_centres$", "MOH primary health care centres in operation."),
    (r"^phc_centres_per_10k$", "MOH primary health care centres per 10,000 population (MOH figure)."),
    (r"_per_10k$", "Health workers per 10,000 population, all sectors, as published by MOH in 'Health Resources Indicators per 10,000 population'."),
    (r"^workforce_.*_saudi_pct$", "Share of the category who are Saudi nationals (%), by sector, from 'Health Manpower in KSA Health Sectors'."),
    (r"^workforce_", "Head count of the health worker category. National rows by sector (and Saudi/non-Saudi for MOH, other government and private); regional rows for MOH and private sector in 2024, by sex and nationality."),
    (r"^phc_workforce_", "Staff of this category working in MOH primary health care centres, by nationality."),
    (r"^moh_hospital_workforce_", "Staff of this category working in MOH hospitals, by nationality."),
    (r"^inpatient_admissions$", "Inpatient admissions (cases admitted) in hospitals, by sector."),
    (r"^inpatient_admissions_per_100$", "Average admissions per 100 population (MOH figure)."),
    (r"^outpatient_encounters$", "Encounters (visits) to health facilities of each sector: PHC, outpatient and emergency visits combined as published."),
    (r"^outpatient_encounters_per_person$", "Average encounters per person per year (MOH figure)."),
    (r"^phc_visits$", "Visits (encounters) to MOH primary health care centres."),
    (r"^moh_hospital_outpatient_visits$", "Outpatient department (OPD) visits to MOH hospitals."),
    (r"^srca_cases_transported$", "Cases given first aid and transported by Saudi Red Crescent ambulances (MOH Statistical Yearbook table)."),
    (r"^srca_emergency_calls$", "Ambulance emergency reports received by the Saudi Red Crescent Authority, by region."),
    (r"^srca_road_traffic_reports$", "Ambulance reports for road traffic accidents, by region (Saudi Red Crescent Authority)."),
    (r"^notifiable_.*_cases$", "Reported cases of the notifiable disease (MOH surveillance)."),
    (r"^notifiable_.*_incidence$", "Incidence of the notifiable disease as published by MOH (per 100,000 population; neonatal tetanus per 1,000 live births)."),
    (r"^immunization_coverage_", "Basic immunization coverage (%) for the vaccine, national."),
    (r"^tb_incidence_", "Tuberculosis incidence per 100,000 population (MOH table of immunization-targeted diseases)."),
    (r"^leprosy_cases$", "Reported leprosy cases by MOH health region, aggregated to administrative region."),
    (r"^visceral_leishmaniasis_cases$", "Reported visceral leishmaniasis cases. Sources list only regions with cases; unlisted regions are absent rather than zero."),
    (r"^schistosomiasis_cases$", "Reported schistosomiasis (bilharzia) cases, national."),
    (r"^schistosomiasis_prevalence$", "Overall schistosomiasis prevalence per 100,000 population."),
    (r"^blood_units_transfused_moh$", "Blood units transfused in MOH blood banks."),
    (r"^blood_bank_investigations_moh$", "Laboratory investigations performed by MOH blood banks."),
    (r"^hajj_", "Count during the Hajj season (all Hajj sites), national total; the year is the Gregorian equivalent the source gives for the Hijri Hajj year."),
    (r"^moh_budget_bn_sar$", "MOH budget appropriation, billion SAR."),
    (r"^government_budget_bn_sar$", "Total government budget appropriation, billion SAR (as given in the MOH table)."),
    (r"^moh_budget_share_pct$", "MOH budget as a percentage of the government budget."),
    (r"^moh_deliveries$", "Total deliveries in MOH hospitals (2023 yearbook table)."),
    (r"^moh_caesarean_deliveries$", "Caesarean-section deliveries in MOH hospitals (2023)."),
    (r"^live_births$", "Live births in hospitals in 2024, by sector (total = all health sectors)."),
    (r"^live_births_caesarean$", "Live births by caesarean section in 2024, by sector."),
    (r"^chi_insured_private$", "Insured individuals covered by active private health insurance policies (CHI). One point per year: the latest month or quarter published for that year."),
    (r"^chi_subscribers_private$", "Subscribers (members) in active private health insurance policies (CHI). One point per year; regional rows are Q1 2024 only."),
    (r"^chi_active_policies$", "Active health insurance policies in CHI's policy systems."),
    (r"^scfhs_practitioners_by_field_snapshot$", "Practitioners registered with SCFHS across all professional fields, by nationality: a single undated snapshot."),
    (r"^scfhs_practitioners_", "Practitioners registered with the Saudi Commission for Health Specialties in this professional field, summed over all ranks (consultant, specialist, etc.)."),
]


def definition(i):
    for pat, d in DEF:
        if re.search(pat, i):
            return d
    return ""


CAVEATS = {
    "hospital_beds_per_10k": "Editions disagree slightly for 2023 (24.0 in the 2024 edition vs 23.6/23.7 later); the newest edition is kept.",
    "phc_visits": "The 2024-10 edition (21a313cc) labels a column 2017 but its values are about 3x the 2017 values elsewhere (probably a multi-year sum or header error); the 2025-12 edition (b0ae51f4) is used for every year. In 2020 the regions add up to 36.2M but the published total is 43.5M; both are kept as published.",
    "moh_hospital_outpatient_visits": "Same 2017 header problem as phc_visits. Al Baha falls from 339k (2019) to 127k (2020) (COVID year; as published).",
    "srca_cases_transported": "The 2025-08/09 editions give 840,312 for 2023, while the 2025-12 edition gives 580,957 (every region lower). The newest edition is kept, but 2023 is uncertain.",
    "srca_road_traffic_reports": "2024 covers all 13 regions (202,514). The 2025 file covers 11 regions only (no Riyadh or Makkah) and totals 53,727, so 2024 and 2025 are NOT comparable nationally.",
    "hajj_heat_stroke_cases": "Editions disagree strongly: 2023 (1444H) = 1,120 in the 2024-11/2025-07 editions vs 10,555 in the 2025-09/11 editions; 2019 = 30 vs 157; 2021 = 0 vs 46. The newest edition is kept. Treat this series with caution.",
    "moh_budget_bn_sar": "The 2024 edition gives 111.7 bn for 2022, the 2026 edition 106.4 bn (and 105.0 vs 104.3 for 2023). Likely appropriation vs actual or a revision; the newest edition is kept.",
    "moh_budget_share_pct": "Follows the moh_budget_bn_sar revision (11.2% vs 10.7% for 2022).",
    "tb_incidence_all": "Revised between editions by up to 8% (2021: 7.72 vs 8.37); the newest is kept. The pulmonary and extra-pulmonary series are revised too.",
    "tb_incidence_pulmonary": "Revised between editions (2020-2023 lowered by 2-4% in the 2025-11 edition).",
    "leprosy_cases": "In 2022 the regions sum to 22 while the published total is 28.",
    "chi_subscribers_private": "Regional rows are a Q1 2024 snapshot (sum 12.25M), while the national 2024 row is Dec 2024 (13.16M); do not compare them directly. The 2026 point is Q2 2026.",
    "chi_insured_private": "2020-2021 come from KPI comparison files labelled 'insured' (later files distinguish insured from subscribers). 2022 is Q3 2022 (no Q4 published); 2026 is Q2 2026. Saudi/non-Saudi split only for Dec 2024.",
    "workforce_allied_health": "Private-sector allied health jumps from 38,114 (2023) to 87,306 (2024), and the Saudi share from 55.3% to 75.2%: probably a coverage or definition change in 2024.",
    "workforce_physicians": "MOH regional rows (2024) come from a file titled '2025G' that repeats 2024 data. It omits Tabuk, Najran and Qunfudah, so Tabuk, Najran and Makkah have no MOH regional rows and the regions do not add up to the national MOH total. Private regional rows (2024) do add up to the national private total.",
    "scfhs_practitioners_medicine": "The latest year (2026) is probably part-year. SCFHS registration counts differ from MOH 'workforce' head counts (registration vs employment).",
    "live_births": "2024 only. Older MOH delivery tables for 2017-2019 on the platform return 'NO DATA FOUND'.",
    "hospitals": "Other-government hospitals have no regional breakdown in the sources. Private hospitals in Al Baha drop from 2 (130 beds) in 2020 to 1 (30 beds) in 2021, as published.",
}
for c in ("dentists", "nurses", "midwives", "pharmacists"):
    CAVEATS[f"workforce_{c}"] = CAVEATS["workforce_physicians"]

ind = L["indicators"]
themes = collections.OrderedDict()
for i, m in ind.items():
    themes.setdefault(m["theme"], []).append(i)


def yrs(y):
    y = sorted(y)
    if len(y) > 1 and y == list(range(y[0], y[-1] + 1)):
        return f"{y[0]}–{y[-1]}"
    return ", ".join(map(str, y))


out = []
w = out.append
s = L["summary"]
w("# Curated health indicators from the Saudi Open Data Platform\n")
w("Built by `build_indicators.py` from the raw downloads in `../files/` (listed in `../manifest.csv`). "
  "Neither of those was changed. Re-run `python -I -X utf8 curated/build_indicators.py` then "
  "`python -I -X utf8 curated/make_curation_md.py` from the `muashir_odp` folder to rebuild.\n")
w(f"**odp_indicators.csv**: {s['rows']:,} rows, {s['indicators']} indicators, years {s['years'][0]}–{s['years'][1]}, "
  f"all 13 administrative regions. It is UTF-8 in long format: one row per indicator × geography × year × sector × sex × nationality.\n")
w("## How the file was built\n")
w("- **Editions combined.** MOH republishes each 'last five years' table every year, so the same year appears in 2–4 files. "
  "All editions were read. For each data point the value from the most recently updated dataset is kept. Where editions differ by more than 0.5%, "
  "the row's `notes` says so, and the larger disagreements are listed under caveats below.")
w("- **Regions.** MOH tables use 20 health regions/branches. These were summed into the 13 administrative regions: "
  "Makkah = Holy Capital + Jeddah + Taif + Qunfudah; Eastern Province = Eastern + Al-Ahsa + Hafr Al-Batin; "
  "Asir = Asir + Bishah; Al Jawf = Al Jouf + Qurayyat. Such rows carry the note 'Sum of MOH health regions…'. "
  "If a file lacks one of the parts, that administrative region is left out rather than under-counted. "
  "Rates (per 10,000 etc.) are never summed and are national only.")
w("- **Numbers.** Thousands separators, % signs and Arabic digits were removed. '-', 'N/A' and blank cells were dropped (not turned into 0). "
  "Values are as published (no rounding or rescaling).")
w("- **Duplicates.** Combined categories ('Physicians & Dentists', 'Total Nurses and Midwives', 'Total Physicians and Dentists') were dropped because they can be derived. "
  "Total rows are kept only as `geography_level=national` or `sector=total`.")
w("- **Blank fields.** `sector` is blank where it does not apply. `sex=both` and `nationality=all` unless the row is a split.\n")

w("## Sanity checks\n")
w("- No negative values. No percentage above 100.")
w("- Sector parts (MOH + other government + private) equal the published total for every count indicator and year.")
w("- Saudi + non-Saudi equal the total wherever both are present.")
w("- Every series has one value per year. Years increase within each series.")
w("- Regional sums vs national totals: these match except in the cases below, which were kept as published and not fixed:")
seen = set()
for c in L["checks"]:
    if c["check"] == "regional_sum_vs_national":
        k = (c["indicator"].split("_")[0] if c["indicator"].startswith("workforce") else c["indicator"], c["year"])
        if k in seen:
            continue
        seen.add(k)
        if c["indicator"].startswith("workforce"):
            w(f"  - MOH workforce {c['year']}: 10 regions only (see the workforce caveat), so the regions do not add up to the national MOH total.")
        else:
            w(f"  - `{c['indicator']}` {c['year']}: regions sum to {c['regional_sum']:,.0f}, national {c['national']:,.0f}.")
w("- Large year-on-year jumps flagged for review (all are in the sources):")
for c in L["checks"]:
    if c["check"] == "jump":
        sr = c["series"]
        w(f"  - `{sr[0]}` ({sr[1]}{' ' + sr[2] if sr[2] else ''}{', ' + sr[3] if sr[3] else ''}{', ' + sr[5] if sr[5] != 'all' else ''}): "
          f"{c['values'][0]:,.0f} ({c['years'][0]}) → {c['values'][1]:,.0f} ({c['years'][1]})")
w(f"- {len(L['conflicts'])} data points had editions that disagree by more than 0.5%. The large ones are listed under caveats.\n")

w("## Indicators\n")
w("Columns: years covered · regional coverage · sectors · breakdowns · source dataset ids (first 8 characters; the full id and page link are in each CSV row).\n")
for t, ids in themes.items():
    w(f"### {t.replace('_', ' ').title()}\n")
    for i in ids:
        m = ind[i]
        reg = f"{len(m['regions'])} regions" if m["regions"] else "national only"
        sec = ", ".join(x for x in m["sectors"] if x) or "–"
        br = ", ".join(b for b in m["breakdowns"] if b != "both/all")
        w(f"- **`{i}`**: {m['indicator_en']} / {m['indicator_ar']}. Unit: {m['unit']}.")
        w(f"  - {definition(i)}")
        w(f"  - Years: {yrs(m['years'])} · {reg} · sectors: {sec}" + (f" · splits: {br}" if br else ""))
        w(f"  - Sources: {', '.join(x[:8] for x in m['sources'])}")
        if i in CAVEATS:
            w(f"  - ⚠ {CAVEATS[i]}")
    w("")

w("## Promising datasets skipped (and why)\n")
SKIP = [
    ("MOH Statistical Yearbook XLS tables 1999–2012 (e.g. 'Health Centres in MOH by Regions', 'Total Manpower in MOH by Category and Regions', 'Inpatients & Selected Indicators … by Region', 'Deliveries in MOH Hospitals by Type of Delivery and Region')",
     "One file per edition with bilingual, merged-cell layouts, Hijri column years and changing region lists. They would extend PHC, beds, workforce and deliveries back to ~1999, but each needs hand-checked parsing. This is the best next step for long series."),
    ("Single-year 2017–2019 CSV yearbook tables (deliveries, home health care, private polyclinic manpower)",
     "Many return 'NO DATA FOUND' on the platform (e.g. 7637e614, af971fe1, ff9a479c, b2289f5f births by status, bc302ade)."),
    ("Health Manpower in MoH Branches Offices 2024G VERSION 1 (064e8aca)", "Truncated: only 4 of 20 health regions. Its 2025G replacement (ca930cd0) was used instead."),
    ("Health Manpower in the Private Sector … 2025 (213df4f5)", "Repeats the 2024 file (5a49030d), with the same regional totals."),
    ("Other-government-sector manpower by agency (8c2607d8, 2789326c)", "Broken down by agency (National Guard, Red Crescent, KFSH…), not by region."),
    ("CHI monthly and quarterly breakdown files by age, sex and nationality (9c89f7ab, b1d98689, 0d6561e6, 4427b577, …)",
     "Only the national totals and one nationality split (Dec 2024) were used. The age and sex splits are available if needed. Some 2021–2022 files use Arabic headers whose count column is last."),
    ("CHI 'Saudi Insured distribution by region, city, and district 2020' (39cf2a83)", "The file contains 'NO DATA FOUND'."),
    ("SCFHS 'Growth Rate of Practitioners in Nursing and Midwifery' (9047f5b2) and '… Medical Laboratories' (306568d1)",
     "Both files actually contain a training-centre table (a publisher error), so there is no nursing or laboratory practitioner time series. Undated SCFHS snapshots by field, rank, sex and nationality exist (489aa608, 514f2c90, 02614513 …)."),
    ("SCFHS training programmes, graduates and exam statistics", "These are not health-system capacity series."),
    ("Saudi Health Council cancer tables (age-specific incidence, most common cancers)", "These are single-year age profiles, not multi-year series. They are good candidates for a separate cancer page."),
    ("Saudi Red Crescent single-year call-type tables (burns, falls, cardiac arrest, diabetes …, 2023/2025)", "One year each, and several lack Riyadh and Makkah."),
    ("Environmental-health incidence tables (e84a519f, 62d9e208, 657b01f9)", "These duplicate the typhoid, shigella, salmonella and hepatitis A rows of the notifiable-disease table."),
    ("Notifiable diseases never reported in 2017–2024 (poliomyelitis, plague, yellow fever, Rift Valley fever, echinococcosis)", "These are all-zero series and were dropped."),
    ("Hajj tables (PHC, OPD and ER visits, admissions, deliveries, cardiac procedures among pilgrims)", "Only deaths, heat stroke and heat exhaustion were taken. The rest can be added if a Hajj page is wanted."),
    ("937 call-centre indicators, CBAHI accreditation, blood-bank donor counts", "These are service-performance metrics, not health-system figures. Donor counts are also defined differently between editions."),
]
for a, b in SKIP:
    w(f"- **{a}**: {b}")
w("")
open(os.path.join(HERE, "CURATION.md"), "w", encoding="utf-8").write("\n".join(out))
print("written", sum(len(x) for x in out), "chars")
