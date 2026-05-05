import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { renderToBuffer } from "@react-pdf/renderer";
import { StatementDocument } from "@/lib/pdf-template";
import { fetchAllTransactions } from "@/lib/helius";
import { classifyTransaction } from "@/lib/classify";
import { getHistoricalUsdPrice } from "@/lib/coingecko";
import { getHistoricalFxRate, SUPPORTED_CURRENCIES } from "@/lib/fxrates";
import type { ConvertedRow } from "@/app/api/convert/route";
import React from "react";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-04-22.dahlia",
});

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id");
  if (!sessionId) {
    return NextResponse.json({ error: "session_id required" }, { status: 400 });
  }

  // Verify payment succeeded
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid") {
    return NextResponse.json({ error: "Payment not confirmed" }, { status: 402 });
  }

  const { wallet, from, to, currency } = session.metadata ?? {};
  if (!wallet || !from || !to || !currency) {
    return NextResponse.json({ error: "Missing metadata" }, { status: 400 });
  }

  const supported = SUPPORTED_CURRENCIES.find((c) => c.code === currency);
  if (!supported) {
    return NextResponse.json({ error: "Unsupported currency" }, { status: 400 });
  }

  const fromTs = Math.floor(new Date(from).getTime() / 1000);
  const toTs = Math.floor(new Date(to).getTime() / 1000);

  const txns = await fetchAllTransactions(wallet, fromTs, toTs);
  const classified = txns
    .map((tx) => classifyTransaction(tx, wallet))
    .filter(Boolean) as NonNullable<ReturnType<typeof classifyTransaction>>[];

  const rows: ConvertedRow[] = await Promise.all(
    classified.map(async (row) => {
      const usdPrice = row.mint ? await getHistoricalUsdPrice(row.mint, row.date) : null;
      const usdValue = usdPrice != null ? row.tokenAmount * usdPrice : null;
      const fxRate = usdValue != null ? await getHistoricalFxRate("USD", currency, row.date) : null;
      const fiatValue = usdValue != null && fxRate != null ? usdValue * fxRate : null;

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

  const totalCredits = rows.filter((r) => r.isCredit && r.fiatValue != null).reduce((s, r) => s + r.fiatValue!, 0);
  const totalDebits = rows.filter((r) => !r.isCredit && r.fiatValue != null).reduce((s, r) => s + r.fiatValue!, 0);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const buffer = await renderToBuffer(
    React.createElement(StatementDocument, {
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
      generatedAt: new Date().toISOString(),
    }) as any
  );

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="chainstement-${wallet.slice(0, 6)}-${currency}.pdf"`,
    },
  });
}
