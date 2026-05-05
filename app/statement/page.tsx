"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletButton } from "@/components/WalletButton";
import { SUPPORTED_CURRENCIES } from "@/lib/fxrates";
import type { ConvertedRow } from "@/app/api/convert/route";
import Link from "next/link";

interface StatementResult {
  wallet: string;
  from: string;
  to: string;
  currency: string;
  currencySymbol: string;
  currencyName: string;
  rows: ConvertedRow[];
  totalCredits: number;
  totalDebits: number;
  netIncome: number;
}

function fmt(value: number | null, symbol: string) {
  if (value == null) return "N/A";
  return `${symbol}${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function StatementPage() {
  const { publicKey } = useWallet();
  const wallet = publicKey?.toBase58() ?? "";

  const today = new Date();
  const oneYearAgo = new Date(today);
  oneYearAgo.setFullYear(today.getFullYear() - 1);

  const [from, setFrom] = useState(oneYearAgo.toISOString().slice(0, 10));
  const [to, setTo] = useState(today.toISOString().slice(0, 10));
  const [currency, setCurrency] = useState("NGN");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<StatementResult | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  async function generate() {
    if (!wallet) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet, from, to, currency }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load transactions");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function checkout() {
    if (!result) return;
    setCheckingOut(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wallet: result.wallet,
          from: result.from,
          to: result.to,
          currency: result.currency,
          statementPayload: result,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      if (data.url) window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-white/10 px-6 py-4 flex items-center justify-between max-w-5xl mx-auto">
        <Link href="/" className="font-bold tracking-widest text-sm">CHAINSTEMENT</Link>
        <WalletButton className="text-sm bg-white/10 border border-white/20 text-white px-4 py-2 rounded-full font-medium hover:bg-white/15 transition" />
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Generate Statement</h1>
        <p className="text-gray-400 mb-10">
          Connect your wallet, configure the period and currency, then preview before paying.
        </p>

        {/* Builder card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-8">
          {!wallet ? (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-6">Connect your Phantom or Backpack wallet to continue.</p>
              <WalletButton className="bg-green-500 text-gray-950 px-6 py-3 rounded-full font-bold hover:bg-green-400 transition" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Wallet display */}
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Wallet</label>
                <div className="font-mono text-sm text-green-400 bg-green-500/10 border border-green-500/20 px-4 py-3 rounded-xl break-all">
                  {wallet}
                </div>
              </div>

              {/* Date range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">From</label>
                  <input
                    type="date"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-green-500/50"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">To</label>
                  <input
                    type="date"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-green-500/50"
                  />
                </div>
              </div>

              {/* Currency */}
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Output Currency</label>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      onClick={() => setCurrency(c.code)}
                      className={`py-2 px-3 rounded-xl text-sm font-medium border transition ${
                        currency === c.code
                          ? "bg-green-500 border-green-500 text-gray-950"
                          : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                      }`}
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={generate}
                disabled={loading}
                className="w-full bg-green-500 text-gray-950 py-4 rounded-xl font-bold text-lg hover:bg-green-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Loading transactions…" : "Preview Statement"}
              </button>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-6 py-4 rounded-xl mb-8 text-sm">
            {error}
          </div>
        )}

        {/* Results preview */}
        {result && (
          <div>
            {/* Summary */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label: "Total Credits", value: fmt(result.totalCredits, result.currencySymbol), color: "text-green-400" },
                { label: "Total Debits", value: fmt(result.totalDebits, result.currencySymbol), color: "text-red-400" },
                { label: "Net Income", value: fmt(result.netIncome, result.currencySymbol), color: "text-white" },
              ].map((s) => (
                <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-5 text-center">
                  <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">{s.label}</p>
                  <p className={`text-xl font-bold font-mono ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Transaction table */}
            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden mb-6">
              <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                <h2 className="font-semibold">Transactions ({result.rows.length})</h2>
                <span className="text-xs text-gray-500">
                  {result.currencyName} · Historical rates
                </span>
              </div>

              {result.rows.length === 0 ? (
                <div className="px-6 py-12 text-center text-gray-500">
                  No transactions found in this date range.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/5">
                        <th className="text-left px-6 py-3 text-xs uppercase tracking-widest text-gray-500">Date</th>
                        <th className="text-left px-6 py-3 text-xs uppercase tracking-widest text-gray-500">Description</th>
                        <th className="text-left px-4 py-3 text-xs uppercase tracking-widest text-gray-500">Ref</th>
                        <th className="text-right px-6 py-3 text-xs uppercase tracking-widest text-gray-500">Debit</th>
                        <th className="text-right px-6 py-3 text-xs uppercase tracking-widest text-gray-500">Credit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.map((row, i) => (
                        <tr key={row.signature + i} className="border-b border-white/5 hover:bg-white/3">
                          <td className="px-6 py-3 text-gray-300 whitespace-nowrap">{fmtDate(row.date)}</td>
                          <td className="px-6 py-3 text-gray-200">{row.description}</td>
                          <td className="px-4 py-3 font-mono text-xs text-gray-500">{row.shortSig}</td>
                          <td className="px-6 py-3 text-right text-red-400">
                            {!row.isCredit ? fmt(row.fiatValue, result.currencySymbol) : ""}
                          </td>
                          <td className="px-6 py-3 text-right text-green-400 font-medium">
                            {row.isCredit ? fmt(row.fiatValue, result.currencySymbol) : ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Pay CTA */}
            {result.rows.length > 0 && (
              <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-8 text-center">
                <h3 className="text-xl font-bold mb-2">Download your PDF statement</h3>
                <p className="text-gray-400 text-sm mb-6">
                  Formal document · Historical exchange rates · Verified on Solscan
                </p>
                <button
                  onClick={checkout}
                  disabled={checkingOut}
                  className="bg-green-500 text-gray-950 px-8 py-4 rounded-full font-bold text-lg hover:bg-green-400 transition disabled:opacity-50"
                >
                  {checkingOut ? "Redirecting to payment…" : "Download PDF — $3"}
                </button>
                <p className="text-gray-600 text-xs mt-3">Powered by Stripe · Card or Apple/Google Pay</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
