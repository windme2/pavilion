const BANGKOK_OFFSET = 7 * 60 * 60 * 1_000;

export function bangkokDate(time: number) {
  return new Date(time + BANGKOK_OFFSET);
}

/** Shift by calendar months in Bangkok, keeping the original day when the month allows it. */
export function addDemoMonths(start: number, months: number) {
  const date = bangkokDate(start);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date.getTime() - BANGKOK_OFFSET;
}
