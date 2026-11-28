// The cross-store check: the same product priced at more than one store,
// so a shopper can see at a glance whether the store matters or the price does.

import { usd } from "./verdicts.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function priceCheckTable(checks) {
  return `<section class="compare" aria-label="Same product, different stores">
  <h2>Same product, different stores</h2>
  <p class="compare-intro">Three products we priced at more than one store. Sometimes the store matters — usually the price is the price.</p>
  ${checks
    .map(
      (c) => `<article class="check">
    <h3>${escape(c.title)}</h3>
    <table>
      <thead><tr><th>Store</th><th>Price</th></tr></thead>
      <tbody>${c.rows
        .map(
          (r, i) =>
            `<tr${i === 0 ? ' class="cheapest"' : ""}><td>${escape(r.store)}${i === 0 ? ' <span class="cheapest-tag">cheapest</span>' : ""}</td><td>${usd(r.price)}</td></tr>`,
        )
        .join("")}</tbody>
    </table>
    <p class="check-note">${escape(c.note)}</p>
  </article>`,
    )
    .join("")}
</section>`;
}
