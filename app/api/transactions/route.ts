import { NextRequest, NextResponse } from "next/server";
import { fetchAllTransactions } from "@/lib/helius";
import { classifyTransaction } from "@/lib/classify";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const wallet = searchParams.get("wallet");
  const from = searchParams.get("from"); // ISO date string
  const to = searchParams.get("to");

  if (!wallet || !from || !to) {
    return NextResponse.json(
      { error: "wallet, from, and to are required" },
      { status: 400 }
    );
  }

  const fromTs = Math.floor(new Date(from).getTime() / 1000);
  const toTs = Math.floor(new Date(to).getTime() / 1000);

  try {
    const txns = await fetchAllTransactions(wallet, fromTs, toTs);
    const rows = txns
      .map((tx) => classifyTransaction(tx, wallet))
      .filter(Boolean);

    return NextResponse.json({ rows, total: rows.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
