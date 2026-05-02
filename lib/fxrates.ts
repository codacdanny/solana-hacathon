// ExchangeRate.host — free, no API key, historical FX data
// Frankfurter as fallback (also free, no key)

const fxCache = new Map<string, number>();

function cacheKey(from: string, to: string, date: Date): string {
  return `${from}:${to}:${date.toISOString().slice(0, 10)}`;
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

async function fetchFromExchangeRateHost(
  from: string,
  to: string,
  date: Date
): Promise<number | null> {
  try {
    const res = await fetch(
      `https://api.exchangerate.host/historical?date=${toIsoDate(date)}&base=${from}&currencies=${to}`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data?.rates?.[to] ?? null;
  } catch {
    return null;
  }
}

async function fetchFromFrankfurter(
  from: string,
  to: string,
  date: Date
): Promise<number | null> {
  try {
    const res = await fetch(
      `https://api.frankfurter.app/${toIsoDate(date)}?from=${from}&to=${to}`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data?.rates?.[to] ?? null;
  } catch {
    return null;
  }
}

export async function getHistoricalFxRate(
  from: string,
  to: string,
  date: Date
): Promise<number> {
  if (from === to) return 1;

  const key = cacheKey(from, to, date);
  if (fxCache.has(key)) return fxCache.get(key)!;

  // Try primary source, fall back to Frankfurter (note: Frankfurter doesn't support NGN)
  let rate =
    (await fetchFromExchangeRateHost(from, to, date)) ??
    (await fetchFromFrankfurter(from, to, date));

  // If all else fails, use 1 (USD=USD passthrough for unknown pairs)
  if (rate == null) rate = 1;

  fxCache.set(key, rate);
  return rate;
}

export const SUPPORTED_CURRENCIES = [
  { code: "NGN", symbol: "₦", name: "Nigerian Naira" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GHS", symbol: "₵", name: "Ghanaian Cedi" },
  { code: "KES", symbol: "KSh", name: "Kenyan Shilling" },
];
