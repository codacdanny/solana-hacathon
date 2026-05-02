import { USDC_MINT, USDT_MINT, SOL_MINT } from "./classify";

// CoinGecko free API — date format must be DD-MM-YYYY
const BASE = "https://api.coingecko.com/api/v3";

// Stable mapping for common Solana tokens
const MINT_TO_COINGECKO_ID: Record<string, string> = {
  [SOL_MINT]: "solana",
  [USDC_MINT]: "usd-coin",
  [USDT_MINT]: "tether",
  // Add more as needed
  MangoCzJ36AjZyKwVj3VnYU4GTonjfVEnJmvvWaxLac: "mango-markets",
  JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN: "jupiter-exchange-solana",
};

// In-memory cache: "mint:YYYY-MM-DD" → USD price
const priceCache = new Map<string, number>();

function toCoinGeckoDate(date: Date): string {
  const d = String(date.getUTCDate()).padStart(2, "0");
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const y = date.getUTCFullYear();
  return `${d}-${m}-${y}`;
}

function cacheKey(mint: string, date: Date): string {
  return `${mint}:${date.toISOString().slice(0, 10)}`;
}

export async function getHistoricalUsdPrice(
  mint: string,
  date: Date
): Promise<number | null> {
  // Stablecoins: always $1
  if (mint === USDC_MINT || mint === USDT_MINT) return 1.0;

  const key = cacheKey(mint, date);
  if (priceCache.has(key)) return priceCache.get(key)!;

  const coinId = MINT_TO_COINGECKO_ID[mint];
  if (!coinId) return null; // Unknown token — caller handles gracefully

  const cgDate = toCoinGeckoDate(date);
  const apiKey = process.env.COINGECKO_API_KEY;
  const headers: Record<string, string> = { accept: "application/json" };
  if (apiKey) headers["x-cg-demo-api-key"] = apiKey;

  try {
    const res = await fetch(
      `${BASE}/coins/${coinId}/history?date=${cgDate}&localization=false`,
      { headers, next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;

    const data = await res.json();
    const price: number | undefined = data?.market_data?.current_price?.usd;
    if (price == null) return null;

    priceCache.set(key, price);
    return price;
  } catch {
    return null;
  }
}
