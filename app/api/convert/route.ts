import { NextRequest, NextResponse } from "next/server";
import { fetchAllTransactions } from "@/lib/helius";
import { classifyTransaction } from "@/lib/classify";
import { getHistoricalUsdPrice } from "@/lib/coingecko";
import { getHistoricalFxRate, SUPPORTED_CURRENCIES } from "@/lib/fxrates";

export interface ConvertedRow {
  date: string;
  signature: string;
  shortSig: string;
  description: string;
  tokenAmount: number;
  mint: string | null;
  usdValue: number | null;
  fiatValue: number | null;
  currency: string;
  isCredit: boolean;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { wallet, from, to, currency } = body;

  if (!wallet || !from || !to || !currency) {
    return NextResponse.json(
      { error: "wallet, from, to, currency required" },
      { status: 400 }
    );
  }

  const supported = SUPPORTED_CURRENCIES.find((c) => c.code === currency);
  if (!supported) {
    return NextResponse.json({ error: "Unsupported currency" }, { status: 400 });
  }

  const fromTs = Math.floor(new Date(from).getTime() / 1000);
  const toTs = Math.floor(new Date(to).getTime() / 1000);

  try {
    const txns = await fetchAllTransactions(wallet, fromTs, toTs);
    const classified = txns
      .map((tx) => classifyTransaction(tx, wallet))
      .filter(Boolean) as NonNullable<ReturnType<typeof classifyTransaction>>[];

    const rows: ConvertedRow[] = await Promise.all(
      classified.map(async (row) => {
        const usdPrice = row.mint
          ? await getHistoricalUsdPrice(row.mint, row.date)
          : null;
        const usdValue =
          usdPrice != null ? row.tokenAmount * usdPrice : null;
        const fxRate =
          usdValue != null
            ? await getHistoricalFxRate("USD", currency, row.date)
            : null;
        const fiatValue =
          usdValue != null && fxRate != null ? usdValue * fxRate : null;

        return {
          date: row.date.toISOString(),
          signature: row.signature,
          shortSig: row.signature.slice(0, 8) + "..." + row.signature.slice(-4),
          description: row.description,
          tokenAmount: row.tokenAmount,
          mint: row.mint,
          usdValue,
          fiatValue,
          currency,
          isCredit: row.isCredit,
        };
      })
    );

    const totalCredits = rows
      .filter((r) => r.isCredit && r.fiatValue != null)
      .reduce((s, r) => s + r.fiatValue!, 0);

    const totalDebits = rows
      .filter((r) => !r.isCredit && r.fiatValue != null)
      .reduce((s, r) => s + r.fiatValue!, 0);

    return NextResponse.json({
      wallet,
      from,
      to,
      currency,
      currencySymbol: supported.symbol,
      currencyName: supported.name,
      rows,
      totalCredits,
      totalDebits,
      netIncome: totalCredits - totalDebits,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
