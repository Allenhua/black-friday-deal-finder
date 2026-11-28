// A deal finder: the board and one page per deal, on hash routes. The deals
// live in deals.js, so the site needs no network to show them; each deal links
// out to its store. Filter state lives in the hash, so a filtered view is a
// link and the back button works.
//
//   #/                       the board, best deals first
//   #/?category=TVs&...      the board, filtered (see filters.js)
//   #/deal/<id>              one deal, with its verdict and evidence
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, priceChecks } from "./deals.js";
import { applyFilters, emptyFilters, filtersFromHash, filtersToHash } from "./filters.js";
import { board, dealCard, dealPage, footer, missing, priceCheckTable } from "./views.js";

const app = document.getElementById("app");
const compare = document.getElementById("compare");
const foot = document.getElementById("foot");

function verdictCounts() {
  const counts = { "new-low": 0, strong: 0, good: 0, routine: 0 };
  for (const d of deals) counts[d.verdict] = (counts[d.verdict] ?? 0) + 1;
  return counts;
}

function readControls() {
  const form = document.getElementById("controls");
  if (!form) return emptyFilters();
  const data = new FormData(form);
  return {
    q: String(data.get("q") ?? ""),
    category: String(data.get("category") ?? "all"),
    store: String(data.get("store") ?? "all"),
    verdict: window.__verdict ?? "all",
    minOff: Number(data.get("minOff") ?? 0),
    sort: String(data.get("sort") ?? "best-first"),
  };
}

// Typing in search updates only the list and the count, so the box never
// loses focus or the caret while the shopper types.
function updateListLive() {
  const f = readControls();
  const shown = applyFilters(deals, f);
  const count = app.querySelector(".count");
  if (count) {
    count.innerHTML = `Showing <strong>${shown.length}</strong> of ${deals.length} deals${f.q ? ` for &ldquo;${f.q.replace(/&/g, "&amp;").replace(/</g, "&lt;")}&rdquo;` : ""}.`;
  }
  const old = app.querySelector(".grid, .empty");
  if (!old) return;
  const wrap = document.createElement("div");
  wrap.innerHTML = shown.length === 0
    ? '<p class="empty">No deal matches those filters. Loosen the discount or clear the search.</p>'
    : `<div class="grid">${shown.map(dealCard).join("")}</div>`;
  old.replaceWith(wrap.firstElementChild);
  history.replaceState(null, "", filtersToHash(f));
}

function render() {
  window.__shotReady = false;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | Black Friday Deal Finder`;
    app.innerHTML = found ? dealPage(found) : missing();
    compare.innerHTML = "";
  } else {
    const f = filtersFromHash(location.hash);
    window.__verdict = f.verdict;
    const shown = applyFilters(deals, f);
    document.title = "Black Friday Deal Finder — real deals, checked Nov 28, 2026";
    app.innerHTML = board(deals, shown, f, verdictCounts());
    const unfiltered = f.q === "" && f.category === "all" && f.store === "all" && f.verdict === "all" && f.minOff === 0;
    compare.innerHTML = unfiltered ? priceCheckTable(priceChecks) : "";
    const form = document.getElementById("controls");
    form.addEventListener("submit", (e) => e.preventDefault());
    form.querySelector('input[name="q"]').addEventListener("input", updateListLive);
    for (const sel of form.querySelectorAll("select")) {
      sel.addEventListener("change", () => {
        location.hash = filtersToHash(readControls());
      });
    }
    for (const chip of app.querySelectorAll(".chip")) {
      chip.addEventListener("click", () => {
        const next = readControls();
        next.verdict = chip.dataset.verdict;
        location.hash = filtersToHash(next);
      });
    }
  }
  foot.innerHTML = footer();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
