// HTML for every page, built from the deal data. Every value is escaped before
// it goes into the page, and every number on a card is computed from the deal's
// own price and usual price, so the discount can never disagree with the prices.

import { percentOff, saveAmount, usd, verdictLabel } from "./verdicts.js";
import { CATEGORIES, STORES } from "./filters.js";
import { priceCheckTable } from "./compare.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";
const per = (d) => (d.per ? d.per : "");

function options(list, current, allLabel) {
  return [`<option value="all"${current === "all" ? " selected" : ""}>${allLabel}</option>`]
    .concat(list.map((v) => `<option value="${escape(v)}"${current === v ? " selected" : ""}>${escape(v)}</option>`))
    .join("");
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="verdict verdict-${d.verdict}">${verdictLabel(d.verdict)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="store">${escape(d.store)}</p>
  <p class="price"><strong>${usd(d.price)}${per(d)}</strong> <s>${usd(d.was)}${per(d)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saveAmount(d))}${per(d)}</p>
  <p class="why">${escape(d.why)}</p>
  <p class="meta">Checked ${day(d.checked)} · ${escape(d.source)}</p>
  <p class="go"><a href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function board(deals, shown, f, counts) {
  return `<section class="hero">
  <p class="kicker">Black Friday · Nov 27 &ndash; Cyber Monday · Nov 30, 2026</p>
  <h1>Black Friday Deal Finder</h1>
  <p class="lede">Real deals, checked by hand on Nov 28, 2026 — every price read from a named deals source, every discount worked out from the two prices, and an honest verdict on whether it is really a deal.</p>
  <ul class="stats">
    <li><strong>${deals.length}</strong> deals checked</li>
    <li><strong>${counts["new-low"]}</strong> new lows</li>
    <li><strong>${counts.strong}</strong> strong deals</li>
    <li><strong>${counts.routine}</strong> routine sales flagged</li>
    <li><strong>${Math.round(deals.reduce((s, d) => s + percentOff(d), 0) / deals.length)}%</strong> average cut</li>
  </ul>
</section>
<form class="controls" id="controls" action="#/" onsubmit="return false">
  <label class="search">Search <input type="search" name="q" value="${escape(f.q)}" placeholder="Try &ldquo;AirPods&rdquo;, &ldquo;TV&rdquo;, &ldquo;LEGO&rdquo;&hellip;" aria-label="Search deals"></label>
  <label>Category <select name="category">${options(CATEGORIES, f.category, "All categories")}</select></label>
  <label>Store <select name="store">${options(STORES, f.store, "All stores")}</select></label>
  <label>At least <select name="minOff">
    <option value="0"${f.minOff === 0 ? " selected" : ""}>Any discount</option>
    <option value="20"${f.minOff === 20 ? " selected" : ""}>20% off</option>
    <option value="35"${f.minOff === 35 ? " selected" : ""}>35% off</option>
    <option value="50"${f.minOff === 50 ? " selected" : ""}>50% off</option>
  </select></label>
  <label>Sort <select name="sort">
    <option value="best-first"${f.sort === "best-first" ? " selected" : ""}>Best deals first</option>
    <option value="biggest-off"${f.sort === "biggest-off" ? " selected" : ""}>Biggest % off</option>
    <option value="biggest-save"${f.sort === "biggest-save" ? " selected" : ""}>Biggest $ saving</option>
    <option value="price-low"${f.sort === "price-low" ? " selected" : ""}>Lowest price</option>
    <option value="price-high"${f.sort === "price-high" ? " selected" : ""}>Highest price</option>
  </select></label>
</form>
<div class="chips" role="group" aria-label="Filter by verdict">
  ${[["all", "All deals"], ["new-low", "New lows"], ["strong", "Strong"], ["good", "Good"], ["routine", "Routine"]].map(([v, label]) => `<button type="button" data-verdict="${v}" class="chip${f.verdict === v ? " on" : ""}" aria-pressed="${f.verdict === v}">${label}</button>`).join("")}
</div>
<p class="count" aria-live="polite">Showing <strong>${shown.length}</strong> of ${deals.length} deals${f.q ? ` for &ldquo;${escape(f.q)}&rdquo;` : ""}.</p>
${shown.length === 0 ? '<p class="empty">No deal matches those filters. Loosen the discount or clear the search.</p>' : `<div class="grid">${shown.map(dealCard).join("")}</div>`}`;
}

export function dealPage(d) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="verdict verdict-${d.verdict}">${verdictLabel(d.verdict)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="store">${escape(d.store)}</p>
  <p class="price big"><strong>${usd(d.price)}${per(d)}</strong> <s>${usd(d.was)}${per(d)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saveAmount(d))}${per(d)}.</p>
  <h2>Is it really a deal?</h2>
  <p>${escape(d.why)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}${per(d)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}${per(d)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off — save ${usd(saveAmount(d))}${per(d)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="go"><a href="${escape(d.url)}" rel="noopener" target="_blank">View it at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">Prices move fast on Black Friday weekend and stock runs out. Confirm the price at the store before you buy.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}

export function footer() {
  return `<footer>
  <h2>How these deals were checked</h2>
  <p>Every price on this board was read from a named deals roundup on Nov 28, 2026 — The Shortcut (Nov 27), Benzinga via TradingView (Nov 27), Popular Science (Nov 24), Good Housekeeping's Amazon roundup (Nov 19), Yahoo Shopping's live blog (Nov 22–25) and Medium's shortlist (Nov 26). Each deal card names its source and the time it was checked. Nothing here is a made-up price: where a source had no price, the product is not listed. Discounts are worked out from the sale and usual prices shown. Prices and stock change through Cyber Monday, Nov 30 — confirm at the store before you buy.</p>
  <p class="fine">An independent deal board. Not affiliated with Amazon, Best Buy, Walmart, Target, Apple, Samsung, Sony, Dyson or any store named here. Store names are used only to say where a deal was found.</p>
</footer>`;
}

export { priceCheckTable };
