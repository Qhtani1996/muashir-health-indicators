// Ask Mu'ashir: search over the site's own indicators, in Arabic and English.
//
// Runs entirely in the browser on data/readings.json. It never writes a sentence or a number of its
// own: it works out which indicator and place a question is about, and shows the reading that
// pipeline/readings.py prepared for them. When a word is not understood, or a figure does not exist for
// the place, year or sector asked about, it says so.
//
// createSearch(data).answer(question) does the matching and has no page dependencies, so it can be tested with Node.
// askBox({...}) draws the search box.

// ---- text ----
const ARABIC = /[\u0600-\u06FF]/;

export function normalise(s) {
  return String(s).toLowerCase()
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[\u064B-\u065F\u0670\u0640\u200E\u200F]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/(\d),(?=\d{3})/g, "$1").replace(/['’`]s\b/g, "").replace(/['’`]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function bare(w) {              // without the Arabic article
  const m = w.match(/^(?:وال|بال|فال|كال|لل|ال)(.{2,})$/);
  return m ? m[1] : w;
}

function stem(w) {
  if (ARABIC.test(w)) {
    const m = bare(w).match(/^(.{3,}?)(?:يه|ات|ون|ين|ه|ي)$/);
    return m ? m[1] : bare(w);
  }
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  return w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
}

// Edit distance with swaps, given up on once it passes max.
function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before = [], prev = Array.from({length: b.length + 1}, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    if (Math.min(...row) > max) return max + 1;
    before = prev; prev = row;
  }
  return prev[b.length];
}

// ---- matching ----
export function createSearch(data) {
  const levels = [w => w, bare, stem];
  const maps = levels.map(() => new Map());      // phrase -> {type, id}; earlier levels are stricter
  let longest = 1;
  const add = (term, type, id, city) => {
    const words = normalise(term).split(" ").filter(Boolean);
    if (!words.length) return;
    longest = Math.max(longest, words.length);
    levels.forEach((f, i) => { const k = words.map(f).join(" "); if (!maps[i].has(k)) maps[i].set(k, {type, id, city}); });
  };
  const t = data.terms;
  for (const [id, terms] of Object.entries(t.concepts)) terms.forEach(x => add(x, "concept", id));
  for (const [id, m] of Object.entries(t.missing)) m.terms.forEach(x => add(x, "missing", id));
  for (const [id, n] of [...Object.entries(data.countries), ...Object.entries(data.regions)]) { add(n.en, "place", id); add(n.ar, "place", id); }
  for (const [id, terms] of Object.entries(t.places)) terms.forEach(x => add(x, "place", id));
  for (const [id, cities] of Object.entries(t.cities)) cities.forEach(c => c.forEach(x => add(x, "place", id, {en: c[0], ar: c[1]})));
  for (const [id, terms] of Object.entries(t.words)) terms.forEach(x => add(x, "word", id));
  t.stop.forEach(x => add(x, "stop", ""));

  function lookup(words) {
    for (let i = 0; i < maps.length; i++) {
      const hit = maps[i].get(words.map(levels[i]).join(" "));
      if (hit) return hit;
    }
    // one-letter Arabic prefixes (and, in, for): only when what is left is a known word
    if (ARABIC.test(words[0]) && /^[وبلف]/.test(words[0]) && words[0].length > 3) {
      const rest = [words[0].slice(1), ...words.slice(1)];
      for (let i = 0; i < maps.length; i++) {
        const hit = maps[i].get(rest.map(levels[i]).join(" "));
        if (hit) return hit;
      }
    }
    return null;
  }

  function read(text) {
    const words = normalise(text).split(" ").filter(Boolean);
    const found = [], unknown = [];
    for (let i = 0; i < words.length;) {
      let hit = null, n = Math.min(longest, words.length - i);
      for (; n > 0; n--) if ((hit = lookup(words.slice(i, i + n)))) break;
      if (hit) { found.push({...hit, text: words.slice(i, i + n).join(" ")}); i += n; }
      else { unknown.push(words[i]); i++; }
    }
    return {found, unknown};
  }

  // What each indicator is about: the ideas in its English and Arabic names, plus its tags.
  // Words in a name that no list knows (a rare disease, say) become searchable as they are.
  const docs = Object.entries(data.indicators).map(([id, ind]) => {
    const about = new Set(ind.tags ?? []), own = new Set();
    for (const text of [ind.name.en, ind.name.ar, ind.short.en, ind.short.ar]) {
      const r = read(text);
      r.found.filter(f => f.type === "concept").forEach(f => about.add(f.id));
      r.unknown.filter(w => !/^\d+$/.test(w)).forEach(w => own.add(w));
    }
    return {id, ind, about, own, names: new Set([ind.name.en, ind.name.ar, ind.short.en, ind.short.ar].map(normalise))};
  });
  for (const d of docs) for (const w of d.own) { if (!lookup([w])) add(w, "own", stem(w)); d.about.add("=" + stem(w)); }
  const vocabulary = [...maps[0]].filter(([k, v]) => !k.includes(" ") && k.length >= 4 && v.type !== "stop");
  const df = new Map();
  for (const d of docs) for (const a of d.about) df.set(a, (df.get(a) ?? 0) + 1);
  const weight = c => 1 + Math.log(docs.length / (df.get(c) ?? docs.length)) / Math.log(docs.length);

  const nearest = w => {
    if (w.length < 4 || /\d/.test(w)) return null;
    const max = w.length >= 8 ? 2 : 1;
    let best = null;
    for (const [k, v] of vocabulary) {
      const d = distance(bare(w), bare(k), max);
      if (d <= max && (!best || d < best.d)) best = {d, k, v};
    }
    return best;
  };

  function understand(question) {
    const {found, unknown} = read(question);
    const q = {question, lang: ARABIC.test(question) ? "ar" : "en", about: [], missing: [], places: [], cities: [], words: new Set(), year: null, unknown: [], corrected: []};
    const take = f => {
      if (f.type === "concept") q.about.push(f.id);
      else if (f.type === "own") q.about.push("=" + f.id);
      else if (f.type === "missing") q.missing.push(f.id);
      else if (f.type === "place") { q.places.push(f.id); if (f.city) q.cities.push({city: f.city, region: f.id}); }
      else if (f.type === "word") q.words.add(f.id);
    };
    found.forEach(take);
    for (const w of unknown) {
      if (/^(19|20)\d\d$/.test(w)) { q.year = +w; continue; }
      if (/^\d+$/.test(w)) continue;
      const near = nearest(w);
      if (near) { take(near.v); q.corrected.push([w, near.k]); } else q.unknown.push(w);
    }
    for (const k of ["about", "missing", "places"]) q[k] = [...new Set(q[k])];
    // "Saudi" next to a region or another country's name adds nothing when a region is named
    if (q.places.some(p => data.regions[p])) q.places = q.places.filter(p => p !== "SAU");
    return q;
  }

  const has = (d, place) => !!d.ind.readings[place];
  const regionsOf = d => Object.keys(d.ind.readings).filter(p => data.regions[p]);
  const sectorAsked = q => ["private", "moh"].find(s => q.words.has(s)) ?? (q.words.has("government") ? "government" : null);

  function rank(q, about = q.about) {
    const places = q.places.length ? q.places : ["SAU"];
    const sector = sectorAsked(q);
    const typed = normalise(q.question);
    return docs.map(d => {
      if (d.names.has(typed)) return {d, hits: about.length, s: 1000};      // an indicator's own name, typed or picked from the list
      const hits = about.filter(c => d.about.has(c));
      if (!hits.length) return null;
      let s = hits.reduce((a, c) => a + 10 * weight(c), 0) + (d.ind.boost ?? 0);
      s -= Math.min(4, 0.5 * [...d.about].filter(c => !about.includes(c)).length);
      s += 6 * places.filter(p => has(d, p)).length / places.length;
      if (q.words.has("region") && !q.places.length && regionsOf(d).length > 5) s += 6;
      if (q.words.has("gcc") && d.ind.kind === "country") s += 8;
      if (q.words.has("rate") && /per |%/.test(d.ind.unit.en)) s += 3;
      if (sector && d.ind.kind === "saudi" && Object.values(d.ind.readings).some(r => r[sector === "government" ? "moh" : sector])) s += 3;
      if ((q.words.has("female") || q.words.has("male")) && Object.values(d.ind.readings).some(r => r.by_sex)) s += 3;
      return {d, hits: hits.length, s};
    }).filter(Boolean).sort((a, b) => b.hits - a.hits || b.s - a.s);
  }

  // The readings to show for one indicator and place: [{sector, reading}]
  function readingsFor(d, place, q) {
    const r = d.ind.readings[place];
    if (!r) return [];
    if (d.ind.kind !== "saudi") return [{sector: null, reading: r}];
    const asked = sectorAsked(q);
    if (asked === "government") {
      const g = ["moh", "other_gov"].filter(s => r[s]);
      if (g.length) return g.map(s => ({sector: s, reading: r[s]}));
    }
    if (asked && r[asked]) return [{sector: asked, reading: r[asked]}];
    // asked "by region": prefer the sectors that have regional figures, whose readings give the spread
    const split = q.words.has("region") && place === "SAU" && Object.keys(r).filter(s => regionsOf(d).some(p => d.ind.readings[p][s]));
    if (split && split.length && !split.includes("total")) return split.map(s => ({sector: s, reading: r[s]}));
    if (r.total) return [{sector: "total", reading: r.total}];
    return Object.entries(r).map(([sector, reading]) => ({sector, reading}));
  }

  function card(d, place, q) {
    const items = readingsFor(d, place, q);
    const first = items[0].reading, c = {id: d.id, place, items, notices: []};
    const asked = sectorAsked(q);
    if (asked && d.ind.kind === "country") c.notices.push({key: "allSectors"});
    else if (asked && d.ind.kind === "saudi" && !items.some(i => i.sector === asked || (asked === "government" && i.sector !== "total" && i.sector !== "private")))
      c.notices.push({key: "noSector", sector: asked === "government" ? "moh" : asked});
    if (!asked && items.length > 1) c.notices.push({key: "noTotal"});
    if (data.regions[place] && !asked && items[0].sector !== "total") {   // say which sectors other regions have and this one lacks
      const gap = [...new Set(regionsOf(d).flatMap(p => Object.keys(d.ind.readings[p])))].filter(s => !d.ind.readings[place][s]);
      gap.forEach(s => c.notices.push({key: "gap", sector: s, place}));
    }
    if (q.year && q.year !== first.year) {
      const found = items.map(i => ({sector: i.sector, point: i.reading.series.find(p => p[0] === q.year)})).filter(x => x.point);
      if (found.length) c.year = {year: q.year, values: found.map(x => ({sector: x.sector, value: x.point[1]}))};
      else c.notices.push({key: "noYear", year: q.year, from: first.series[0][0], to: first.series.at(-1)[0]});
    }
    if (q.words.has("female") || q.words.has("male")) {
      if (first.by_sex) c.sex = first.by_sex; else c.notices.push({key: "noSex"});
    }
    const regional = regionsOf(d).length > 5 && (data.regions[place] || q.words.has("region"));
    c.chart = d.ind.kind === "country" && (q.words.has("gcc") || (q.places.length > 1 && q.places.every(p => data.gcc.includes(p)))) ? "gcc" : regional ? "regions" : "trend";
    return c;
  }

  // status: ok, near (closest we have), place (a place and no subject), regions (which region?), none
  function answer(question) {
    const q = understand(question);
    const out = {q, status: "none", notices: [...q.corrected.map(([from, to]) => ({key: "corrected", from, to})), ...q.cities.map(c => ({key: "city", ...c}))], cards: [], others: []};
    const named = docs.some(d => d.names.has(normalise(question)));
    if (named) { q.missing = []; q.unknown = []; q.places = []; for (const w of ["region", "private", "moh", "government"]) q.words.delete(w); }
    if (!named && !q.about.length && !q.missing.length) {
      if (q.unknown.length) { out.notices.push({key: "unknown", words: q.unknown}); return out; }
      if (q.places.length) {
        out.status = "place";
        out.place = q.places[0];
        out.others = docs.filter(d => has(d, out.place)).sort((a, b) => (b.ind.boost ?? 0) - (a.ind.boost ?? 0)).slice(0, 12)
          .map(d => ({id: d.id, place: out.place}));
        return out;
      }
      if (q.words.has("region")) out.status = "regions";
      return out;
    }
    if (q.missing.length) {
      // a known topic we hold no figures for: say so, then offer the nearest indicator
      const m = t.missing[q.missing[0]];
      out.status = "near";
      out.notices.push({key: "missing", name: m.name, why: m.why ?? null, hasNear: !!(m.near ?? []).length});
      const wanted = q.places.length ? q.places[0] : "SAU";
      const near = (m.near ?? []).map(id => docs.find(d => d.id === id)).filter(Boolean);
      if (!near.length) { out.status = "none"; return out; }
      const place = has(near[0], wanted) ? wanted : "SAU";
      if (place !== wanted) out.notices.push({key: "noPlace", place: wanted, shown: place});
      out.cards = [card(near[0], place, q)];
      out.others = near.slice(1).map(d => ({id: d.id, place: has(d, wanted) ? wanted : "SAU"}));
      return out;
    }
    const ranked = rank(q);
    if (!ranked.length) { out.notices.push({key: "unknown", words: q.unknown.length ? q.unknown : [question]}); return out; }
    const top = ranked[0];
    const partial = top.hits < q.about.length || q.unknown.length > 0;
    out.status = partial ? "near" : "ok";
    if (q.unknown.length) out.notices.push({key: "unknown", words: q.unknown, close: true});
    else if (partial) out.notices.push({key: "partial"});
    const wanted = q.places.length ? q.places : ["SAU"];
    const shown = [];
    for (const p of wanted.slice(0, 4)) {
      if (has(top.d, p)) shown.push(p);
      else {
        out.status = "near";
        out.notices.push({key: "noPlace", place: p, shown: has(top.d, "SAU") ? "SAU" : null});
        if (has(top.d, "SAU") && !wanted.includes("SAU")) shown.push("SAU");
      }
    }
    if (q.words.has("gcc") && top.d.ind.kind !== "country") out.notices.push({key: "noGcc"});
    out.cards = [...new Set(shown)].map(p => card(top.d, p, q));
    out.others = ranked.slice(1).filter(r => r.hits === top.hits).slice(0, 5)
      .map(r => ({id: r.d.id, place: wanted.find(p => has(r.d, p)) ?? "SAU"})).filter(o => data.indicators[o.id].readings[o.place]);
    return out;
  }

  function suggest(text, lang) {
    const words = normalise(text).split(" ").filter(Boolean).map(bare);
    if (!words.length) return [];
    const seen = new Set();
    return docs.map(d => {
      const name = normalise(d.ind.short[lang]).split(" ").map(bare);
      const n = words.filter(w => name.some(x => x.startsWith(w))).length;
      return {d, n, s: n * 10 + (d.ind.boost ?? 0)};
    }).filter(x => x.n === words.length).sort((a, b) => b.s - a.s)
      .map(x => x.d.ind.short[lang]).filter(x => !seen.has(x) && seen.add(x)).slice(0, 6);
  }

  return {understand, answer, suggest};
}

// ---- words on the page ----
const UI = {
  en: {
    title: "Ask Mu'ashir", label: "Ask a question about health in Saudi Arabia", placeholder: "Try: doctors in Asir",
    button: "Search", examples: ["Life expectancy", "Hospital beds by region", "Doctors in Riyadh", "Road deaths in the Gulf", "وفيات الأطفال"], try: "Try",
    foot: "Answers come only from Mu'ashir's own indicators. Nothing is generated or guessed.",
    loading: "Loading the indicators…", failed: "The indicators could not be loaded. Please reload the page and try again.",
    none: "We don't have an answer for this.", noneHelp: "Try a topic such as hospitals, nurses, vaccination, dengue or life expectancy, or",
    browse: "browse all indicators", source: "Source", open: "See the full chart", others: "Also on Mu'ashir",
    pick: "Which region?", placeTitle: p => `What we have for ${p}`,
    corrected: n => `Showing results for “${n.to}” instead of “${n.from}”.`,
    unknown: n => n.close ? `We found nothing about “${n.words.join(" ")}”. This is the closest indicator we have.` : `We found nothing about “${n.words.join(" ")}”.`,
    partial: () => "No indicator matches the whole question. This is the closest one we have.",
    missing: (n, l) => `We don't have figures for ${n.name[l]}.` + (n.hasNear ? " This is the closest indicator we have." + (n.why ? " " + n.why[l] : "") : ""),
    city: (n, l, name) => `${n.city.en} is in ${name(n.region)}. We only have figures by region.`,
    gap: (n, l, name, sector) => `The source has no ${sector(n.sector)} figure for ${name(n.place)}, so this is not the full picture.`,
    noPlace: (n, l, name) => `We don't have this for ${name(n.place)}.` + (n.shown ? ` This is the figure for ${name(n.shown)}.` : ""),
    noGcc: () => "This series covers Saudi Arabia only, so it can't be compared with other Gulf countries.",
    allSectors: () => "This indicator covers all sectors together.",
    noSector: (n, l, name, sector) => `There is no separate figure for: ${sector(n.sector)}.`,
    noTotal: () => "The source gives regional figures by sector only, not a total for all sectors.",
    noYear: n => `There is no figure for ${n.year}. The data runs from ${n.from} to ${n.to}.`,
    noSex: () => "This figure covers women and men together.",
    yearIs: y => `In ${y}`, female: "Women and girls", male: "Men and boys", byRegion: "By region", gcc: "GCC countries", trend: "Over time", note: "Note",
  },
  ar: {
    title: "اسأل مؤشر", label: "اسأل عن الصحة في السعودية", placeholder: "مثال: أطباء عسير",
    button: "بحث", examples: ["متوسط العمر المتوقع", "أسرّة المستشفيات حسب المنطقة", "أطباء الرياض", "وفيات الطرق في الخليج", "التطعيمات"], try: "جرّب",
    foot: "الإجابات من مؤشرات «مؤشر» نفسها فقط، دون أي أرقام مولّدة أو مخمّنة.",
    loading: "جارٍ تحميل المؤشرات…", failed: "تعذّر تحميل المؤشرات. أعد تحميل الصفحة وحاول مرة أخرى.",
    none: "لا تتوفر لدينا إجابة عن هذا السؤال.", noneHelp: "جرّب موضوعًا مثل المستشفيات أو التمريض أو التطعيمات أو حمى الضنك أو متوسط العمر، أو",
    browse: "تصفّح جميع المؤشرات", source: "المصدر", open: "عرض الرسم كاملًا", others: "مؤشرات أخرى ذات صلة",
    pick: "أي منطقة؟", placeTitle: p => `ما يتوفر لدينا عن ${p}`,
    corrected: n => `نعرض نتائج «${n.to}» بدلًا من «${n.from}».`,
    unknown: n => n.close ? `لم نجد شيئًا عن «${n.words.join(" ")}». هذا أقرب مؤشر متوفر لدينا.` : `لم نجد شيئًا عن «${n.words.join(" ")}».`,
    partial: () => "لا يوجد مؤشر يطابق السؤال كاملًا. هذا أقرب مؤشر متوفر لدينا.",
    missing: (n, l) => `لا تتوفر لدينا أرقام عن ${n.name[l]}.` + (n.hasNear ? " هذا أقرب مؤشر متوفر لدينا." + (n.why ? " " + n.why[l] : "") : ""),
    city: (n, l, name) => `تتبع ${n.city.ar} ${name(n.region)}، والأرقام لدينا على مستوى المناطق فقط.`,
    gap: (n, l, name, sector) => `لا يتضمن المصدر رقم «${sector(n.sector)}» في ${name(n.place)}، ولذلك فالصورة غير مكتملة.`,
    noPlace: (n, l, name) => `لا يتوفر لدينا هذا المؤشر عن ${name(n.place)}.` + (n.shown ? ` هذا الرقم يخص ${name(n.shown)}.` : ""),
    noGcc: () => "تغطي هذه السلسلة السعودية فقط، ولا يمكن مقارنتها بدول الخليج الأخرى.",
    allSectors: () => "يشمل هذا المؤشر جميع القطاعات معًا.",
    noSector: (n, l, name, sector) => `لا يتوفر رقم منفصل عن: ${sector(n.sector)}.`,
    noTotal: () => "ينشر المصدر أرقام المناطق حسب القطاع فقط، دون مجموع لكل القطاعات.",
    noYear: n => `لا يتوفر رقم لعام ${n.year}. تمتد البيانات من ${n.from} إلى ${n.to}.`,
    noSex: () => "يشمل هذا الرقم النساء والرجال معًا.",
    yearIs: y => `في عام ${y}`, female: "الإناث", male: "الذكور", byRegion: "حسب المنطقة", gcc: "دول مجلس التعاون", trend: "عبر السنوات", note: "ملاحظة",
  }
};

function el(tag, attrs = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (v != null && v !== false) n.setAttribute(k, v === true ? "" : v);
  }
  n.append(...children.flat().filter(c => c != null && c !== false));
  return n;
}

const show = (v, d) => v.toLocaleString("en-US", {minimumFractionDigits: d, maximumFractionDigits: d});
const digits = v => { const a = Math.abs(v); return a >= 100 || Number.isInteger(v) ? 0 : a >= 1 ? 1 : 2; };

// ---- the search box ----
// load: () => Promise of readings.json; base: path to the site root ("" or "../").
export function askBox({load, base = "", lang = document.documentElement.lang}) {
  const page = String(lang).startsWith("ar") ? "ar" : "en", ui = UI[page];
  let ready = null;
  const engine = () => (ready ??= load().then(data => ({data, search: createSearch(data)})).catch(e => { ready = null; throw e; }));

  const input = el("input", {type: "search", id: "mu-ask-input", placeholder: ui.placeholder, autocomplete: "off", dir: "auto", enterkeyhint: "search",
    role: "combobox", "aria-expanded": "false", "aria-controls": "mu-ask-list", "aria-autocomplete": "list"});
  const list = el("div", {id: "mu-ask-list", class: "mu-ask-list", role: "listbox", "aria-label": ui.label, hidden: true});
  const result = el("div", {class: "mu-ask-result", "aria-live": "polite"});
  const form = el("form", {class: "mu-ask-form", role: "search", onsubmit: e => { e.preventDefault(); ask(input.value); }},
    el("div", {class: "mu-ask-field"}, input, list), el("button", {type: "submit", class: "mu-btn mu-btn-sand"}, ui.button));
  const root = el("section", {class: "mu-ask", dir: page === "ar" ? "rtl" : "ltr"},
    el("label", {class: "mu-ask-title", for: "mu-ask-input"}, ui.title, el("span", {}, ui.label)),
    form,
    el("div", {class: "mu-ask-examples"}, el("span", {}, ui.try), ui.examples.map(x => el("button", {type: "button", dir: "auto", onclick: () => ask(x)}, x))),
    result, el("p", {class: "mu-ask-foot"}, ui.foot));

  // suggestions while typing
  let active = -1;
  const close = () => { list.hidden = true; active = -1; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); };
  const mark = () => {
    [...list.children].forEach((o, i) => o.setAttribute("aria-selected", i === active));
    if (active >= 0) input.setAttribute("aria-activedescendant", list.children[active].id); else input.removeAttribute("aria-activedescendant");
  };
  input.addEventListener("focus", () => engine().catch(() => {}), {once: true});
  input.addEventListener("input", async () => {
    const typed = input.value;
    const {search} = await engine().catch(() => ({}));
    if (!search || typed !== input.value) return;
    const found = typed.trim().length > 1 ? search.suggest(typed, ARABIC.test(typed) ? "ar" : "en") : [];
    active = -1;
    list.replaceChildren(...found.map((s, i) => el("div", {role: "option", id: `mu-ask-${i}`, "aria-selected": "false", dir: "auto", onmousedown: e => { e.preventDefault(); ask(s); }}, s)));
    list.hidden = !found.length;
    input.setAttribute("aria-expanded", String(!!found.length));
  });
  input.addEventListener("keydown", e => {
    if (e.key === "Escape") return close();
    if (list.hidden || !["ArrowDown", "ArrowUp", "Enter"].includes(e.key)) return;
    if (e.key === "Enter") { if (active >= 0) { e.preventDefault(); ask(list.children[active].textContent); } return; }
    e.preventDefault();
    const n = list.children.length;
    active = e.key === "ArrowDown" ? (active + 1) % n : (active - 1 + n) % n;
    mark();
  });
  input.addEventListener("blur", close);

  let turn = 0;
  async function ask(question, {remember = true} = {}) {
    question = question.trim();
    close();
    if (!question) return;
    input.value = question;
    const mine = ++turn;
    result.replaceChildren(el("p", {class: "mu-ask-note"}, ui.loading));
    let e;
    try { e = await engine(); } catch { if (mine === turn) result.replaceChildren(el("p", {class: "mu-ask-note"}, ui.failed)); return; }
    if (mine !== turn) return;
    root.classList.add("mu-ask-answered");
    result.replaceChildren(draw(e.data, e.search.answer(question)));
    if (remember) {
      const url = new URL(location.href);
      url.searchParams.set("ask", question);
      history.replaceState(history.state, "", url);
    }
  }

  function draw(data, a) {
    const lang = a.q.lang, w = UI[lang];
    const place = p => (data.countries[p] ?? data.regions[p])[lang];
    const region = p => !data.regions[p] ? place(p) : lang === "ar" ? (place(p).startsWith("المنطقة") ? place(p) : `منطقة ${place(p)}`) : p === "Eastern Province" ? `the ${p}` : `${p} region`;
    const sector = s => data.sectors[s][lang];
    const link = (id, p) => {
      const ind = data.indicators[id];
      return base + ind.page + (ind.kind === "saudi" ? `?indicator=${id}${data.regions[p] ? `&region=${encodeURIComponent(p)}` : ""}` : "");
    };
    const row = o => el("a", {class: "mu-ask-other", href: link(o.id, o.place)}, el("b", {}, data.indicators[o.id].short[lang]), el("span", {}, headlineOf(o)));
    const headlineOf = o => {
      const ind = data.indicators[o.id], r = ind.readings[o.place];
      const [s, x] = ind.kind === "saudi" ? (r.total ? ["total", r.total] : Object.entries(r)[0]) : [null, r];
      const unit = ind.unit[lang];
      return `${place(o.place)}${s && s !== "total" ? `${lang === "ar" ? "،" : ","} ${sector(s)}` : ""}: ${show(x.value, ind.kind === "saudi" ? digits(x.value) : ind.decimals)}${unit.startsWith("%") ? unit : unit ? " " + unit : ""} (${x.year})`;
    };
    const box = el("div", {class: "mu-ask-answer", dir: lang === "ar" ? "rtl" : "ltr", lang});
    if (a.status === "none") box.append(el("p", {class: "mu-ask-lead"}, w.none));
    for (const n of a.notices) box.append(el("p", {class: "mu-ask-note"}, w[n.key](n, lang, region, sector)));
    if (a.status === "none") box.append(el("p", {}, w.noneHelp + " ", el("a", {href: base + "indicators/index.html"}, w.browse), "."));
    if (a.status === "regions") box.append(el("p", {class: "mu-ask-lead"}, w.pick),
      el("div", {class: "mu-ask-examples"}, Object.values(data.regions).map(r => el("button", {type: "button", onclick: () => ask(r[lang])}, r[lang]))));
    if (a.status === "place") box.append(el("p", {class: "mu-ask-lead"}, w.placeTitle(place(a.place))));

    for (const c of a.cards) {
      const ind = data.indicators[c.id];
      const art = el("article", {class: "mu-ask-card"});
      const text = el("div", {class: "mu-ask-text"}, el("h3", {}, `${ind.short[lang]}, ${place(c.place)}`.replace(", ", lang === "ar" ? "، " : ", ")));
      for (const {sector: s, reading} of c.items) {
        if (c.items.length > 1) text.append(el("h4", {}, sector(s)));
        text.append(el("p", {class: "mu-ask-reading"}, reading.text[lang]));
      }
      const unit = ind.unit[lang], withUnit = (v, d) => show(v, d) + (unit.startsWith("%") ? unit : unit ? " " + unit : "");
      if (c.year) text.append(el("p", {class: "mu-ask-extra"}, `${w.yearIs(c.year.year)}: ` + c.year.values.map(v =>
        (c.year.values.length > 1 ? sector(v.sector) + " " : "") + withUnit(v.value, ind.kind === "saudi" ? digits(v.value) : ind.decimals)).join(lang === "ar" ? "، " : ", ")));
      if (c.sex) text.append(el("p", {class: "mu-ask-extra"}, ["female", "male"].filter(s => c.sex[s] != null).map(s => `${w[s]}: ${withUnit(c.sex[s], ind.decimals)}`).join(lang === "ar" ? "، " : ", ") + ` (${c.items[0].reading.year})`));
      for (const n of c.notices) text.append(el("p", {class: "mu-ask-note"}, w[n.key](n, lang, region, sector)));
      if (ind.note) text.append(el("p", {class: "mu-ask-note"}, `${w.note}: ${ind.note[lang]}`));
      const src = data.sources[c.items[0].reading.source];
      text.append(el("p", {class: "mu-ask-source"}, `${w.source}: ${src ? src[lang] : c.items[0].reading.source}. `, el("a", {href: link(c.id, c.place)}, w.open)));
      art.append(text);
      const chart = drawChart(data, c, lang, w, place, sector);
      if (chart) art.append(chart);
      box.append(art);
    }
    if (a.others.length) box.append(a.status === "place" ? "" : el("h4", {class: "mu-ask-others-title"}, w.others), el("div", {class: "mu-ask-others"}, a.others.map(row)));
    return box;
  }

  // Small charts drawn here rather than with Plot, so the box works before (or without) the chart library.
  function drawChart(data, c, lang, w, place, sector) {
    const ind = data.indicators[c.id], {sector: s, reading} = c.items[0], unit = ind.unit[lang];
    const named = x => (x && x !== "total" ? `, ${sector(x)}` : "");
    const figure = (title, chart) => el("figure", {class: "mu-ask-chart"}, el("figcaption", {}, lang === "ar" ? title.replaceAll(", ", "، ") : title), chart);
    if (c.chart === "trend") {
      if (reading.series.length < 3) return null;
      const d = ind.kind === "saudi" ? digits(reading.series.at(-1)[1]) : ind.decimals;
      return figure(`${w.trend}${named(s)}${unit ? ` (${unit})` : ""}`, trendLine(reading.series, d));
    }
    const gcc = c.chart === "gcc", keys = gcc ? data.gcc : Object.keys(data.regions);
    const get = p => { const r = ind.readings[p]; return !r ? null : ind.kind === "saudi" ? r[s] : r; };
    let bars = keys.map(p => ({p, r: get(p)})).filter(x => x.r);
    if (!bars.length) return null;
    const year = gcc ? reading.year : Math.max(...bars.map(x => x.r.year));
    bars = bars.filter(x => x.r.year === year);
    const useRate = !gcc && bars.every(x => x.r.rate != null);
    const rows = bars.map(x => ({name: place(x.p), value: useRate ? x.r.rate : x.r.value, focus: x.p === c.place})).sort((a, b) => b.value - a.value);
    const max = Math.max(...rows.map(r => r.value)) || 1, u = useRate ? ind.rate_unit[lang] : unit;
    return figure(`${gcc ? w.gcc : w.byRegion}, ${year}${named(s)}${u ? ` (${u})` : ""}`,
      el("ul", {class: "mu-ask-bars"}, rows.map(r => el("li", {class: r.focus ? "is-focus" : null}, el("span", {}, r.name),
        el("i", {style: `--w:${(r.value / max * 100).toFixed(1)}%`}), el("b", {}, show(r.value, gcc ? ind.decimals : digits(r.value)))))));
  }

  function trendLine(series, d) {
    const W = 420, H = 180, L = 8, R = 8, T = 24, B = 24;
    const ys = series.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.08 || 1;
    const [x0, x1] = [series[0][0], series.at(-1)[0]];
    const x = y => L + (y - x0) / (x1 - x0) * (W - L - R), y = v => H - B - (v - lo + pad) / (hi - lo + 2 * pad) * (H - T - B);
    const NS = "http://www.w3.org/2000/svg";
    const svg = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; return n; };
    const root = svg("svg", {viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${x0}: ${show(series[0][1], d)}, ${x1}: ${show(series.at(-1)[1], d)}`});
    root.append(svg("line", {x1: L, x2: W - R, y1: H - B, y2: H - B, stroke: "#e6dfcf"}),
      svg("path", {d: "M" + series.map(p => `${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join("L"), fill: "none", stroke: "#0b7a55", "stroke-width": 2.5, "stroke-linejoin": "round"}));
    for (const [year, v] of series) {
      const dot = svg("circle", {cx: x(year), cy: y(v), r: year === x0 || year === x1 ? 4 : 7, fill: year === x0 || year === x1 ? "#0b7a55" : "transparent"});
      dot.append(svg("title", {}, `${year}: ${show(v, d)}`));
      root.append(dot);
    }
    for (const [i, anchor] of [[0, "start"], [series.length - 1, "end"]]) {
      const [year, v] = series[i];
      root.append(svg("text", {x: x(year), y: y(v) - 10, "text-anchor": anchor, "font-size": 14, "font-weight": 700, fill: "#0e3b2e"}, show(v, d)),
        svg("text", {x: x(year), y: H - 6, "text-anchor": anchor, "font-size": 12, fill: "#5f6b66"}, year));
    }
    return root;
  }

  // ?ask=... makes an answer shareable (Quarto's own search already uses ?q=)
  const asked = new URLSearchParams(location.search).get("ask");
  if (asked) ask(asked, {remember: false});
  return root;
}
