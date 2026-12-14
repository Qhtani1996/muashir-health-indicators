"""Build curated/odp_indicators.csv from the downloaded Saudi Open Data Platform files.

Run from the muashir_odp folder:  python -I -X utf8 curated/build_indicators.py
Reads manifest.csv and files/ only; writes curated/odp_indicators.csv and
curated/_build_log.json (edition conflicts and sanity checks, used by CURATION.md).
"""
import csv, json, os, re, sys, warnings, collections
import pandas as pd

warnings.filterwarnings("ignore")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

MAN = {r["dataset_id"]: r for r in csv.DictReader(open("manifest.csv", encoding="utf-8-sig"))
       if r["status"] == "downloaded"}


def ds(prefix):
    hits = [v for k, v in MAN.items() if k.startswith(prefix)]
    if not hits:
        raise KeyError(prefix)
    return hits[0]


# ---------------------------------------------------------------- loading
def load(r, nrows=2000):
    f = r["local_file"]
    if r["format"] == "CSV":
        d = None
        for enc in ("utf-8-sig", "cp1256", "latin1"):
            try:
                d = pd.read_csv(f, header=None, encoding=enc, dtype=str, on_bad_lines="skip",
                                engine="python", nrows=nrows)
                break
            except Exception:
                d = None
    else:
        d = pd.read_excel(f, header=None, dtype=str)
    d = d.dropna(how="all").dropna(axis=1, how="all").reset_index(drop=True)
    d.columns = range(d.shape[1])
    return d


AR = str.maketrans("٠١٢٣٤٥٦٧٨٩٫٬", "0123456789.,")


def num(x):
    if x is None or isinstance(x, float):
        return None
    s = str(x).translate(AR).strip().replace(",", "").replace("%", "").replace("‏", "").strip()
    if s in ("", "-", "–", "N\\A", "N/A", "NA", "..", "*", "---", "nan"):
        return None
    try:
        return float(s)
    except ValueError:
        return None


YR = re.compile(r"^\s*(?:1[34]\d\d\s*H?\s*)?\(?\s*((?:19|20)\d\d)\s*G?\s*\)?\s*(?:\n\s*([A-Za-z%][^\n]*))?\s*$")


def clean(s):
    return re.sub(r"\s+", " ", str(s)).strip()


def parse_wide(r):
    """Tables with years across the top (optionally a sub-header row) and labels on the right."""
    d = load(r)
    out = []
    yr_rows = [i for i in range(min(6, len(d))) if sum(bool(YR.match(str(v))) for v in d.iloc[i]) >= 2]
    if not yr_rows:
        return out
    yrow = yr_rows[-1]
    years, insub, last = {}, {}, None
    for c in d.columns:
        m = YR.match(str(d.iat[yrow, c]))
        if m:
            last = int(m.group(1)); years[c] = last
            if m.group(2):
                insub[c] = m.group(2).strip()
        elif last and pd.isna(d.iat[yrow, c]) and c - 1 in years:
            years[c] = last
    body = d.iloc[yrow + 1:]
    for c in list(years):
        vals = [v for v in body[c] if isinstance(v, str)]
        if vals and sum(num(v) is None for v in vals) > 0.6 * len(vals):
            del years[c]
    sub, start = {}, yrow + 1
    if yrow + 1 < len(d):
        rr = d.iloc[yrow + 1]
        if sum(num(v) is None and isinstance(v, str) for k, v in rr.items() if k in years) >= len(years) // 2 + 1:
            sub = {c: clean(rr[c]) for c in years}
            start = yrow + 2
    labcols = [c for c in d.columns if c not in years]
    for i in range(start, len(d)):
        row = d.iloc[i]
        lab = tuple(clean(row[c]) for c in labcols if isinstance(row[c], str) and num(row[c]) is None)
        if not lab:
            continue
        for c, y in years.items():
            v = num(row[c])
            if v is None:
                continue
            s = sub.get(c, "") or insub.get(c, "")
            out.append(dict(label=lab, year=y, sub="" if s == "nan" else s, value=v))
    return out


# ---------------------------------------------------------------- regions
REG_AR = {"Riyadh": "الرياض", "Makkah": "مكة المكرمة", "Madinah": "المدينة المنورة", "Qassim": "القصيم",
          "Eastern Province": "المنطقة الشرقية", "Asir": "عسير", "Tabuk": "تبوك", "Hail": "حائل",
          "Northern Borders": "الحدود الشمالية", "Jazan": "جازان", "Najran": "نجران", "Al Baha": "الباحة",
          "Al Jawf": "الجوف"}
# MOH health regions / branches (20) -> administrative regions (13)
_HR = {
    "riyadh": "Riyadh", "الرياض": "Riyadh",
    "theholycapital": "Makkah", "makkah": "Makkah", "holycapital": "Makkah", "jeddah": "Makkah", "taif": "Makkah",
    "qunfudah": "Makkah", "مكةالمكرمة": "Makkah",
    "medinah": "Madinah", "madinah": "Madinah", "المدينةالمنورة": "Madinah",
    "qaseem": "Qassim", "qassim": "Qassim", "القصيم": "Qassim",
    "eastern": "Eastern Province", "easternprovince": "Eastern Province", "alahsa": "Eastern Province",
    "hafralbaten": "Eastern Province", "hafralbatin": "Eastern Province", "المنطقةالشرقية": "Eastern Province",
    "الشرقية": "Eastern Province",
    "aseer": "Asir", "asir": "Asir", "bishah": "Asir", "عسير": "Asir",
    "tabouk": "Tabuk", "tabuk": "Tabuk", "تبوك": "Tabuk",
    "hail": "Hail", "حائل": "Hail",
    "northernborders": "Northern Borders", "الحدودالشمالية": "Northern Borders", "الحدودالشمالة": "Northern Borders",
    "jazan": "Jazan", "جازان": "Jazan",
    "najran": "Najran", "نجران": "Najran",
    "albahah": "Al Baha", "albaha": "Al Baha", "الباحة": "Al Baha",
    "aljouf": "Al Jawf", "aljawf": "Al Jawf", "qurayyat": "Al Jawf", "qurrayat": "Al Jawf", "الجوف": "Al Jawf",
}
SUBREGIONS = {"theholycapital", "holycapital", "jeddah", "taif", "qunfudah", "alahsa", "hafralbaten",
              "hafralbatin", "bishah", "qurayyat", "qurrayat"}


def rkey(s):
    return re.sub(r"[^a-z؀-ۿ]", "", str(s).lower())


def region_of(label):
    """Return ('national', None) for totals, ('region', name) for regions, or None."""
    k = rkey(label)
    if k in ("total", "الإجمالي", "الاجمالي", "المجموع", "totalkingdom", "kingdom"):
        return ("national", None)
    if k in _HR:
        return ("region", _HR[k])
    return None


# ---------------------------------------------------------------- indicators
IND = {}


def ind(iid, en, ar, theme, unit):
    IND[iid] = dict(indicator_en=en, indicator_ar=ar, theme=theme, unit=unit)


ROWS = []  # raw emitted rows (before merge)


def emit(iid, year, value, r, region=None, sector="", sex="both", nat="all", notes="", geo=None):
    assert iid in IND, iid
    if value is None:
        return
    ROWS.append(dict(indicator_id=iid, geography_level=geo or ("region" if region else "national"),
                     region_en=region or "", year=int(year), sector=sector, sex=sex, nationality=nat,
                     value=float(value), dataset_id=r["dataset_id"], notes=notes,
                     _updated=r["updated"], _agg=False))


COMPONENTS = {"Makkah": [{"theholycapital", "holycapital"}, {"jeddah"}, {"taif"}, {"qunfudah"}],
              "Eastern Province": [{"eastern"}, {"alahsa"}, {"hafralbaten", "hafralbatin"}],
              "Asir": [{"aseer", "asir"}, {"bishah"}],
              "Al Jawf": [{"aljouf"}, {"qurayyat", "qurrayat"}]}
ADMIN_KEYS = {"makkah", "مكةالمكرمة", "easternprovince", "المنطقةالشرقية", "الشرقية", "عسير", "aljawf", "الجوف"}
INCOMPLETE = []


def emit_regional(entries, r, make, allow_partial=False, admin=False):
    """entries: list of (label, year, value, extra) -> uses make(extra) -> (iid, sector, sex, nat) or None.
    Sums MOH health regions into administrative regions."""
    acc = collections.defaultdict(float)
    parts = collections.defaultdict(set)
    for label, year, value, extra in entries:
        spec = make(extra)
        if not spec:
            continue
        g = region_of(label)
        if not g:
            continue
        iid, sector, sex, nat = spec
        key = (iid, g[0], g[1], year, sector, sex, nat)
        acc[key] += value
        parts[key].add(rkey(label))
    for (iid, geo, reg, year, sector, sex, nat), v in acc.items():
        got = parts[(iid, geo, reg, year, sector, sex, nat)]
        if geo == "region" and reg in COMPONENTS and not allow_partial and not admin and not (got & ADMIN_KEYS):
            missing = [sorted(c)[0] for c in COMPONENTS[reg] if not (c & got)]
            if missing:
                INCOMPLETE.append(dict(dataset=r["dataset_id"][:8], indicator=iid, region=reg, year=year, missing=missing))
                continue
        sub = parts[(iid, geo, reg, year, sector, sex, nat)] & SUBREGIONS
        note = "Sum of MOH health regions/branches in this administrative region" if (geo == "region" and not admin and (sub or len(parts[(iid, geo, reg, year, sector, sex, nat)]) > 1)) else ""
        emit(iid, year, v, r, region=reg, sector=sector, sex=sex, nat=nat, notes=note, geo=geo)


SECTOR = {"ministryofhealth": "moh", "moh": "moh", "othergovernmentalsector": "other_gov",
          "othergovernmentalsectors": "other_gov", "privatesector": "private", "total": "total"}

# ---- (a) hospitals & beds
ind("hospitals", "Hospitals", "المستشفيات", "hospitals_beds", "count")
ind("hospital_beds", "Hospital beds", "أسرة المستشفيات", "hospitals_beds", "count")
ind("hospital_beds_per_10k", "Hospital beds per 10,000 population", "الأسرة لكل 10,000 من السكان", "hospitals_beds", "per 10,000 population")
ind("private_medical_complexes", "Private medical complexes (polyclinics)", "المجمعات الطبية الخاصة", "hospitals_beds", "count")
ind("phc_centres", "Primary health care centres (MOH)", "مراكز الرعاية الصحية الأولية (وزارة الصحة)", "primary_care", "count")
ind("phc_centres_per_10k", "MOH primary health care centres per 10,000 population", "مراكز الرعاية الأولية لكل 10,000 من السكان", "primary_care", "per 10,000 population")

for p in ["5b28af93", "61da4ece"]:
    r = ds(p)
    for e in parse_wide(r):
        lab = e["label"][-1] if len(e["label"]) == 1 else e["label"][0]
        k = rkey(lab)
        if k.startswith("rateofbeds"):
            emit("hospital_beds_per_10k", e["year"], e["value"], r, sector="total")
        elif k in SECTOR:
            iid = "hospitals" if e["sub"].lower().startswith("hosp") else "hospital_beds"
            emit(iid, e["year"], e["value"], r, sector=SECTOR[k])

for p in ["4f5af065", "217b14c5"]:
    r = ds(p)
    emit_regional([(e["label"][0], e["year"], e["value"], e["sub"]) for e in parse_wide(r)], r,
                  lambda s: ("hospitals" if s.lower().startswith("hosp") else "hospital_beds", "moh", "both", "all"))

for p in ["92925d63", "bf0696ad"]:
    r = ds(p)
    def mk(s):
        s = s.lower().strip()
        if s.startswith("hosp"):
            return ("hospitals", "private", "both", "all")
        if s.startswith("beds"):
            return ("hospital_beds", "private", "both", "all")
        if s.startswith("medical"):
            return ("private_medical_complexes", "private", "both", "all")
    emit_regional([(e["label"][0], e["year"], e["value"], e["sub"]) for e in parse_wide(r)], r, mk)

for p in ["1a2359ea", "25057d30", "dd42bdb8"]:
    r = ds(p)
    emit_regional([(e["label"][0], e["year"], e["value"], "") for e in parse_wide(r)], r,
                  lambda s: ("phc_centres", "moh", "both", "all"))

# ---- per 10,000 resources
for c, en, ar in [("physicians_dentists", "Physicians incl. dentists", "الأطباء شاملاً أطباء الأسنان"),
                  ("physicians", "Physicians", "الأطباء"), ("dentists", "Dentists", "أطباء الأسنان"),
                  ("pharmacists", "Pharmacists", "الصيادلة"),
                  ("nurses_midwives", "Nurses incl. midwives", "التمريض شاملاً القابلات"),
                  ("nurses", "Nurses", "التمريض"), ("midwives", "Midwives", "القابلات"),
                  ("allied_health", "Allied health personnel", "الفئات الطبية المساعدة")]:
    ind(f"{c}_per_10k", f"{en} per 10,000 population", f"{ar} لكل 10,000 من السكان", "workforce", "per 10,000 population")
PER10K = [("physiciansincludingdentists", "physicians_dentists_per_10k", "total"),
          ("physicians", "physicians_per_10k", "total"), ("dentists", "dentists_per_10k", "total"),
          ("pharmacists", "pharmacists_per_10k", "total"), ("nursesincludingmidwives", "nurses_midwives_per_10k", "total"),
          ("nurses", "nurses_per_10k", "total"), ("midwives", "midwives_per_10k", "total"),
          ("alliedhealthpersonnel", "allied_health_per_10k", "total"),
          ("primaryhealthcarecentersmoh", "phc_centres_per_10k", "moh"),
          ("hospitalbedsallsectorsksa", "hospital_beds_per_10k", "total"), ("mohhospitalbeds", "hospital_beds_per_10k", "moh"),
          ("othergovernmentalsectorhospitalbeds", "hospital_beds_per_10k", "other_gov"),
          ("privatesectorhospitalbeds", "hospital_beds_per_10k", "private")]
for p in ["5e4a0391", "a04f10ef", "a5bcc321"]:
    r = ds(p)
    for e in parse_wide(r):
        k = rkey(e["label"][-1]).replace("per", "").replace("population", "")
        for key, iid, sec in PER10K:
            if k == key or k.startswith(key) and key not in ("physicians", "nurses"):
                emit(iid, e["year"], e["value"], r, sector=sec)
                break

# ---- (b) workforce
CATS = {"physicians": ("physicians", "Physicians", "الأطباء"), "dentists": ("dentists", "Dentists", "أطباء الأسنان"),
        "nurses": ("nurses", "Nurses", "التمريض"), "midwives": ("midwives", "Midwives", "القابلات"),
        "pharmacists": ("pharmacists", "Pharmacists", "الصيادلة"),
        "alliedhealthpersonnel": ("allied_health", "Allied health personnel", "الفئات الطبية المساعدة")}
for k, (c, en, ar) in CATS.items():
    ind(f"workforce_{c}", f"{en} (health workforce)", f"{ar} (القوى العاملة الصحية)", "workforce", "count")
    ind(f"workforce_{c}_saudi_pct", f"{en}: Saudi share", f"{ar}: نسبة السعوديين", "workforce", "percent")
    ind(f"phc_workforce_{c}", f"{en} in MOH primary health care centres", f"{ar} في مراكز الرعاية الأولية", "workforce", "count")
    ind(f"moh_hospital_workforce_{c}", f"{en} in MOH hospitals", f"{ar} في مستشفيات وزارة الصحة", "workforce", "count")


def cat_of(s):
    k = rkey(s)
    return CATS.get(k, (None,))[0]


for p in ["481e306f", "28a89209", "883fca59"]:
    r = ds(p)
    for e in parse_wide(r):
        if len(e["label"]) < 2:
            continue
        c = cat_of(e["label"][0]); sec = SECTOR.get(rkey(e["label"][1]))
        if not c or not sec:
            continue
        if "%" in e["sub"]:
            emit(f"workforce_{c}_saudi_pct", e["year"], e["value"], r, sector=sec)
        else:
            emit(f"workforce_{c}", e["year"], e["value"], r, sector=sec)

NAT = {"saudi": "saudi", "nonsaudi": "non_saudi", "total": "all"}
for prefix_list, sec, pre in [(["4d39d257", "480da49f"], "moh", "workforce_"),
                              (["15c24861", "f751b3e8"], "other_gov", "workforce_"),
                              (["bdbee141", "2d65e2c9"], "private", "workforce_"),
                              (["1bb3f24d"], "moh", "moh_hospital_workforce_"),
                              (["4d1caf0d"], "moh", "phc_workforce_")]:
    for p in prefix_list:
        r = ds(p)
        for e in parse_wide(r):
            if len(e["label"]) < 2:
                continue
            n = NAT.get(rkey(e["label"][0])); c = cat_of(e["label"][1])
            if n and c:
                emit(f"{pre}{c}", e["year"], e["value"], r, sector=sec, nat=n)


def parse_region_wide(r):
    """Rows: gender x category; columns: region x (S, NS, Total)."""
    d = load(r)
    rrow = None
    for i in range(min(4, len(d))):
        if sum(region_of(v) is not None and region_of(v)[0] == "region" for v in d.iloc[i] if isinstance(v, str)) >= 3:
            rrow = i
            break
    if rrow is None:
        return []
    nrow = rrow + 1
    labcols = [c for c in d.columns if not (isinstance(d.iat[rrow, c], str) and region_of(d.iat[rrow, c]))]
    out = []
    for i in range(nrow + 1, len(d)):
        row = d.iloc[i]
        labs = [clean(row[c]) for c in labcols if isinstance(row[c], str) and num(row[c]) is None]
        if len(labs) < 2:
            continue
        for c in d.columns:
            if c in labcols:
                continue
            v = num(row[c])
            if v is None:
                continue
            out.append(dict(region=clean(d.iat[rrow, c]), nat=rkey(d.iat[nrow, c]), gender=rkey(labs[0]),
                            cat=labs[1], value=v))
    return out


# ca930cd0 is titled "2025G" but repeats the 2024 figures (Riyadh = 14,128 physicians, as in the
# truncated 2024 file 064e8aca); 213df4f5 ("2025") repeats 5a49030d (2024) - so both are 2024 data.
for p, sec, yr in [("ca930cd0", "moh", 2024), ("5a49030d", "private", 2024)]:
    r = ds(p)
    ent = []
    for e in parse_region_wide(r):
        c = cat_of(e["cat"])
        n = {"s": "saudi", "ns": "non_saudi", "total": "all"}.get(e["nat"])
        sx = {"male": "male", "female": "female", "total": "both"}.get(e["gender"])
        if c and n and sx:
            ent.append((e["region"], yr, e["value"], (c, sx, n)))
    emit_regional(ent, r, lambda x, sec=sec: (f"workforce_{x[0]}", sec, x[1], x[2]))
    if p == "ca930cd0":
        for row in ROWS:
            if row["dataset_id"] == r["dataset_id"]:
                row["notes"] = (row["notes"] + "; " if row["notes"] else "") + \
                    "File titled 2025G holds 2024 data; it omits Tabuk, Najran and Qunfudah, so Tabuk, Najran and Makkah have no MOH regional workforce rows"

# ---- (d) activity
ind("inpatient_admissions", "Inpatient admissions", "المنومون (حالات الدخول)", "activity", "count")
ind("inpatient_admissions_per_100", "Inpatient admissions per 100 population", "حالات التنويم لكل 100 من السكان", "activity", "per 100 population")
ind("outpatient_encounters", "Outpatient encounters (all health facilities)", "المراجعات (الزيارات)", "activity", "count")
ind("outpatient_encounters_per_person", "Encounters per person per year", "متوسط عدد المراجعات للفرد سنوياً", "activity", "per person per year")
ind("phc_visits", "Visits to MOH primary health care centres", "زيارات مراكز الرعاية الصحية الأولية", "activity", "count")
ind("moh_hospital_outpatient_visits", "Outpatient (OPD) visits to MOH hospitals", "زيارات العيادات الخارجية بمستشفيات الوزارة", "activity", "count")
SECT2 = {"moh": "moh", "othergovernmentalsector": "other_gov", "privatesector": "private", "total": "total"}
for plist, iid, rate in [(["1a536287", "515b8842"], "inpatient_admissions", "inpatient_admissions_per_100"),
                         (["a48c8ad2", "2df12c1f"], "outpatient_encounters", "outpatient_encounters_per_person")]:
    for p in plist:
        r = ds(p)
        for e in parse_wide(r):
            k = rkey(e["label"][0])
            if k.startswith("average"):
                emit(rate, e["year"], e["value"], r, sector="total")
            elif k in SECT2:
                emit(iid, e["year"], e["value"], r, sector=SECT2[k])
for p in ["21a313cc", "b0ae51f4"]:
    r = ds(p)
    emit_regional([(e["label"][0], e["year"], e["value"], e["sub"]) for e in parse_wide(r)], r,
                  lambda s: ("phc_visits" if s.startswith("PHC") else "moh_hospital_outpatient_visits", "moh", "both", "all")
                  if s in ("PHCs", "OPD") else None)

# ---- (g) Red Crescent
ind("srca_cases_transported", "Cases given first aid and transported by Red Crescent ambulances", "الحالات التي قدمت لها الإسعافات الأولية ونقلت بإسعاف الهلال الأحمر", "emergency_services", "count")
ind("srca_emergency_calls", "Ambulance emergency reports received (Red Crescent)", "البلاغات الإسعافية (هيئة الهلال الأحمر)", "emergency_services", "count")
ind("srca_road_traffic_reports", "Ambulance reports for road traffic accidents (Red Crescent)", "البلاغات الإسعافية للحوادث المرورية", "emergency_services", "count")
for p in ["f774ae76", "e05d634f", "2c70d7ed"]:
    r = ds(p)
    emit_regional([(e["label"][0], e["year"], e["value"], "") for e in parse_wide(r)], r,
                  lambda s: ("srca_cases_transported", "", "both", "all"), admin=True)


def parse_arabic_region_year(r):
    d = load(r)
    year = None
    for i in range(min(3, len(d))):
        for v in d.iloc[i]:
            m = re.search(r"(20\d\d)", str(v))
            if m and not re.search(r"[^\d\sم]", str(v).replace(m.group(1), "")):
                year = int(m.group(1))
    out = []
    for i in range(len(d)):
        row = [v for v in d.iloc[i] if isinstance(v, str)]
        labs = [v for v in row if num(v) is None]
        vals = [num(v) for v in row if num(v) is not None]
        if labs and vals:
            out.append((labs[-1], year, vals[-1], ""))
    return out


for p, iid in [("a78e6d11", "srca_emergency_calls"), ("23d1fe79", "srca_road_traffic_reports"),
               ("65dcd11f", "srca_road_traffic_reports")]:
    r = ds(p)
    ent = parse_arabic_region_year(r)
    note = ""
    if p == "65dcd11f":
        note = "2025 file covers 11 regions only (no Riyadh, Makkah); national figure is the file's own total"
    emit_regional(ent, r, lambda s, iid=iid: (iid, "", "both", "all"), admin=True)
    if note:
        for row in ROWS:
            if row["dataset_id"] == r["dataset_id"]:
                row["notes"] = (row["notes"] + "; " if row["notes"] else "") + note

# ---- (h) health status
def slug(s):
    s = s.lower().replace("&", " and ")
    s = re.sub(r"\(.*?\)", "", s) if "hcv" not in s.lower() and "pcr" not in s.lower() else s
    return re.sub(r"[^a-z0-9]+", "_", s).strip("_")


DIS_AR = {"cholera": "الكوليرا", "diphtheria": "الدفتيريا", "whooping_cough": "السعال الديكي", "tetanus_neonatorum": "كزاز الوليد",
          "poliomyelitis": "شلل الأطفال", "measles": "الحصبة", "mumps": "النكاف", "rubella": "الحصبة الألمانية",
          "chickenpox": "الجديري المائي", "brucellosis": "الحمى المالطية (البروسيلا)", "meningococcal_meningitis": "التهاب السحايا بالمكورات السحائية",
          "meningitis_pneumococcal": "التهاب السحايا بالمكورات الرئوية", "meningitis_haemophilus": "التهاب السحايا بالمستدمية",
          "meningitis": "التهاب السحايا (أخرى)", "hepatitis_a": "التهاب الكبد أ", "hepatitis_b": "التهاب الكبد ب",
          "hepatitis_c_hcv_ab": "التهاب الكبد ج (الأجسام المضادة)", "hepatitis_c_pcr": "التهاب الكبد ج (PCR)",
          "other_infectious_hepatitis": "التهابات الكبد المعدية الأخرى", "typhoid_and_paratyphoid": "التيفوئيد والباراتيفوئيد",
          "bacillary_dysentery": "الزحار العصوي (الشيغيلا)", "salmonella": "السالمونيلا", "rabies": "داء الكلب",
          "dengue_fever": "حمى الضنك", "khurma_fever": "حمى الخمرة", "pulmonary_t_b": "السل الرئوي",
          "echinococcus_hyadatid": "الأكياس المائية", "rift_valley_fever": "حمى الوادي المتصدع", "yellow_fever": "الحمى الصفراء", "plague": "الطاعون"}
DIS_FIX = {"meningitis_other": "meningitis", "meningitis_other_types": "meningitis", "pulmonary_t_b": "tb_pulmonary_reported",
           "hepatitis_c_hcv_ab": "hepatitis_c_antibody", "hepatitis_c_pcr": "hepatitis_c_pcr", "salmonella": "salmonellosis"}
dis_rows = collections.defaultdict(list)
for p in ["45e14a66", "3aca77ac"]:
    r = ds(p)
    for e in parse_wide(r):
        name = e["label"][-1].rstrip("*").strip()
        if not name or name.lower().startswith(("incidence rate", "reported cases", "**", "* ")):
            continue
        sl = slug(name)
        sl = DIS_FIX.get(sl, sl)
        if sl.startswith("meningitis_haemophilus"):
            sl = "meningitis_haemophilus"
        if sl.startswith("echinococcus"):
            sl = "echinococcosis"
        if sl.startswith("bacillary"):
            sl = "bacillary_dysentery"
        kind = "cases" if e["sub"].lower().startswith("case") else "incidence"
        dis_rows[sl].append((kind, e, r, name))
for sl, lst in dis_rows.items():
    if all(e["value"] == 0 for _, e, _, _ in lst):
        continue  # never reported in the window: skipped (listed in CURATION.md)
    name = lst[0][3]
    ar = DIS_AR.get(sl, DIS_AR.get(slug(name), name))
    ind(f"notifiable_{sl}_cases", f"Reported cases: {name}", f"الحالات المبلغ عنها: {ar}", "communicable_disease", "count")
    ind(f"notifiable_{sl}_incidence", f"Incidence: {name}", f"معدل الإصابة: {ar}", "communicable_disease",
        "per 1,000 live births" if "tetanus" in sl else "per 100,000 population")
    for kind, e, r, _ in lst:
        emit(f"notifiable_{sl}_{kind}", e["year"], e["value"], r)

VAX = {"hexa": ("hexavalent", "Hexavalent vaccine", "اللقاح السداسي"), "oralpolio": ("opv", "Oral polio vaccine (OPV)", "لقاح شلل الأطفال الفموي"),
       "bcg": ("bcg", "BCG vaccine", "لقاح الدرن (BCG)"), "mmr": ("mmr", "MMR vaccine", "لقاح الحصبة والنكاف والحصبة الألمانية"),
       "pneumococcal": ("pcv", "Pneumococcal conjugate vaccine (PCV)", "لقاح المكورات الرئوية المقترن")}
for k, (c, en, ar) in VAX.items():
    ind(f"immunization_coverage_{c}", f"Basic immunization coverage: {en}", f"تغطية التطعيمات الأساسية: {ar}", "prevention", "percent")
for p in ["99e98d0e", "b019a95d", "77efdcc1"]:
    r = ds(p)
    for e in parse_wide(r):
        k = rkey(e["label"][-1])
        for kk, (c, _, _) in VAX.items():
            if k.startswith(kk):
                emit(f"immunization_coverage_{c}", e["year"], e["value"], r)

ind("tb_incidence_pulmonary", "Pulmonary TB incidence", "معدل الإصابة بالسل الرئوي", "communicable_disease", "per 100,000 population")
ind("tb_incidence_extrapulmonary", "Extra-pulmonary TB incidence", "معدل الإصابة بالسل خارج الرئة", "communicable_disease", "per 100,000 population")
ind("tb_incidence_all", "TB incidence (pulmonary + extra-pulmonary)", "معدل الإصابة بالسل (الرئوي وخارج الرئة)", "communicable_disease", "per 100,000 population")
for p in ["ef4f7dad", "a23cdaa5", "76ce1c8a"]:
    r = ds(p)
    for e in parse_wide(r):
        k = rkey(e["label"][-1])
        iid = {"pulmonarytb": "tb_incidence_pulmonary", "extrapulmonarytb": "tb_incidence_extrapulmonary",
               "pulmonaryandextrapulmonarytb": "tb_incidence_all"}.get(k)
        if iid:
            emit(iid, e["year"], e["value"], r)

ind("leprosy_cases", "Reported leprosy cases", "حالات الجذام المبلغ عنها", "communicable_disease", "count")
ind("visceral_leishmaniasis_cases", "Reported visceral leishmaniasis cases", "حالات اللشمانيا الحشوية المبلغ عنها", "communicable_disease", "count")
for p in ["3864985b", "a8cff8d7", "00bc9bc1"]:
    r = ds(p)
    emit_regional([(e["label"][0], e["year"], e["value"], "") for e in parse_wide(r)], r,
                  lambda s: ("leprosy_cases", "", "both", "all"))
for p in ["d45a6f11", "e61ca549", "55939310"]:
    r = ds(p)
    emit_regional([(e["label"][0], e["year"], e["value"], "") for e in parse_wide(r)], r,
                  lambda s: ("visceral_leishmaniasis_cases", "", "both", "all"), allow_partial=True)

ind("schistosomiasis_cases", "Reported schistosomiasis (bilharzia) cases", "حالات البلهارسيا المبلغ عنها", "communicable_disease", "count")
ind("schistosomiasis_prevalence", "Schistosomiasis prevalence", "معدل انتشار البلهارسيا", "communicable_disease", "per 100,000 population")
for p in ["bd5b3dce", "431adf63"]:
    r = ds(p)
    for e in parse_wide(r):
        k = rkey(e["label"][0])
        if k.startswith("noofcases"):
            emit("schistosomiasis_cases", e["year"], e["value"], r)
        elif k == "overall":
            emit("schistosomiasis_prevalence", e["year"], e["value"], r)

ind("blood_units_transfused_moh", "Blood units transfused (MOH blood banks)", "وحدات الدم المنقولة (بنوك دم الوزارة)", "activity", "count")
ind("blood_bank_investigations_moh", "Blood bank investigations (MOH)", "الفحوصات في بنوك دم الوزارة", "activity", "count")
for p in ["bfcf6606", "d8b063e2"]:
    r = ds(p)
    for e in parse_wide(r):
        k = rkey(e["label"][0])
        if k.startswith("noof transfused".replace(" ", "")):
            emit("blood_units_transfused_moh", e["year"], e["value"], r, sector="moh")
        elif k.startswith("noofinvestigations"):
            emit("blood_bank_investigations_moh", e["year"], e["value"], r, sector="moh")

ind("hajj_pilgrim_deaths", "Deaths among Hajj pilgrims (Hajj season)", "الوفيات بين الحجاج (موسم الحج)", "hajj", "count")
ind("hajj_heat_stroke_cases", "Heat stroke cases among Hajj pilgrims", "حالات ضربات الشمس بين الحجاج", "hajj", "count")
ind("hajj_heat_exhaustion_cases", "Heat exhaustion cases among Hajj pilgrims", "حالات الإجهاد الحراري بين الحجاج", "hajj", "count")
for plist, iid in [(["dc8302c7"], "hajj_pilgrim_deaths"),
                   (["b924bb8a", "0681e3ba", "4951b188", "fecada64"], "hajj_heat_stroke_cases"),
                   (["ac3fd94b", "00c6cb1c", "ddac414c"], "hajj_heat_exhaustion_cases")]:
    for p in plist:
        r = ds(p)
        for e in parse_wide(r):
            if rkey(e["label"][0]) == "total":
                emit(iid, e["year"], e["value"], r, notes="Hajj season of the Hijri year shown in the source; year = Gregorian equivalent given by the source")

ind("moh_budget_bn_sar", "MOH budget appropriation", "ميزانية وزارة الصحة المعتمدة", "finance", "billion SAR")
ind("moh_budget_share_pct", "MOH budget as share of government budget", "نسبة ميزانية وزارة الصحة من ميزانية الدولة", "finance", "percent")
ind("government_budget_bn_sar", "Total government budget appropriation", "إجمالي ميزانية الدولة المعتمدة", "finance", "billion SAR")
for p in ["a6579097", "9599abe3"]:
    r = ds(p)
    d = load(r)
    for i in range(1, len(d)):
        y = num(d.iat[i, 0])
        if y and 1990 < y < 2100:
            emit("government_budget_bn_sar", y, num(d.iat[i, 1]), r)
            emit("moh_budget_bn_sar", y, num(d.iat[i, 2]), r)
            emit("moh_budget_share_pct", y, num(d.iat[i, 3]), r)

# ---- births / deliveries
ind("moh_deliveries", "Deliveries in MOH hospitals", "الولادات في مستشفيات وزارة الصحة", "births", "count")
ind("moh_caesarean_deliveries", "Caesarean deliveries in MOH hospitals", "الولادات القيصرية في مستشفيات الوزارة", "births", "count")
ind("live_births", "Live births in hospitals", "المواليد الأحياء في المستشفيات", "births", "count")
ind("live_births_caesarean", "Live births by caesarean section", "المواليد الأحياء بولادة قيصرية", "births", "count")
r = ds("fd34ba29")
d = load(r)
hdr = [rkey(v) for v in d.iloc[0]]
ci = {"total": hdr.index("totaldeliveries"), "cs": [i for i, h in enumerate(hdr) if h.endswith("cs")][0]}
ent = []
for i in range(1, len(d)):
    lab = d.iat[i, len(hdr) - 1]
    for key, iid in (("total", "moh_deliveries"), ("cs", "moh_caesarean_deliveries")):
        ent.append((lab, 2023, num(d.iat[i, ci[key]]), iid))
emit_regional([e for e in ent if e[2] is not None], r, lambda iid: (iid, "moh", "both", "all"))
for p, sec in [("8861d0ef", "total"), ("28bd59a0", "moh"), ("02a3e35a", "other_gov"), ("404e1c5b", "private")]:
    r = ds(p)
    d = load(r)
    hrow = 1 if rkey(d.iat[0, 0]).startswith("typeofdelivery") else 0
    hdr = [rkey(v) for v in d.iloc[hrow]]
    try:
        ccs = [i for i, h in enumerate(hdr) if h in ("cs", "csdelivery")][0]
        ctot = hdr.index("total")
    except (IndexError, ValueError):
        continue
    ent = []
    for i in range(hrow + 1, len(d)):
        lab = d.iat[i, d.shape[1] - 1]
        ent.append((lab, 2024, num(d.iat[i, ctot]), "live_births"))
        ent.append((lab, 2024, num(d.iat[i, ccs]), "live_births_caesarean"))
    emit_regional([e for e in ent if e[2] is not None], r, lambda iid, sec=sec: (iid, sec, "both", "all"))

# ---- (e) insurance (CHI)
ind("chi_insured_private", "Insured individuals in private health insurance (CHI)", "عدد المؤمن لهم في التأمين الصحي الخاص", "insurance", "persons")
ind("chi_subscribers_private", "Subscribers (members) in private health insurance policies (CHI)", "عدد المشتركين في وثائق التأمين الصحي الخاص", "insurance", "persons")
ind("chi_active_policies", "Active private health insurance policies (CHI)", "عدد الوثائق الصحية النشطة", "insurance", "policies")
QMAP = {"q1": 1, "q2": 2, "q3": 3, "q4": 4, "الربعالاول": 1, "الربعالثاني": 2, "الربعالثالث": 3, "الربعالرابع": 4}
MONTH = {"jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6, "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
         "سبتمبر": 9, "اوكتوبر": 10, "أكتوبر": 10}


def period_of(h):
    s = str(h).lower()
    y = re.search(r"(20\d\d)", s)
    if not y:
        return None
    y = int(y.group(1))
    k = rkey(s)
    for q, n in QMAP.items():
        if q in s.replace(" ", "") or q in k:
            return (y, "Q%d" % n, n * 3)
    for m, n in MONTH.items():
        if m in s:
            return (y, "month %02d" % n, n)
    return None


chi_points = {}  # (iid, year, endmonth) -> (value, r, label)
for p in ["3309c6c8", "2f764182", "2db640b9", "16f9368e", "184de75c", "43eacc97", "5dd1f060", "a7232f15",
          "0a9a2cf8", "a839610e", "e5b64ef5", "eaca215e"]:
    r = ds(p)
    d = load(r)
    periods = {c: period_of(d.iat[0, c]) for c in d.columns[1:]}
    if p == "e5b64ef5":
        periods = {1: (2026, "Q1", 3), 2: (2026, "Q2", 6)}
    for i in range(1, len(d)):
        k = rkey(d.iat[i, 0])
        iid = None
        if k.startswith("عددالمؤمنلهم"):
            iid = "chi_insured_private"
        elif k.startswith("عددالمشتركين"):
            iid = "chi_subscribers_private"
        elif k.startswith("عددالوثائقالصحيةالنشطة"):
            iid = "chi_active_policies"
        if not iid:
            continue
        for c, per in periods.items():
            v = num(d.iat[i, c])
            if per and v is not None:
                key = (iid, per[0], per[2])
                if key not in chi_points or r["updated"] > chi_points[key][1]["updated"]:
                    chi_points[key] = (v, r, per[1])
# keep one point per year: the latest month available in that year
best = {}
for (iid, y, m), val in chi_points.items():
    if (iid, y) not in best or m > best[(iid, y)][0]:
        best[(iid, y)] = (m, val)
for (iid, y), (m, (v, r, lab)) in best.items():
    note = f"Stock at end of {lab} {y}" + ("" if m == 12 else " (latest point available for this year; not year-end)")
    emit(iid, y, v, r, sector="private", notes=note)

# nationality / region splits from the CHI breakdown files
NATMAP = {"saudi": "saudi", "nonsaudi": "non_saudi", "سعودي": "saudi", "غيرسعودي": "non_saudi"}
for p, iid, y, lab in [("658cf198", "chi_insured_private", 2024, "Dec 2024"),
                       ("f95d1cd6", "chi_subscribers_private", 2026, "Q2 2026"),
                       ("a7232f15", None, None, None)]:
    if not iid:
        continue
    r = ds(p)
    d = pd.read_csv(r["local_file"], encoding="utf-8-sig", dtype=str)
    cols = {rkey(c): c for c in d.columns}
    vc = [cols[k] for k in cols if k in ("total", "countvalue", "numberofsubscribersinhealthinsurancepolicies")][0]
    nc = cols["nationality"]
    vals = pd.to_numeric(d[vc].str.replace(",", ""), errors="coerce")
    for n, g in vals.groupby(d[nc].map(lambda s: NATMAP.get(rkey(s)))):
        emit(iid, y, g.sum(), r, sector="private", nat=n,
             notes=f"Stock at {lab}; summed from the CHI breakdown file" + ("" if lab.startswith("Dec") else " (not year-end)"))
r = ds("45366345")
d = pd.read_csv(r["local_file"], encoding="utf-8-sig", dtype=str, header=None, skiprows=1)
vals = pd.to_numeric(d[0].str.replace(",", ""), errors="coerce")
reg = d[5]
ent = [(lab, 2024, v, "") for lab, v in vals.groupby(reg).sum().items()]
emit_regional(ent, r, lambda s: ("chi_subscribers_private", "private", "both", "all"), admin=True)
for row in ROWS:
    if row["dataset_id"] == r["dataset_id"]:
        row["notes"] = "Stock at Q1 2024 by region of the insured; summed from the CHI breakdown file (not year-end)"
        row["geography_level"] = "region"  # the file has no national total row
# national subscribers Q1 2024 already come from the KPI comparison files

# ---- (f) SCFHS registered practitioners
FIELDS = {"33beac03": ("medicine", "Medicine and surgery", "الطب البشري"),
          "13b03f49": ("dentistry", "Dentistry and related specialties", "طب الأسنان والتخصصات المساندة"),
          "a8d71cf8": ("pharmacy", "Pharmacists and pharmacy technicians", "الصيادلة وفنيو الصيدلة"),
          "2124bac4": ("therapy_rehabilitation", "Therapy and rehabilitation", "العلاج والتأهيل"),
          "13532ced": ("health_admin_community", "Health administration and community health", "الإدارة الصحية وصحة المجتمع"),
          "b95047b0": ("podiatry", "Podiatric medicine and therapy", "طب وعلاج البودياتري")}
for p, (c, en, ar) in FIELDS.items():
    ind(f"scfhs_practitioners_{c}", f"SCFHS-registered practitioners: {en}", f"الممارسون الصحيون المسجلون في الهيئة: {ar}", "registered_practitioners", "count")
    r = ds(p)
    d = pd.read_csv(r["local_file"], encoding="utf-8-sig", dtype=str)
    cols = {rkey(c2): c2 for c2 in d.columns}
    yc, vc = cols["yearkey"], cols["totalpractitioners"]
    v = pd.to_numeric(d[vc].str.replace(",", ""), errors="coerce")
    for y, s in v.groupby(pd.to_numeric(d[yc], errors="coerce")).sum().items():
        emit(f"scfhs_practitioners_{c}", y, s, r, notes="Sum over professional ranks in the SCFHS growth-rate file; the latest year may be part-year")
ind("scfhs_practitioners_by_field_snapshot", "SCFHS-registered practitioners (all fields)", "الممارسون الصحيون المسجلون (جميع المجالات)", "registered_practitioners", "count")
r = ds("9e9b72c5")
d = pd.read_csv(r["local_file"], encoding="utf-8-sig", dtype=str)
v = pd.to_numeric(d.iloc[:, 4].str.replace(",", ""), errors="coerce")
for n, s in v.groupby(d.iloc[:, 2].map(lambda s: NATMAP.get(rkey(s)))).sum().items():
    emit("scfhs_practitioners_by_field_snapshot", 2025, s, r, nat=n,
         notes="Snapshot published Jan 2026 without a stated reference date; shown as 2025")
emit("scfhs_practitioners_by_field_snapshot", 2025, v.sum(), r, nat="all",
     notes="Snapshot published Jan 2026 without a stated reference date; shown as 2025")

# ================================================================ merge editions
DSMETA = {}
for row in ROWS:
    m = MAN[row["dataset_id"]]
    DSMETA[row["dataset_id"]] = m
groups = collections.defaultdict(list)
for row in ROWS:
    k = (row["indicator_id"], row["geography_level"], row["region_en"], row["year"], row["sector"], row["sex"], row["nationality"])
    groups[k].append(row)
final, conflicts = [], []
for k, lst in groups.items():
    lst.sort(key=lambda x: (x["_updated"], x["dataset_id"]))
    win = lst[-1]
    vals = {round(x["value"], 4) for x in lst}
    if len(vals) > 1:
        lo, hi = min(vals), max(vals)
        rel = (hi - lo) / max(abs(hi), 1e-9)
        if rel > 0.005:
            conflicts.append(dict(key=list(k), values=[(x["dataset_id"][:8], x["value"], x["_updated"][:10]) for x in lst],
                                  chosen=win["dataset_id"][:8], rel_diff=round(rel, 4)))
            win = dict(win)
            others = sorted({x["dataset_id"][:8] for x in lst if round(x["value"], 4) != round(win["value"], 4)})
            win["notes"] = (win["notes"] + "; " if win["notes"] else "") + \
                f"Editions disagree (other value(s) in {', '.join(others)}); newest edition kept"
    srcs = sorted({x["dataset_id"] for x in lst})
    win = dict(win)
    win["_all_sources"] = srcs
    final.append(win)

PUB = {"ministry of health": "Ministry of Health", "council of health insurance": "Council of Health Insurance",
       "saudi commission for health specialties": "Saudi Commission for Health Specialties",
       "saudi red crescent authority": "Saudi Red Crescent Authority", "the saudi health council": "Saudi Health Council"}
FIELDNAMES = ["indicator_id", "indicator_en", "indicator_ar", "theme", "unit", "geography_level", "region_en",
              "region_ar", "year", "sector", "sex", "nationality", "value", "publisher", "dataset_id",
              "dataset_title_en", "source_url", "notes"]


def fmt(v):
    return str(int(v)) if float(v).is_integer() else ("%.4f" % v).rstrip("0").rstrip(".")


final.sort(key=lambda x: (IND[x["indicator_id"]]["theme"], x["indicator_id"], x["geography_level"] != "national",
                          x["region_en"], x["sector"], x["sex"], x["nationality"], x["year"]))
os.makedirs("curated", exist_ok=True)
with open("curated/odp_indicators.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=FIELDNAMES)
    w.writeheader()
    for x in final:
        m = MAN[x["dataset_id"]]
        meta = IND[x["indicator_id"]]
        w.writerow(dict(indicator_id=x["indicator_id"], **meta, geography_level=x["geography_level"],
                        region_en=x["region_en"], region_ar=REG_AR.get(x["region_en"], ""), year=x["year"],
                        sector=x["sector"], sex=x["sex"], nationality=x["nationality"], value=fmt(x["value"]),
                        publisher=PUB.get(m["organization"], m["organization"].title()), dataset_id=x["dataset_id"], dataset_title_en=m["title_en"],
                        source_url=f"https://open.data.gov.sa/en/datasets/view/{x['dataset_id']}", notes=x["notes"]))

# ================================================================ sanity checks
checks = []
by = collections.defaultdict(dict)
for x in final:
    by[(x["indicator_id"], x["sector"], x["sex"], x["nationality"], x["year"])][(x["geography_level"], x["region_en"])] = x["value"]
for (iid, sec, sx, nat, y), g in by.items():
    if IND[iid]["unit"] not in ("count", "persons"):
        continue
    regs = {k[1]: v for k, v in g.items() if k[0] == "region"}
    nat_v = g.get(("national", ""))
    if regs and nat_v is not None:
        s = sum(regs.values())
        if abs(s - nat_v) > max(1, 0.005 * nat_v):
            checks.append(dict(check="regional_sum_vs_national", indicator=iid, sector=sec, sex=sx, nationality=nat, year=y,
                               national=nat_v, regional_sum=s, n_regions=len(regs)))
for x in final:
    if x["value"] < 0:
        checks.append(dict(check="negative", indicator=x["indicator_id"], year=x["year"], value=x["value"]))
    if IND[x["indicator_id"]]["unit"] == "percent" and x["value"] > 100:
        checks.append(dict(check="percent_over_100", indicator=x["indicator_id"], year=x["year"], value=x["value"]))
# sector parts vs total
for (iid, sx, nat, y, geo, reg) in {(x["indicator_id"], x["sex"], x["nationality"], x["year"], x["geography_level"], x["region_en"]) for x in final}:
    if IND[iid]["unit"] != "count":
        continue
    vals = {x["sector"]: x["value"] for x in final if (x["indicator_id"], x["sex"], x["nationality"], x["year"], x["geography_level"], x["region_en"]) == (iid, sx, nat, y, geo, reg)}
    if "total" in vals and all(s in vals for s in ("moh", "other_gov", "private")):
        s = vals["moh"] + vals["other_gov"] + vals["private"]
        if abs(s - vals["total"]) > max(1, 0.005 * vals["total"]):
            checks.append(dict(check="sectors_vs_total", indicator=iid, year=y, total=vals["total"], sector_sum=s))
# nationality parts vs all
for (iid, sec, sx, y, geo, reg) in {(x["indicator_id"], x["sector"], x["sex"], x["year"], x["geography_level"], x["region_en"]) for x in final}:
    vals = {x["nationality"]: x["value"] for x in final if (x["indicator_id"], x["sector"], x["sex"], x["year"], x["geography_level"], x["region_en"]) == (iid, sec, sx, y, geo, reg)}
    if {"all", "saudi", "non_saudi"} <= set(vals):
        s = vals["saudi"] + vals["non_saudi"]
        if abs(s - vals["all"]) > max(1, 0.005 * vals["all"]):
            checks.append(dict(check="nationality_vs_all", indicator=iid, sector=sec, year=y, geo=geo, region=reg, all=vals["all"], parts=s))
# year-on-year jumps (possible unit or definition changes)
series = collections.defaultdict(list)
for x in final:
    series[(x["indicator_id"], x["geography_level"], x["region_en"], x["sector"], x["sex"], x["nationality"])].append((x["year"], x["value"]))
for k, pts in series.items():
    pts.sort()
    for (y0, v0), (y1, v1) in zip(pts, pts[1:]):
        if v0 >= 100 and v1 >= 0 and (v1 > 2.5 * v0 or v1 < v0 / 2.5) and k[0].split("_")[0] not in ("notifiable", "hajj", "leprosy", "visceral"):
            checks.append(dict(check="jump", series=list(k), years=[y0, y1], values=[v0, v1]))

summary = dict(rows=len(final), indicators=len({x["indicator_id"] for x in final}),
               years=[min(x["year"] for x in final), max(x["year"] for x in final)],
               regions=sorted({x["region_en"] for x in final if x["region_en"]}))
json.dump(dict(summary=summary, conflicts=conflicts, checks=checks, incomplete_regions=INCOMPLETE,
               indicators={i: dict(**IND[i],
                                   years=sorted({x["year"] for x in final if x["indicator_id"] == i}),
                                   regions=sorted({x["region_en"] for x in final if x["indicator_id"] == i and x["region_en"]}),
                                   sectors=sorted({x["sector"] for x in final if x["indicator_id"] == i}),
                                   breakdowns=sorted({f"{x['sex']}/{x['nationality']}" for x in final if x["indicator_id"] == i}),
                                   rows=sum(1 for x in final if x["indicator_id"] == i),
                                   sources=sorted({s for x in final if x["indicator_id"] == i for s in x["_all_sources"]}))
                           for i in sorted({x["indicator_id"] for x in final})}),
          open("curated/_build_log.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(json.dumps(summary, ensure_ascii=False))
print("conflicts:", len(conflicts), "checks:", len(checks))
