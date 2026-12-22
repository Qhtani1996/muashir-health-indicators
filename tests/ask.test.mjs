// Search tests, run by tests/test_readings.py: node tests/ask.test.mjs <ask.js as .mjs> <readings.json>
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";

const {createSearch} = await import(pathToFileURL(process.argv[2]));
const data = JSON.parse(readFileSync(process.argv[3], "utf8"));
const search = createSearch(data);
const top = q => { const a = search.answer(q), c = a.cards[0]; return [a.status, c?.id, c?.place]; };
const notices = q => { const a = search.answer(q); return [...a.notices, ...a.cards.flatMap(c => c.notices)].map(n => n.key); };

// the same question in both languages gives the same answer
for (const [en, ar, want] of [
  ["life expectancy", "متوسط العمر المتوقع", ["ok", "life_expectancy", "SAU"]],
  ["doctors in Riyadh", "أطباء الرياض", ["ok", "workforce_physicians", "Riyadh"]],
  ["hospitals in Abha", "المستشفيات في أبها", ["ok", "hospitals", "Asir"]],
  ["child mortality", "وفيات الأطفال", ["ok", "under5_mortality", "SAU"]],
  ["dengue", "حمى الضنك", ["ok", "notifiable_dengue_fever_cases", "SAU"]],
  ["doctors in the UAE", "أطباء الإمارات", ["ok", "physicians_density", "ARE"]],
  ["c-section in Hail", "الولادة القيصرية في حائل", ["ok", "live_births_caesarean", "Hail"]],
  ["Saudization of nurses", "سعودة التمريض", ["ok", "workforce_nurses_saudi_pct", "SAU"]],
  ["tuberculosis", "السل", ["ok", "tb_incidence_all", "SAU"]],
]) { assert.deepEqual(top(en), want, en); assert.deepEqual(top(ar), want, ar); }

// what we don't have is said, never papered over
assert.deepEqual(top("diabetes in Asir"), ["near", "ncd_mortality", "SAU"]);
assert.deepEqual(notices("diabetes in Asir"), ["missing", "noPlace"]);
assert.deepEqual(notices("السكري في عسير"), ["missing", "noPlace"]);
assert.deepEqual(notices("life expectancy in Asir"), ["noPlace"]);
assert.equal(top("life expectancy in Syria")[0], "near");
assert.deepEqual(notices("life expectancy in Syria"), ["unknown"]);
assert.equal(top("weather in Riyadh")[0], "none");
assert.equal(top("unicorns")[0], "none");
assert.ok(notices("doctors in Jeddah").includes("city"));
assert.ok(notices("doctors in Jeddah").includes("gap"));          // no Ministry of Health figure for Makkah region
assert.ok(notices("hospital beds 1950").includes("noYear"));

// spelling, years, sex, sectors, comparisons
assert.deepEqual(notices("hosptals in Najran").slice(0, 1), ["corrected"]);
assert.equal(search.answer("life expectancy 2010").cards[0].year.year, 2010);
assert.ok(search.answer("life expectancy of women").cards[0].sex.female > 0);
assert.deepEqual(search.answer("private hospitals in Eastern Province").cards[0].items.map(i => i.sector), ["private"]);
assert.equal(search.answer("life expectancy Saudi vs UAE").cards.length, 2);
assert.equal(search.answer("hospital beds by region").cards[0].chart, "regions");
assert.equal(search.answer("how is my region doing?").status, "regions");
assert.equal(search.answer("عسير").status, "place");

// every indicator can be found by its own name, in both languages
for (const [id, ind] of Object.entries(data.indicators)) for (const lang of ["en", "ar"]) {
  const a = search.answer(ind.name[lang]);
  assert.ok([...a.cards, ...a.others].some(x => x.id === id), `${id} not found by "${ind.name[lang]}"`);
}
// and every reading points at a source and page we have
for (const ind of Object.values(data.indicators)) for (const r of Object.values(ind.readings))
  for (const x of ind.kind === "saudi" ? Object.values(r) : [r]) assert.ok(data.sources[x.source], x.source);
console.log("ok");
