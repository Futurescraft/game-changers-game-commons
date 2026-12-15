// One way to write money on the pool, patronage and shop pages: euros as €1,350 and BREAD as 450 BREAD.
// One BREAD is one euro for now, and every figure is simulated.
export const amount = (n) => Number(n).toLocaleString("en", { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2, maximumFractionDigits: 2 });
export const eur = (n) => `€${amount(n)}`;
export const bread = (n) => `${amount(n)} BREAD`;
export const money = (n, unit = "BREAD") => (unit === "EUR" ? eur(n) : bread(n));
