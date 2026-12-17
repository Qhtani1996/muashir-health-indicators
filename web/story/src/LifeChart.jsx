import {useEffect, useMemo, useRef} from "react";
import {C, d3, dur, fmt, layer, short, spread, styleAxis, useSize, useTip} from "./util.js";

// GCC life expectancy. Steps: 0 Saudi alone, 1 the neighbours join,
// 2 every line straightens into a slope (2000 vs latest), 3 the rank change.
export function lifeData(D) {
  const rows = D.le.filter(d => d.source === "who_gho" && d.sex === "both" && D.site.gcc.includes(d.iso3) && d.year >= 2000 && d.value != null);
  const end = d3.max(rows.filter(d => d.iso3 === "SAU"), d => d.year);
  const series = d3.groups(rows.filter(d => d.year <= end), d => d.iso3).map(([iso, r]) => {
    r.sort((a, b) => a.year - b.year);
    return {iso, name: short(r[0].country), pts: r, v0: r[0].value, v1: r.at(-1).value};
  }).filter(s => s.pts[0].year === 2000 && s.pts.at(-1).year === end);
  const rank = key => [...series].sort((a, b) => b[key] - a[key]).findIndex(s => s.iso === "SAU") + 1;
  return {series, end, r0: rank("v0"), r1: rank("v1"), n: series.length, sau: series.find(s => s.iso === "SAU")};
}

export function LifeChart({D, step}) {
  const box = useRef(null), svgRef = useRef(null);
  const {w, h} = useSize(box);
  const [tipRef, tip] = useTip();
  const data = useMemo(() => lifeData(D), [D]);
  const drawn = useRef(false);

  useEffect(() => {
    if (!w || !h) return;
    const {series, end} = data;
    const narrow = w < 560;
    const m = {t: 40, r: narrow ? 100 : 150, b: 36, l: narrow ? 100 : 120};
    const slope = step >= 2;
    const x = d3.scaleLinear([2000, end], [m.l, w - m.r]);
    const all = series.flatMap(s => s.pts.map(p => p.value));
    const y = d3.scaleLinear(d3.extent(all), [h - m.b, m.t]).nice();
    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${w} ${h}`);
    const t = svg.transition().duration(dur(1100)).ease(d3.easeCubicInOut);

    // grid + axes
    const gy = layer(svg, "gy").attr("transform", `translate(${m.l - 14},0)`);
    gy.transition(t).call(d3.axisLeft(y).ticks(6).tickSize(-(w - m.l - m.r + 28)).tickFormat(d => `${d}`)).call(styleAxis);
    gy.style("opacity", slope ? 0 : 1).style("transition", "opacity .8s");
    const gx = layer(svg, "gx").attr("transform", `translate(0,${h - m.b + 14})`);
    gx.transition(t).call(d3.axisBottom(x).tickValues(slope ? [2000, end] : x.ticks(narrow ? 4 : 8)).tickFormat(d3.format("d")).tickSize(0)).call(styleAxis);
    gx.select(".domain").remove();

    // each year's point: on the real path, or on the straight slope between the ends
    const px = p => x(p.year);
    const py = (s, p) => slope ? y(s.v0 + (s.v1 - s.v0) * (p.year - 2000) / (end - 2000)) : y(p.value);
    const line = s => d3.line(p => px(p), p => py(s, p)).curve(slope ? d3.curveLinear : d3.curveMonotoneX)(s.pts);
    const isSau = s => s.iso === "SAU";
    const op = s => isSau(s) ? 1 : step === 0 ? 0 : step === 3 ? 0.35 : 0.9;

    const lines = layer(svg, "lines").selectAll("path").data(series, s => s.iso).join("path")
      .attr("fill", "none").attr("stroke-linecap", "round")
      .attr("stroke", s => isSau(s) ? C.green : C.grey).attr("stroke-width", s => isSau(s) ? 4 : 1.8)
      .style("filter", s => isSau(s) ? "drop-shadow(0 0 8px rgba(52,195,143,.6))" : null);
    lines.sort((a, b) => isSau(a) - isSau(b));
    if (!drawn.current) {
      lines.attr("d", line).style("opacity", op);
      const p = lines.filter(isSau).node(), L = p.getTotalLength();
      d3.select(p).attr("stroke-dasharray", `${L} ${L}`).attr("stroke-dashoffset", L)
        .transition().duration(dur(2200)).ease(d3.easeCubicInOut).attr("stroke-dashoffset", 0)
        .on("end", function () { d3.select(this).attr("stroke-dasharray", null); });
      drawn.current = true;
    } else {
      lines.transition(t).attr("d", line).style("opacity", op);
    }

    // end dots (and start dots in slope mode)
    const ends = series.flatMap(s => [{s, at: "0", p: s.pts[0]}, {s, at: "1", p: s.pts.at(-1)}]);
    layer(svg, "dots").selectAll("circle").data(ends, d => d.s.iso + d.at).join("circle")
      .attr("fill", d => isSau(d.s) ? C.green : "#8aa198").attr("stroke", C.bg).attr("stroke-width", 2)
      .transition(t).attr("cx", d => px(d.p)).attr("cy", d => py(d.s, d.p))
      .attr("r", d => (d.at === "1" || slope) ? (isSau(d.s) ? 6.5 : 4.5) : 0).style("opacity", d => op(d.s));

    // labels at the right end; in slope mode also at the left
    const lab = (at, key) => spread(series.filter(s => op(s) > 0).map(s => ({s, y: y(s[key])})), 17, m.t - 10, h - m.b + 6);
    const right = lab("1", "v1"), left = slope ? lab("0", "v0") : [];
    const lr = layer(svg, "lab-r").selectAll("text").data(right, d => d.s.iso).join(
      e => e.append("text").attr("x", w - m.r + 12).attr("y", d => d.y).style("opacity", 0));
    lr.attr("dy", "0.35em").attr("fill", d => isSau(d.s) ? C.green : C.soft).attr("font-weight", d => isSau(d.s) ? 700 : 500)
      .style("font-size", narrow ? "11px" : "13px").text(d => `${fmt(d.s.v1, 1)} ${d.s.name}`)
      .transition(t).attr("x", w - m.r + 12).attr("y", d => d.y).style("opacity", d => op(d.s));
    const ll = layer(svg, "lab-l").selectAll("text").data(left, d => d.s.iso).join(
      e => e.append("text").attr("x", m.l - 12).attr("y", d => y(d.s.v0)).style("opacity", 0),
      u => u, x0 => x0.transition(t).style("opacity", 0).remove());
    ll.attr("dy", "0.35em").attr("text-anchor", "end").attr("fill", d => isSau(d.s) ? C.green : C.soft).attr("font-weight", d => isSau(d.s) ? 700 : 500)
      .style("font-size", narrow ? "11px" : "13px").text(d => `${d.s.name} ${fmt(d.s.v0, 1)}`)
      .transition(t).attr("x", m.l - 12).attr("y", d => d.y).style("opacity", d => op(d.s));

    // rank badges in the last step
    const {r0, r1, n, sau} = data;
    const badges = step === 3 ? [{x: x(2000), y: y(sau.v0), t: `${["", "1st", "2nd", "3rd"][r0] ?? r0 + "th"} of ${n}`}, {x: x(end), y: y(sau.v1), t: r1 === n ? `last of ${n}` : `${r1}th of ${n}`}] : [];
    const bg = layer(svg, "badges").selectAll("g").data(badges, (d, i) => i).join(e => {
      const g = e.append("g").style("opacity", 0);
      g.append("rect").attr("rx", 11).attr("height", 22).attr("fill", C.sand);
      g.append("text").attr("fill", "#13251d").attr("font-weight", 700).style("font-family", "IBM Plex Mono, monospace").style("font-size", "11px").attr("dy", 15);
      return g;
    }, u => u, x0 => x0.transition().duration(dur(300)).style("opacity", 0).remove());
    bg.select("text").text(d => d.t).attr("x", 10);
    bg.each(function () { const tw = this.querySelector("text").getComputedTextLength(); d3.select(this).select("rect").attr("width", tw + 20); });
    bg.attr("transform", d => `translate(${d.x - 40},${d.y - 40})`).transition().delay(dur(900)).duration(dur(500)).style("opacity", 1);

    // hover: nearest year on the lines, or the hovered country on the slope
    const hover = layer(svg, "hover");
    const rule = hover.selectAll("line").data([0]).join("line").attr("stroke", C.sand).attr("stroke-dasharray", "3 3").attr("y1", m.t).attr("y2", h - m.b).style("opacity", 0);
    svg.on("pointermove", ev => {
      const [mx] = d3.pointer(ev);
      const yr = Math.round(x.invert(mx));
      if (yr < 2000 || yr > end) return tip.hide();
      if (slope) {
        const [, my] = d3.pointer(ev);
        const s = d3.least(series.filter(s => op(s) > 0), s => Math.abs(py(s, {year: yr}) - my));
        tip.show(`<b>${s.name}</b><br>2000 · ${fmt(s.v0, 1)} yrs<br>${end} · ${fmt(s.v1, 1)} yrs<br><span class="up">+${fmt(s.v1 - s.v0, 1)} years</span>`, ev);
        return;
      }
      rule.attr("x1", x(yr)).attr("x2", x(yr)).style("opacity", 1);
      const rows = series.filter(s => op(s) > 0).map(s => ({s, v: s.pts.find(p => p.year === yr)?.value})).filter(d => d.v != null).sort((a, b) => b.v - a.v);
      tip.show(`<div class="k">${yr}</div>${rows.map(d => `<div class="${isSau(d.s) ? "me" : ""}"><span>${d.s.name}</span><b>${fmt(d.v, 1)}</b></div>`).join("")}`, ev);
    }).on("pointerleave", () => { tip.hide(); rule.style("opacity", 0); });
  }, [w, h, step, data]);

  return <div className="st-chart" ref={box}><svg ref={svgRef} role="img" aria-label="GCC life expectancy, 2000 to latest year" /><div className="st-tip" ref={tipRef} /></div>;
}
