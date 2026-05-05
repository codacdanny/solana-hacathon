import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-white/10 px-6 py-4 flex items-center justify-between max-w-5xl mx-auto">
        <span className="font-bold tracking-widest text-sm">CHAINSTEMENT</span>
        <Link
          href="/statement"
          className="text-sm bg-white text-gray-950 px-4 py-2 rounded-full font-semibold hover:bg-gray-100 transition"
        >
          Generate Statement →
        </Link>
      </nav>

      {/* Hero */}
      <section className="max-w-3xl mx-auto px-6 pt-24 pb-16 text-center">
        <div className="inline-block bg-green-500/10 border border-green-500/20 text-green-400 text-xs px-3 py-1 rounded-full mb-6 font-medium">
          Built on Solana · Verified on-chain
        </div>
        <h1 className="text-5xl font-bold leading-tight mb-6 tracking-tight">
          Prove your crypto income
          <br />
          <span className="text-green-400">in any currency.</span>
        </h1>
        <p className="text-gray-400 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
          Connect your Solana wallet. Select a date range and currency. Get a
          formal PDF statement with every transaction converted to Naira, Dollars,
          or Pounds at the exact exchange rate on the day it happened.
        </p>
        <Link
          href="/statement"
          className="inline-block bg-green-500 text-gray-950 px-8 py-4 rounded-full font-bold text-lg hover:bg-green-400 transition"
        >
          Generate your statement — $3
        </Link>
        <p className="text-gray-600 text-sm mt-4">No account needed. Pay once, download instantly.</p>
      </section>

      {/* How it works */}
      <section className="max-w-4xl mx-auto px-6 py-16 border-t border-white/5">
        <h2 className="text-2xl font-bold mb-12 text-center">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Connect your wallet",
              body: "Link Phantom or Backpack. We only read your transaction history — never your keys.",
            },
            {
              step: "02",
              title: "Pick your period & currency",
              body: "Choose any date range and your local currency: NGN, USD, GBP, EUR, GHS, or KES.",
            },
            {
              step: "03",
              title: "Download your PDF",
              body: "Pay $3, receive a formal statement with historical exchange rates on every line item.",
            },
          ].map((item) => (
            <div key={item.step} className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <span className="text-green-400 font-mono text-sm font-bold">{item.step}</span>
              <h3 className="font-bold text-lg mt-2 mb-2">{item.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Use cases */}
      <section className="max-w-4xl mx-auto px-6 py-16 border-t border-white/5">
        <h2 className="text-2xl font-bold mb-8 text-center">Who uses ChainStatement</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              icon: "🏦",
              title: "Proof of income for banks",
              body: "Show your USDC earnings history to open a business account or apply for a loan.",
            },
            {
              icon: "✈️",
              title: "Visa applications",
              body: "Demonstrate consistent income in your local currency for embassy requirements.",
            },
            {
              icon: "🏠",
              title: "Rental agreements",
              body: "Prove income to landlords who require 3–6 months of financial statements.",
            },
            {
              icon: "📊",
              title: "Tax documentation",
              body: "File your crypto income taxes with a clean record of earnings in your local currency.",
            },
          ].map((item) => (
            <div key={item.title} className="flex gap-4 p-5 bg-white/[0.03] rounded-xl border border-white/5">
              <span className="text-2xl mt-0.5">{item.icon}</span>
              <div>
                <h3 className="font-semibold mb-1">{item.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust */}
      <section className="max-w-4xl mx-auto px-6 py-16 border-t border-white/5">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
          <h2 className="text-xl font-bold mb-3">Every transaction is verifiable</h2>
          <p className="text-gray-400 text-sm max-w-xl mx-auto leading-relaxed">
            ChainStatement reads from the Solana blockchain — an immutable public ledger. Every line
            in your statement includes a transaction reference that anyone can verify at{" "}
            <a href="https://solscan.io" target="_blank" className="text-green-400 underline">
              solscan.io
            </a>
            . We don&apos;t hold your funds or store your wallet data.
          </p>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="max-w-3xl mx-auto px-6 py-20 text-center border-t border-white/5">
        <h2 className="text-3xl font-bold mb-4">Ready to generate your statement?</h2>
        <p className="text-gray-400 mb-8">Takes less than 2 minutes. $3 per export.</p>
        <Link
          href="/statement"
          className="inline-block bg-green-500 text-gray-950 px-8 py-4 rounded-full font-bold text-lg hover:bg-green-400 transition"
        >
          Get started →
        </Link>
      </section>

      <footer className="border-t border-white/5 px-6 py-8 text-center text-gray-600 text-xs max-w-5xl mx-auto">
        ChainStatement · Blockchain transaction statements for the real world ·{" "}
        <span className="text-gray-500">
          Not an official bank statement. Transaction data sourced from Solana blockchain via Helius.
        </span>
      </footer>
    </main>
  );
}
