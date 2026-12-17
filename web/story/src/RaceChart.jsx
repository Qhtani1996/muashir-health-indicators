import {useEffect, useMemo, useRef} from "react";
import {u5gcc} from "../../../site/challenge/days.js";
import {C, d3, dur, fmt, layer, short, styleAxis, useSize, useTip} from "./util.js";

// GCC under-5 mortality, one frame per year. The reader's scroll position picks the year.
export function raceData(D) {
  const {rows, years} = u5gcc(D);
  const by = d3.group(rows, d => d.year);
  const frame = y => [...(by.get(y) ?? [])].sort((a, b) => a.value - b.value);
  const rankOf = y => frame(y).findIndex(d => d.iso3 === "SAU") + 1;
  const sau = y => by.get(y)?.find(d => d.iso3 === "SAU")?.value;
  return {rows, years, frame, rankOf, sau, max: d3.max(rows, d => d.value)};
}

export function RaceChart({D, progress}) {
  const box = useRef(null), svgRef = useRef(null);
  const {w, h} = useSize(box);
  const [tipRef, tip] = useTip();
  const data = useMemo(() => raceData(D), [D]);
  const {years} = data;
  const yi = Math.max(0, Math.min(years.length - 1, Math.round(progress * (years.length - 1))));
  const year = years[yi];

  useEffect(() => {
    if (!w || !h) return;
    const {frame, max, rankOf, sau} = data;
    const narrow = w < 560;
    const m = {t: 56, r: 64, b: 70, l: narrow ? 74 : 100};
    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${w} ${h}`);
    const t = svg.transition().duration(dur(450)).ease(d3.easeCubicOut);
    const f = frame(year);
    const x = d3.scaleLinear([0, max], [m.l, w - m.r]);
    const y = d3.scaleBand(d3.range(f.length), [m.t, h - m.b]).padding(0.22);
    const isS = d => d.iso3 === "SAU";

    // the year, large, behind the bars
    layer(svg, "yr").selectAll("text").data([0]).join("text").attr("text-anchor", "end").attr("x", w - m.r).attr("y", h - m.b - 10)
      .attr("fill", "rgba(216,180,74,.16)").style("font-family", "IBM Plex Serif, serif").attr("font-weight", 700).style("font-size", narrow ? "64px" : "120px").text(year);

    const gx = layer(svg, "gx").attr("transform", `translate(0,${m.t - 12})`);
    gx.call(d3.axisTop(x).ticks(narrow ? 4 : 6).tickSize(-(h - m.t - m.b + 12))).call(styleAxis);
    gx.select(".domain").remove();

    const g = layer(svg, "bars").selectAll("g.bar").data(f, d => d.iso3).join(e => {
      const b = e.append("g").attr("class", "bar").attr("transform", (d, i) => `translate(0,${y(i)})`);
      b.append("rect").attr("x", m.l).attr("rx", 4);
      b.append("text").attr("class", "n").attr("x", m.l - 12).attr("text-anchor", "end").attr("dy", "0.35em");
      b.append("text").attr("class", "v").attr("dy", "0.35em").attr("font-weight", 700).style("font-family", "IBM Plex Mono, monospace");
      return b;
    });
    g.style("cursor", "pointer").transition(t).attr("transform", (d, i) => `translate(0,${y(i)})`);
    g.select("rect").attr("height", y.bandwidth()).attr("fill", d => isS(d) ? C.green : C.grey)
      .style("filter", d => isS(d) ? "drop-shadow(0 0 12px rgba(52,195,143,.55))" : null)
      .transition(t).attr("width", d => Math.max(0, x(d.value) - m.l));
    g.select("text.n").attr("y", y.bandwidth() / 2).attr("fill", d => isS(d) ? C.green : C.soft).attr("font-weight", d => isS(d) ? 700 : 500)
      .style("font-size", narrow ? "11.5px" : "14px").text(d => short(d.country));
    g.select("text.v").attr("y", y.bandwidth() / 2).attr("fill", C.text).style("font-size", narrow ? "11px" : "13px")
      .text(d => fmt(d.value, 1)).transition(t).attr("x", d => x(d.value) + 8);
    g.on("pointermove", (ev, d) => tip.show(`<div class="k">${short(d.country)} · ${year}</div><b>${fmt(d.value, 1)}</b> deaths before age 5 per 1,000 live births`, ev))
      .on("pointerleave", () => tip.hide());

    // scrubber: where the reader is in the years
    const sx = d3.scaleLinear([years[0], years.at(-1)], [m.l, w - m.r]);
    const sc = layer(svg, "scrub").attr("transform", `translate(0,${h - 28})`);
    sc.selectAll("line.track").data([0]).join("line").attr("class", "track").attr("x1", sx.range()[0]).attr("x2", sx.range()[1]).attr("stroke", C.line).attr("stroke-width", 4).attr("stroke-linecap", "round");
    sc.selectAll("line.fill").data([0]).join("line").attr("class", "fill").attr("x1", sx.range()[0]).attr("stroke", C.sand).attr("stroke-width", 4).attr("stroke-linecap", "round").transition(t).attr("x2", sx(year));
    sc.selectAll("circle").data([0]).join("circle").attr("r", 7).attr("fill", C.sand).attr("stroke", C.bg).attr("stroke-width", 3).transition(t).attr("cx", sx(year));
    sc.selectAll("text.end").data([years[0], years.at(-1)]).join("text").attr("class", "end").attr("y", 22).attr("x", d => sx(d)).attr("text-anchor", (d, i) => i ? "end" : "start")
      .attr("fill", C.dim).style("font-family", "IBM Plex Mono, monospace").style("font-size", "10.5px").text(d => d);

    // Saudi's rank, top left
    const r = rankOf(year);
    const lab = layer(svg, "rank").selectAll("text").data([0]).join("text").attr("x", m.l).attr("y", 22).style("font-family", "IBM Plex Mono, monospace").style("font-size", "11.5px").style("letter-spacing", ".1em");
    lab.html(`<tspan fill="${C.dim}">SAUDI ARABIA · ${year} · </tspan><tspan fill="${C.green}" font-weight="700">${fmt(sau(year), 1)} PER 1,000 · ${["", "LOWEST", "2ND LOWEST", "3RD LOWEST"][r] ?? r + "TH LOWEST"}</tspan>`);
  }, [w, h, year, data]);

  return <div className="st-chart" ref={box}><svg ref={svgRef} role="img" aria-label={`GCC under-5 mortality in ${year}`} /><div className="st-tip" ref={tipRef} /></div>;
}
