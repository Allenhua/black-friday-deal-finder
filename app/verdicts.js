// Verdicts: the "is it really a deal" signal. One label per deal, decided when
// the deal was checked and stored in deals.js — never computed from the discount
// alone, so a source calling a price a record low outranks a bigger raw cut.

export const VERDICTS = {
  "new-low": { label: "NEW LOW", rank: 0, blurb: "Lowest price seen" },
  strong: { label: "STRONG DEAL", rank: 1, blurb: "Big, real saving" },
  good: { label: "GOOD DEAL", rank: 2, blurb: "Worth it" },
  routine: { label: "ROUTINE SALE", rank: 3, blurb: "Small cut — buy for the product" },
};

export const verdictLabel = (v) => (VERDICTS[v] ?? VERDICTS.good).label;
export const verdictRank = (v) => (VERDICTS[v] ?? VERDICTS.good).rank;

// Discount math. Prices are dollars; streaming prices are dollars per month.
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saveAmount = (d) => d.was - d.price;
export const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

// Sort orders a shopper actually wants: biggest saving first, then best verdict.
export const SORTS = {
  "best-first": { label: "Best deals first", fn: (a, b) => verdictRank(a.verdict) - verdictRank(b.verdict) || percentOff(b) - percentOff(a) },
  "biggest-off": { label: "Biggest % off", fn: (a, b) => percentOff(b) - percentOff(a) },
  "biggest-save": { label: "Biggest $ saving", fn: (a, b) => saveAmount(b) - saveAmount(a) },
  "price-low": { label: "Lowest price", fn: (a, b) => a.price - b.price },
  "price-high": { label: "Highest price", fn: (a, b) => b.price - a.price },
};
