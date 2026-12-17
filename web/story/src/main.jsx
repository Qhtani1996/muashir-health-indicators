import {createRoot} from "react-dom/client";
import * as d3 from "d3";
import {Story} from "./Story.jsx";
import "./story.css";

// Mount the scroll story into #st-root. Data comes from the site's own files, as on the other pages.
async function load(base) {
  const csv = f => d3.csv(`${base}${f}`, d3.autoType);
  const [site, le, odp, u5] = await Promise.all([d3.json(`${base}site.json`), csv("life_expectancy.csv"), csv("odp.csv"), csv("under5_mortality.csv")]);
  return {site, le, odp, u5};
}

const el = document.getElementById("st-root");
if (el) {
  load(el.dataset.base || "../data/").then(D => createRoot(el).render(<Story D={D} />))
    .catch(err => { el.innerHTML = `<p class="st-error">The scroll story could not load its data (${err.message}).</p>`; });
}
