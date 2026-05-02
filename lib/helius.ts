const HELIUS_BASE = "https://api.helius.xyz/v0";

export interface HeliusTransfer {
  fromUserAccount: string;
  toUserAccount: string;
  amount: number;
}

export interface HeliusTokenTransfer {
  fromUserAccount: string;
  toUserAccount: string;
  fromTokenAccount: string;
  toTokenAccount: string;
  tokenAmount: number;
  decimals: number;
  mint: string;
  tokenStandard: string;
}

export interface HeliusTransaction {
  signature: string;
  timestamp: number;
  slot: number;
  type: string;
  source: string;
  fee: number;
  feePayer: string;
  nativeTransfers: HeliusTransfer[];
  tokenTransfers: HeliusTokenTransfer[];
  accountData: { account: string; nativeBalanceChange: number; tokenBalanceChanges: unknown[] }[];
  description: string;
}

export async function fetchTransactions(
  wallet: string,
  before?: string
): Promise<HeliusTransaction[]> {
  const apiKey = process.env.HELIUS_API_KEY;
  if (!apiKey) throw new Error("HELIUS_API_KEY not set");

  const params = new URLSearchParams({ "api-key": apiKey, limit: "100" });
  if (before) params.set("before", before);

  const res = await fetch(
    `${HELIUS_BASE}/addresses/${wallet}/transactions?${params}`,
    { next: { revalidate: 0 } }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Helius API error ${res.status}: ${text}`);
  }

  return res.json();
}

export async function fetchAllTransactions(
  wallet: string,
  fromTs: number,
  toTs: number
): Promise<HeliusTransaction[]> {
  const all: HeliusTransaction[] = [];
  let cursor: string | undefined;

  while (true) {
    const batch = await fetchTransactions(wallet, cursor);
    if (!batch.length) break;

    for (const tx of batch) {
      if (tx.timestamp < fromTs) return all;
      if (tx.timestamp <= toTs) all.push(tx);
    }

    if (batch.length < 100) break;
    cursor = batch[batch.length - 1].signature;
  }

  return all;
}
