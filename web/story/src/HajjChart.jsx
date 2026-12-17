import {useEffect, useMemo, useRef} from "react";
import {hajj, hajjDates, HAJJ_MONTH} from "../../../site/challenge/days.js";
import {C, d3, dur, fmt, layer, styleAxis, useSize, useTip} from "./util.js";

// Hajj heat illness. Steps: 0 the bars, 1 the jump as Hajj reached June,
// 2 the bars collapse into the calendar of Hajj dates 1990–2060, 3 today and the next summer Hajj.
export function hajjData(D) {
  const {heat} = hajj(D);
  const dates = hajjDates(1990, 2060);
  const now = new Date().getUTCFullYear();
  const summer = d => d.month >= 5 && d.month <= 7;
  const lastSummer = dates.filter(d => d.year <= now && summer(d)).at(-1);
  const nextSummer = dates.find(d => d.year > now && summer(d));
  const peak = d3.greatest(heat, d => d.value);
  const pre = heat.filter(d => !d.restricted && d.year < 2023).at(-1);
  return {heat, dates, now, lastSummer, nextSummer, peak, pre};
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MSTART = MONTHS.map((m, i) => Math.floor((Date.UTC(2001, i, 1) - Date.UTC(2001, 0, 1)) / 86400000));

export function HajjChart({D, step}) {
  const box = useRef(null), svgRef = useRef(null);
  const {w, h} = useSize(box);
  const [tipRef, tip] = useTip();
  const data = useMemo(() => hajjData(D), [D]);

  useEffect(() => {
    if (!w || !h) return;
    const {heat, dates, now, nextSummer, peak} = data;
    const narrow = w < 560;
    const m = {t: 40, r: 20, b: 52, l: narrow ? 42 : 56};
    const cal = step >= 2;
    const svg = d3.select(svgRef.current).attr("viewBox", `0 0 ${w} ${h}`);
    const t = svg.transition().duration(dur(1200)).ease(d3.easeCubicInOut);

    const xb = d3.scaleBand(heat.map(d => d.year), [m.l, w - m.r]).padding(0.28);
    const yb = d3.scaleLinear([0, peak.value * 1.12], [h - m.b, m.t]);
    const xc = d3.scaleLinear([1990, 2060], [m.l, w - m.r]);
    const yc = d3.scaleLinear([0, 365], [m.t, h - m.b]);
    const rc = d3.scaleSqrt([0, peak.value], [3.5, narrow ? 14 : 22]);
    const hot = d => d.year >= 2023;

    // summer band (calendar only)
    const band = layer(svg, "band").selectAll("rect").data([0]).join("rect").attr("fill", "rgba(216,180,74,.1)");
    band.transition(t).attr("x", m.l).attr("width", w - m.l - m.r).attr("y", yc(MSTART[5])).attr("height", yc(MSTART[8]) - yc(MSTART[5])).style("opacity", cal ? 1 : 0);
    layer(svg, "band-l").selectAll("text").data([0]).join("text").text(narrow ? "Jun–Aug" : "Summer · June to August").attr("fill", C.orange).attr("text-anchor", "end")
      .style("font-family", "IBM Plex Mono, monospace").style("font-size", "11px").style("letter-spacing", ".08em")
      .transition(t).attr("x", w - m.r - 8).attr("y", yc(MSTART[5]) + 16).style("opacity", cal ? 1 : 0);

    // axes swap between the two views
    const gx = layer(svg, "gx").attr("transform", `translate(0,${h - m.b + 10})`);
    if (cal) gx.transition(t).call(d3.axisBottom(xc).ticks(narrow ? 5 : 8).tickFormat(d3.format("d")).tickSize(0));
    else gx.transition(t).call(d3.axisBottom(xb).tickSize(0).tickFormat(y => `${y}`));
    gx.call(styleAxis).select(".domain").remove();
    const gm = layer(svg, "gm").attr("transform", `translate(0,${h - m.b + 28})`);
    gm.selectAll("text").data(cal ? [] : heat, d => d.year).join(
      e => e.append("text").attr("text-anchor", "middle").attr("fill", C.dim).style("font-size", "10.5px").style("font-family", "IBM Plex Mono, monospace"),
      u => u, x0 => x0.remove())
      .attr("x", d => xb(d.year) + xb.bandwidth() / 2).attr("fill", d => step >= 1 && hot(d) ? C.orange : C.dim)
      .text(d => HAJJ_MONTH[d.year] ? (narrow ? HAJJ_MONTH[d.year] : `in ${HAJJ_MONTH[d.year]}`) : "");
    const gy = layer(svg, "gy").attr("transform", `translate(${m.l - 8},0)`);
    if (cal) gy.transition(t).call(d3.axisLeft(yc).tickValues(MSTART).tickFormat((d, i) => MONTHS[i]).tickSize(-(w - m.l - m.r + 8)));
    else gy.transition(t).call(d3.axisLeft(yb).ticks(5, "s").tickSize(-(w - m.l - m.r + 8)));
    gy.call(styleAxis).select(".domain").remove();

    // all Hajj dates (calendar view): drop in year by year
    const ghost = layer(svg, "dates").selectAll("circle").data(cal ? dates : [], d => d.year).join(
      e => e.append("circle").attr("cx", d => xc(d.year)).attr("cy", d => yc(d.doy)).attr("r", 0)
        .call(e => e.transition().delay(d => dur(500 + (d.year - 1990) * 18)).duration(dur(400)).attr("r", 3.6)),
      u => u, x0 => x0.transition().duration(dur(300)).attr("r", 0).remove());
    ghost.attr("fill", d => d.year <= now ? "rgba(207,233,221,.55)" : "none").attr("stroke", "rgba(207,233,221,.55)").attr("stroke-width", 1.2)
      .transition(t).attr("cx", d => xc(d.year)).attr("cy", d => yc(d.doy));
    if (cal) ghost.attr("r", 3.6);

    // the heat years: bars that morph into sized dots on the calendar
    const pos = d => {
      const dd = dates.find(p => p.year === d.year);
      if (cal) { const r = rc(d.value); return {x: xc(d.year) - r, y: yc(dd.doy) - r, w: 2 * r, h: 2 * r, rx: r}; }
      return {x: xb(d.year), y: yb(d.value), w: xb.bandwidth(), h: Math.max(2, yb(0) - yb(d.value)), rx: 4};
    };
    const fill = d => step >= 1 && hot(d) ? (d === peak ? C.orange : C.sand) : step >= 1 ? "rgba(216,180,74,.45)" : C.sand;
    const bars = layer(svg, "bars").selectAll("rect").data(heat, d => d.year).join(
      e => e.append("rect").attr("x", d => xb(d.year)).attr("width", xb.bandwidth()).attr("y", yb(0)).attr("height", 0).attr("rx", 4));
    bars.style("filter", d => d === peak && step >= 1 ? "drop-shadow(0 0 12px rgba(242,154,75,.7))" : null).style("cursor", "pointer")
      .transition(t).delay((d, i) => dur(cal ? 0 : i * 60))
      .attr("x", d => pos(d).x).attr("y", d => pos(d).y).attr("width", d => pos(d).w).attr("height", d => pos(d).h).attr("rx", d => pos(d).rx)
      .attr("fill", fill).attr("fill-opacity", cal ? 0.85 : 1);

    // value labels on bars
    layer(svg, "vals").selectAll("text").data(cal ? [] : heat, d => d.year).join(
      e => e.append("text").attr("text-anchor", "middle").attr("y", yb(0)).style("opacity", 0),
      u => u, x0 => x0.transition().duration(dur(300)).style("opacity", 0).remove())
      .attr("fill", C.text).attr("font-weight", 600).style("font-size", narrow ? "10px" : "12.5px")
      .text(d => d.restricted ? (narrow ? "–" : "few pilgrims") : fmt(d.value))
      .transition(t).attr("x", d => xb(d.year) + xb.bandwidth() / 2).attr("y", d => yb(d.value) - 8).style("opacity", 1);

    // today and the next summer Hajj
    const notes = step >= 3 ? [{k: "today", x: xc(now), label: `Today · ${now}`}, ...(nextSummer ? [{k: "next", x: xc(nextSummer.year), label: narrow ? `Summer ${nextSummer.year}` : `Summer again · ${nextSummer.year}`}] : [])] : [];
    const ng = layer(svg, "notes").selectAll("g").data(notes, d => d.k).join(e => {
      const g = e.append("g").style("opacity", 0);
      g.append("line").attr("y1", m.t - 6).attr("y2", h - m.b).attr("stroke-dasharray", "4 4");
      g.append("text").attr("y", m.t - 14).style("font-family", "IBM Plex Mono, monospace").style("font-size", "11px").style("letter-spacing", ".06em");
      return g;
    }, u => u, x0 => x0.transition().duration(dur(300)).style("opacity", 0).remove());
    ng.attr("transform", d => `translate(${d.x},0)`);
    ng.select("line").attr("stroke", d => d.k === "next" ? C.orange : C.mint);
    ng.select("text").attr("fill", d => d.k === "next" ? C.orange : C.mint).attr("text-anchor", d => d.k === "next" && !narrow ? "start" : "end").attr("x", d => d.k === "next" && !narrow ? 6 : -6).text(d => d.label);
    ng.transition().delay(dur(400)).duration(dur(600)).style("opacity", 1);

    // hover
    bars.on("pointermove", (ev, d) => tip.show(`<div class="k">Hajj ${d.year}</div><b>${fmt(d.value)}</b> heat illness cases<br>Hajj fell in ${d.month ?? "–"}${d.restricted ? "<br><i>Few pilgrims allowed</i>" : ""}`, ev))
      .on("pointerleave", () => tip.hide());
    ghost.on("pointermove", (ev, d) => tip.show(`<div class="k">Hajj ${d.year}</div>Day of Arafah about ${d.date.toLocaleDateString("en-GB", {day: "numeric", month: "long", timeZone: "UTC"})}`, ev))
      .on("pointerleave", () => tip.hide());
    bars.raise();
  }, [w, h, step, data]);

  return <div className="st-chart" ref={box}><svg ref={svgRef} role="img" aria-label="Heat illness at Hajj and the Hajj date each year" /><div className="st-tip" ref={tipRef} /></div>;
}
