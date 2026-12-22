// Arabic site only: tools/build_ar.py adds this function to mu.js and calls it wherever a page calls Plot.plot.
// Charts with categories down the side are mirrored: names go to the right and values grow to the left.
// Charts over time keep running left to right, as Arabic statistical publications print them.
export function rtlPlot(Plot, options) {
  const o = {...options, x: {...options.x}, y: {...options.y}};
  const names = o.y.domain;
  const categorical = Array.isArray(names) && names.length > 0 && names.every(d => typeof d === "string") && o.axis !== null;
  const spaced = mark => Array.isArray(mark) ? mark.forEach(spaced) : mark?.lineHeight && (mark.lineHeight = 1.5);
  (o.marks ?? []).forEach(spaced);                // Arabic letters need taller lines in the pop-up labels
  if (categorical) {
    [o.marginLeft, o.marginRight] = [o.marginRight ?? 20, o.marginLeft ?? 40];
    o.y.axis = "right";
    const overTime = o.x.type === "band";
    if (!overTime) {
      o.x.reverse = !o.x.reverse;
      if (o.x.label && o.x.axis !== "top") {      // keep the axis title clear of the tick numbers
        const bottom = o.marginBottom ?? 30;
        o.marginBottom = bottom + 16;
        if (o.height) o.height += 16;
        o.x.labelOffset = bottom + 12;
      }
      const flip = mark => {
        if (Array.isArray(mark)) return mark.forEach(flip);
        if (!mark || typeof mark !== "object") return;
        if (typeof mark.dx === "number") mark.dx = -mark.dx;
        if (mark.textAnchor === "start") mark.textAnchor = "end";
        else if (mark.textAnchor === "end") mark.textAnchor = "start";
      };
      (o.marks ?? []).forEach(flip);
    }
  }
  return Plot.plot(o);
}
