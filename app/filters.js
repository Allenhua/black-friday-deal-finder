// Filtering and sorting: every control on the board runs through here, so the
// list, the counts and the URL state always agree.

import { percentOff, SORTS } from "./verdicts.js";

export const CATEGORIES = ["Audio", "TVs", "Tech", "Gaming", "Home", "Kitchen", "Toys", "Beauty", "Fashion", "Streaming"];
export const STORES = ["Amazon", "Best Buy", "Walmart", "Target", "Kate Spade Outlet", "Disney+", "Apple TV+"];

export function emptyFilters() {
  return { q: "", category: "all", store: "all", verdict: "all", minOff: 0, sort: "best-first" };
}

// Read the board state from the hash so a filtered view is a link:
// #/?category=Audio&verdict=new-low&minOff=50&sort=biggest-off&q=lego
export function filtersFromHash(hash) {
  const f = emptyFilters();
  const query = (hash.match(/^#\/\?(.*)$/) || [])[1];
  if (!query) return f;
  for (const [k, v] of new URLSearchParams(query)) {
    const val = decodeURIComponent(v);
    if (k === "q") f.q = val;
    if (k === "category" && (val === "all" || CATEGORIES.includes(val))) f.category = val;
    if (k === "store" && (val === "all" || STORES.includes(val))) f.store = val;
    if (k === "verdict" && ["all", "new-low", "strong", "good", "routine"].includes(val)) f.verdict = val;
    if (k === "minOff" && ["0", "20", "35", "50"].includes(val)) f.minOff = Number(val);
    if (k === "sort" && SORTS[val]) f.sort = val;
  }
  return f;
}

export function filtersToHash(f) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.category !== "all") p.set("category", f.category);
  if (f.store !== "all") p.set("store", f.store);
  if (f.verdict !== "all") p.set("verdict", f.verdict);
  if (f.minOff) p.set("minOff", String(f.minOff));
  if (f.sort !== "best-first") p.set("sort", f.sort);
  const s = p.toString();
  return s ? `#/?${s}` : "#/";
}

export function applyFilters(deals, f) {
  const q = f.q.trim().toLowerCase();
  const shown = deals.filter(
    (d) =>
      (f.category === "all" || d.category === f.category) &&
      (f.store === "all" || d.store === f.store) &&
      (f.verdict === "all" || d.verdict === f.verdict) &&
      percentOff(d) >= f.minOff &&
      (q === "" || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  return [...shown].sort(SORTS[f.sort].fn);
}
