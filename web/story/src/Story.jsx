import {useEffect, useMemo, useRef, useState} from "react";
import {LifeChart, lifeData} from "./LifeChart.jsx";
import {HajjChart, hajjData} from "./HajjChart.jsx";
import {BirthChart, birthData} from "./BirthChart.jsx";
import {RaceChart, raceData} from "./RaceChart.jsx";
import {d3, fmt, ordinal, pct} from "./util.js";

const B = ({children}) => <b>{children}</b>;

// The words for each step, computed from the same data the charts draw.
function chapters(D) {
  const L = lifeData(D), H = hajjData(D), Bi = birthData(D), R = raceData(D);
  const gain = s => s.v1 - s.v0;
  const sauGain = gain(L.sau), faster = L.series.filter(s => s.iso !== "SAU" && gain(s) > sauGain).sort((a, b) => gain(b) - gain(a));
  const lo = d3.least(Bi.rows, d => d.total), hi = d3.greatest(Bi.rows, d => d.total);
  const y0 = R.years[0], y1 = R.years.at(-1), s0 = R.sau(y0), s1 = R.sau(y1);
  const y2023 = H.heat.find(d => d.year === 2023);
  return [
    {
      id: "life", tag: "Compare", title: <>Overtaken by the <em>neighbours</em></>, day: 4, Chart: LifeChart,
      steps: [
        <>In <B>2000</B>, a baby born in Saudi Arabia could expect to live <B>{fmt(L.sau.v0, 1)}</B> years. By <B>{L.end}</B> that had risen to <B>{fmt(L.sau.v1, 1)}</B>.</>,
        <>The rest of the Gulf moved faster. <B>{faster.length}</B> of its <B>{L.n - 1}</B> neighbours gained more than Saudi Arabia's <B>{fmt(sauGain, 1)}</B> years{faster[0] ? <>, led by {faster[0].name} with <B>{fmt(gain(faster[0]), 1)}</B></> : null}.</>,
        <>Straighten every line to just its start and its end, and the crossing is plain to see.</>,
        <>Saudi Arabia went from <B>{ordinal(L.r0)}</B> in the GCC in 2000 to <B>{L.r1 === L.n ? "last" : ordinal(L.r1)}</B> in {L.end}.</>,
      ],
    },
    {
      id: "hajj", tag: "Spot the signal", title: <>When Hajj met the <em>summer</em></>, day: 10, Chart: HajjChart,
      steps: [
        <>Heat illness among Hajj pilgrims, as treated by the Ministry of Health. In <B>{H.pre?.year}</B>, <B>{fmt(H.pre?.value)}</B> cases.</>,
        <>Then Hajj moved into June. <B>{fmt(y2023?.value)}</B> cases in 2023, and <B>{fmt(H.peak.value)}</B> in {H.peak.year}.</>,
        <>Why June? Hajj follows the lunar calendar, so it comes about <B>11 days</B> earlier every year. Each dot is one year's Day of Arafah, 1990 to 2060.</>,
        <>Hajj fell in summer as recently as <B>{H.lastSummer?.year}</B>. It will not reach summer again until about <B>{H.nextSummer?.year}</B>.</>,
      ],
    },
    {
      id: "births", tag: "Break it down", title: <>Caesareans, <em>region by region</em></>, day: 18, Chart: BirthChart,
      steps: [
        <><B>{pct(Bi.nat.total)}</B> of live births in Saudi Arabia in {Bi.year} were by caesarean section. WHO finds that rates above about <B>10–15%</B> bring no further benefit at population level.</>,
        <>By region the rate runs from <B>{pct(lo.total)}</B> in {lo.region} to <B>{pct(hi.total)}</B> in {hi.region}.{lo.total > 0.15 ? " Every region is above the WHO range." : ""}</>,
        <>Now split each region by sector: <span className="k-green">Ministry of Health</span> and <span className="k-mint">private</span> hospitals.</>,
        <>Private hospitals deliver by caesarean more often in <B>{Bi.privHigher.length}</B> of the <B>{Bi.both.length}</B> regions that report both.</>,
      ],
    },
    {
      id: "race", tag: "Watch it move", title: <>Scroll through <em>{y1 - y0} years</em></>, day: 27, Chart: RaceChart, scrub: true,
      steps: [
        <>Under-5 mortality across the GCC. <B>Scroll slowly</B>: the chart moves forward a year as you go.</>,
        <>In <B>{y0}</B>, Saudi Arabia had the GCC's <B>{ordinal(R.rankOf(y0))} lowest</B> rate, <B>{fmt(s0, 1)}</B> deaths per 1,000 live births.</>,
        <>By <B>{y1}</B> it was <B>{fmt(s1, 1)}</B>, down <B>{pct((s0 - s1) / s0)}</B>, and the <B>{ordinal(R.rankOf(y1))} lowest</B> in the group.</>,
        <>Scroll back up to rewind, or hover any bar for its value.</>,
      ],
    },
  ];
}

function Chapter({c, i, D}) {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const steps = ref.current.querySelectorAll(".st-step");
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStep(+e.target.dataset.i); }), {rootMargin: "-48% 0px -48% 0px"});
    steps.forEach(s => io.observe(s));
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        // 0 when the second card is centred, 1 when the third is: the years play out between them
        const cards = ref.current.querySelectorAll(".st-card");
        const mid = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
        const a = mid(cards[1]), b = mid(cards[2]);
        setProgress(Math.max(0, Math.min(1, (innerHeight * 0.5 - a) / (b - a))));
      });
    };
    if (c.scrub) { addEventListener("scroll", onScroll, {passive: true}); onScroll(); }
    return () => { io.disconnect(); removeEventListener("scroll", onScroll); };
  }, [c.scrub]);

  const num = String(i + 1).padStart(2, "0");
  const Chart = c.Chart;
  return (
    <section className={`st-chapter${c.scrub ? " st-scrub" : ""}${i % 2 ? " st-flip" : ""}`} id={`scene-${i + 1}`} ref={ref}>
      <div className="st-graphic">
        <div className="st-big">{num}</div>
        <div className="st-frame">
          <div className="st-meta"><span>{num} — {c.tag}</span><span className="st-dots">{c.steps.map((_, k) => <i key={k} className={k <= step ? "on" : ""} />)}</span></div>
          <Chart D={D} step={step} progress={progress} />
        </div>
      </div>
      <div className="st-steps">
        {c.steps.map((s, k) => (
          <div className={`st-step${k === step ? " is-active" : ""}`} data-i={k} key={k}>
            <div className="st-card">
              {k === 0 ? <><div className="sx-kicker">{num} — {c.tag}</div><h2>{c.title}</h2></> : <div className="st-count">{num}.{k + 1}</div>}
              <p>{s}</p>
              {k === c.steps.length - 1 ? <a className="sx-more" href={`day-${String(c.day).padStart(2, "0")}.html`}>Open day {c.day} <span>→</span></a> : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Story({D}) {
  const cs = useMemo(() => chapters(D), [D]);
  const [active, setActive] = useState(-1);
  const bar = useRef(null);
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, doc.scrollHeight - innerHeight))})`;
      let a = -1;
      document.querySelectorAll(".st-chapter").forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < innerHeight / 2 && r.bottom > innerHeight / 2) a = i; });
      setActive(a);
    };
    addEventListener("scroll", onScroll, {passive: true});
    onScroll();
    return () => removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className="st-story">
      <div className="sx-progress-bar" ref={bar} />
      <nav className={`sx-rail${active >= 0 ? " on" : ""}`} aria-label="Chapters">
        {cs.map((c, i) => <a key={c.id} href={`#scene-${i + 1}`} className={i === active ? "on" : ""}><span>{String(i + 1).padStart(2, "0")} {c.tag}</span><i /></a>)}
      </nav>
      {cs.map((c, i) => <Chapter key={c.id} c={c} i={i} D={D} />)}
    </div>
  );
}
