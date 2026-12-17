import {useEffect, useMemo, useRef} from "react";
import {csection} from "../../../site/challenge/days.js";
import {C, d3, dur, layer, pct, styleAxis, useSize, useTip} from "./util.js";

// Caesarean births. Steps: 0 one national dot against WHO's range,
// 1 it splits into the 13 regions, 2 each region splits into Ministry of Health vs private,
// 3 the regions where private hospitals are higher light up.
export function birthData(D) {
  const {rows, nat, year} = csection(D);
  const both = rows.filter(d => d.moh != null && d.private != null);
  const privHigher = both.filter(d => d.private > d.moh);
  return {rows, nat, year, both, privHigher};
}

export function BirthChart({D, step}) {
  const box = useRef(null), svgRef = useRef(null);
  const {w, h} = useSize(box);
  const [tipRef, tip] = useTip();
  const data = useMemo(() => birthData(D), [D]);

  useEffect(() => {
    if (!w || !h) return;
    const {rows, nat} = data;
    const narrow = w < 560;
    const m = {t: 54, r: 24, b: 30, l: narrow ? 108 : 140};
    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${w} ${h}`);
    const t = svg.transition().duration(dur(1100)).ease(d3.easeCubicInOut);
    const x = d3.scaleLinear([0, 0.7], [m.l, w - m.r]);
    const y = d3.scaleBand(rows.map(d => d.region), [m.t, h - m.b]).padding(0.3);
    const cy = (m.t + h - m.b) / 2;
    const yy = d => step === 0 ? cy : y(d.region) + y.bandwidth() / 2;

    const gx = layer(svg, "gx").attr("transform", `translate(0,${m.t - 18})`);
    gx.transition(t).call(d3.axisTop(x).ticks(narrow ? 4 : 7, "%").tickSize(-(h - m.t - m.b + 18))).call(styleAxis);
    gx.select(".domain").remove();

    // WHO reference range 10–15%
    const who = layer(svg, "who");
    who.selectAll("rect").data([0]).join("rect").attr("fill", "rgba(52,195,143,.12)").attr("stroke", "rgba(52,195,143,.35)").attr("stroke-dasharray", "3 3")
      .transition(t).attr("x", x(0.10)).attr("width", x(0.15) - x(0.10)).attr("y", m.t - 18).attr("height", h - m.t - m.b + 18);
    who.selectAll("text").data([0]).join("text").attr("fill", C.green).style("font-family", "IBM Plex Mono, monospace").style("font-size", "10.5px").style("letter-spacing", ".06em")
      .text(narrow ? "WHO 10–15%" : "WHO reference · 10–15%").transition(t).attr("x", x(0.10) + 6).attr("y", h - m.b + 18);

    // national rule
    const nr = layer(svg, "nat");
    nr.selectAll("line").data([0]).join("line").attr("stroke", C.sand).attr("stroke-dasharray", "4 4").attr("y1", m.t - 18).attr("y2", h - m.b)
      .transition(t).attr("x1", x(nat.total)).attr("x2", x(nat.total)).style("opacity", step >= 1 ? 1 : 0);

    // region labels
    layer(svg, "ylab").selectAll("text").data(rows, d => d.region).join("text")
      .attr("x", m.l - 14).attr("text-anchor", "end").attr("dy", "0.35em").style("font-size", narrow ? "11px" : "12.5px").text(d => d.region)
      .transition(t).delay((d, i) => dur(step === 1 ? 200 + i * 40 : 0))
      .attr("y", d => y(d.region) + y.bandwidth() / 2)
      .attr("fill", d => step === 3 ? (d.private != null && d.moh != null && d.private > d.moh ? C.text : C.dim) : C.soft)
      .style("opacity", step >= 1 ? 1 : 0);

    // links between sectors
    layer(svg, "links").selectAll("line").data(rows.filter(d => d.moh != null && d.private != null), d => d.region).join("line")
      .attr("stroke-width", 3).attr("stroke-linecap", "round")
      .transition(t).attr("y1", yy).attr("y2", yy)
      .attr("x1", d => x(step >= 2 ? d.moh : d.total)).attr("x2", d => x(step >= 2 ? d.private : d.total))
      .attr("stroke", d => step === 3 && d.private > d.moh ? "rgba(242,154,75,.6)" : "rgba(255,255,255,.14)")
      .style("opacity", step >= 2 ? 1 : 0);

    // sector dots: start at the region's total, slide out to their own value
    const sec = rows.flatMap(d => [["moh", C.green, "Ministry of Health"], ["private", C.mint, "Private"]].filter(([k]) => d[k] != null).map(([k, c, label]) => ({d, k, c, label, v: d[k]})));
    const sd = layer(svg, "sec").selectAll("circle").data(sec, s => s.d.region + s.k).join("circle").attr("stroke", C.bg).attr("stroke-width", 2);
    sd.transition(t).delay((s, i) => dur(step === 2 ? 200 + i * 25 : 0))
      .attr("cx", s => x(step >= 2 ? s.v : s.d.total)).attr("cy", s => yy(s.d))
      .attr("r", step >= 2 ? (narrow ? 6 : 8) : 0).attr("fill", s => s.c)
      .style("opacity", s => step === 3 && !(s.d.private != null && s.d.moh != null && s.d.private > s.d.moh) ? 0.3 : 1);

    // region totals: born from the national dot
    const td = layer(svg, "tot").selectAll("circle").data(rows, d => d.region).join(
      e => e.append("circle").attr("cx", x(nat.total)).attr("cy", cy).attr("r", 0));
    td.attr("fill", C.sand).style("cursor", "pointer")
      .transition(t).delay((d, i) => dur(step === 1 ? 150 + i * 45 : 0))
      .attr("cx", d => x(d.total)).attr("cy", yy)
      .attr("r", step === 0 ? 0 : step === 1 ? (narrow ? 7 : 9) : 4);

    // the national dot
    const nd = layer(svg, "natdot");
    nd.selectAll("circle").data([0]).join("circle").attr("fill", C.sand).style("filter", "drop-shadow(0 0 18px rgba(216,180,74,.7))")
      .transition(t).attr("cx", x(nat.total)).attr("cy", cy).attr("r", step === 0 ? (narrow ? 26 : 34) : 0);
    nd.selectAll("text").data([0]).join("text").attr("text-anchor", "middle").attr("fill", C.text).style("font-family", "IBM Plex Serif, serif").attr("font-weight", 700)
      .style("font-size", narrow ? "26px" : "34px").text(pct(nat.total))
      .transition(t).attr("x", x(nat.total)).attr("y", cy - (narrow ? 40 : 52)).style("opacity", step === 0 ? 1 : 0);

    // hover a region row
    const rowsHit = layer(svg, "hit").selectAll("rect").data(step >= 1 ? rows : [], d => d.region).join("rect").attr("fill", "transparent")
      .attr("x", 0).attr("width", w).attr("y", d => y(d.region) - y.paddingInner() * y.step() / 2).attr("height", y.step());
    rowsHit.on("pointermove", (ev, d) => tip.show(`<div class="k">${d.region}</div><div><span>All births</span><b>${pct(d.total)}</b></div><div class="me"><span>Ministry of Health</span><b>${d.moh != null ? pct(d.moh) : "–"}</b></div><div><span>Private</span><b>${d.private != null ? pct(d.private) : "–"}</b></div>`, ev))
      .on("pointerleave", () => tip.hide());
    svg.on("pointermove.n", ev => { if (step === 0) tip.show(`<div class="k">Saudi Arabia</div><b>${pct(nat.total)}</b> of live births by caesarean`, ev); })
      .on("pointerleave.n", () => step === 0 && tip.hide());
  }, [w, h, step, data]);

  return <div className="st-chart" ref={box}><svg ref={svgRef} role="img" aria-label="Caesarean births by region and sector" /><div className="st-tip" ref={tipRef} /></div>;
}
