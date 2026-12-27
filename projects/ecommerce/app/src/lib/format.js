const egp = new Intl.NumberFormat("en-EG", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

/** 3250 -> "EGP 3,250" */
export function money(value) {
  return "EGP " + egp.format(Math.round(value));
}

/** Orders: NM-4821-7390 */
export function orderNumber() {
  const part = () => String(Math.floor(1000 + Math.random() * 9000));
  return `NM-${part()}-${part()}`;
}
