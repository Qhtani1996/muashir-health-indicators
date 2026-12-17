import * as d3 from "d3";
import "d3-transition"; // patches selection.transition(); d3 is marked side-effect free so this must be explicit
import {useEffect, useRef, useState} from "react";

export const C = {
  bg: "#05130e", text: "#e9f0ec", soft: "#a9bbb3", dim: "#6f857b", line: "rgba(255,255,255,.09)",
  green: "#34c38f", mint: "#cfe9dd", sand: "#d8b44a", sand2: "#f0cf6b", orange: "#f29a4b", grey: "#4f655b",
};

export const fmt = (v, d = 0) => v == null || Number.isNaN(v) ? "–" : v.toLocaleString("en-US", {minimumFractionDigits: d, maximumFractionDigits: d});
export const pct = v => `${Math.round(v * 100)}%`;
export const short = n => n.replace("United Arab Emirates", "UAE");
export const ordinal = n => ["", "1st", "2nd", "3rd"][n] ?? `${n}th`;
export const reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const dur = ms => (reduced ? 0 : ms);

// Width and height of an element, kept current.
export function useSize(ref) {
  const [size, setSize] = useState({w: 0, h: 0});
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => {
      const {width, height} = e.contentRect;
      setSize(s => (Math.abs(s.w - width) < 1 && Math.abs(s.h - height) < 1 ? s : {w: Math.round(width), h: Math.round(height)}));
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

// Push labels apart so none sit closer than `gap` pixels; keeps their order.
export function spread(items, gap, lo = -Infinity, hi = Infinity) {
  const s = [...items].sort((a, b) => a.y - b.y);
  for (let i = 1; i < s.length; i++) if (s[i].y - s[i - 1].y < gap) s[i].y = s[i - 1].y + gap;
  const over = s.length ? s.at(-1).y - hi : 0;
  if (over > 0) { s.forEach(d => (d.y -= over)); for (let i = s.length - 2; i >= 0; i--) if (s[i + 1].y - s[i].y < gap) s[i].y = s[i + 1].y - gap; }
  if (s.length && s[0].y < lo) { const d0 = lo - s[0].y; s.forEach(d => (d.y += d0)); }
  return s;
}

// A floating tooltip inside the chart stage.
export function useTip() {
  const ref = useRef(null);
  const api = useRef({
    show(html, ev) {
      const el = ref.current; if (!el) return;
      const box = el.parentElement.getBoundingClientRect();
      el.innerHTML = html;
      el.style.opacity = 1;
      const x = ev.clientX - box.left, y = ev.clientY - box.top;
      const w = el.offsetWidth, flip = x + w + 24 > box.width;
      el.style.transform = `translate(${flip ? x - w - 16 : x + 16}px, ${Math.max(0, y - 20)}px)`;
    },
    hide() { if (ref.current) ref.current.style.opacity = 0; },
  });
  return [ref, api.current];
}

// Join helper: one persistent <g> per key inside a parent.
export const layer = (sel, cls) => sel.selectAll(`g.${cls}`).data([0]).join("g").attr("class", cls);

// Axis styling for the dark stage.
export function styleAxis(g) {
  g.selectAll(".domain").attr("stroke", C.line);
  g.selectAll(".tick line").attr("stroke", C.line);
  g.selectAll(".tick text").attr("fill", C.dim).style("font-family", "IBM Plex Mono, monospace").style("font-size", "11px");
  return g;
}

export {d3};
