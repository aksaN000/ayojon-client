export function dateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function fromKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function daysInclusive(from: string, to: string) {
  return Math.round((Date.UTC(...(to.split("-").map(Number) as [number, number, number])) - Date.UTC(...(from.split("-").map(Number) as [number, number, number]))) / 86400000) + 1;
}
