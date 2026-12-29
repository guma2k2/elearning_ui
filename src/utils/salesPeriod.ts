export interface SalesPeriod {
  year: number;
  /** 1 to 12. Undefined is the whole year. */
  month?: number;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Local times. The API reads them in the time zone of the account. */
export function toDateRange({ year, month }: SalesPeriod) {
  const lastMonth = month ?? 12;
  const lastDay = new Date(year, lastMonth, 0).getDate();
  return {
    from: `${year}-${pad(month ?? 1)}-01T00:00:00`,
    to: `${year}-${pad(lastMonth)}-${lastDay}T23:59:59`,
  };
}

/** For file names: "2026" or "2026-02". */
export function toPeriodCode({ year, month }: SalesPeriod): string {
  return month ? `${year}-${pad(month)}` : String(year);
}

/** Round steps for the axis, from 0 up to at least the highest value. */
export function getAxisTicks(highest: number): number[] {
  if (highest === 0) return [0];
  const rough = highest / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const factor = [1, 2, 2.5, 5].find((value) => value * power >= rough) ?? 10;
  const step = factor * power;
  return Array.from(
    { length: Math.ceil(highest / step) + 1 },
    (_, index) => index * step
  );
}
