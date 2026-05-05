# ChainStatement

Turn any Solana wallet into a formal PDF transaction statement in local currency (NGN, USD, GBP, etc.) with historical exchange rates on every line item. Built for crypto freelancers who need proof of income for banks, visa offices, or landlords.

**Hackathon:** Colosseum · **Revenue:** $3 per PDF export

---

## What's Built

```
chainstement/
├── lib/
│   ├── helius.ts          # Fetch wallet transactions (Helius Enhanced API)
│   ├── classify.ts        # Map Helius tx types → statement rows
│   ├── coingecko.ts       # Historical USD price per token per date
│   ├── fxrates.ts         # Historical USD→NGN/GBP/EUR (ExchangeRate.host)
│   └── pdf-template.tsx   # Bank-statement PDF layout (@react-pdf/renderer)
├── app/
│   ├── page.tsx                               # Landing page
│   ├── statement/page.tsx                     # Builder UI (connect → preview → pay)
│   ├── statement/success/page.tsx             # Post-payment download page
│   └── api/
│       ├── transactions/route.ts              # GET: fetch + classify txns
│       ├── convert/route.ts                   # POST: full pipeline (txns → fiat values)
│       ├── generate-pdf/route.ts              # POST: return PDF buffer directly
│       ├── generate-pdf/from-session/route.ts # GET: verify Stripe → deliver PDF
│       └── checkout/route.ts                  # POST: create $3 Stripe session
└── components/
    ├── WalletButton.tsx    # Phantom/Backpack connect button
    └── WalletProvider.tsx  # Solana wallet adapter context
```

---

## Setup (do this before running)

### 1. Get a Helius API key (free)

1. Go to https://helius.dev and sign up
2. Create an app — choose **mainnet**
3. Copy your API key
4. Add it to `.env.local`:

```
HELIUS_API_KEY=your_key_here
```

Free tier gives you 1M credits/month. Each transaction fetch costs ~1 credit. More than enough to start.

### 2. Get Stripe keys (free test keys)

1. Go to https://stripe.com and sign up
2. In the dashboard, go to **Developers → API keys**
3. Copy your **Publishable key** and **Secret key** (use the test keys to start)
4. Add to `.env.local`:

```
STRIPE_SECRET_KEY=sk_test_xxxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxx
```

For the webhook secret, you need the Stripe CLI:

```bash
# Install Stripe CLI: https://stripe.com/docs/stripe-cli
stripe login
stripe listen --forward-to localhost:3000/api/checkout
# Copy the webhook signing secret it prints and add it:
# STRIPE_WEBHOOK_SECRET=whsec_xxxx
```

> **Note:** For the hackathon demo, you can skip webhooks entirely. The PDF delivery
> route (`/api/generate-pdf/from-session`) verifies payment status directly via the
> Stripe session ID — no webhook needed.

### 3. Full `.env.local` example

```env
HELIUS_API_KEY=your_helius_api_key
COINGECKO_API_KEY=                           # optional — leave blank, free tier works
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_secret      # optional for local dev
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Running locally

```bash
npm install
npm run dev
# Open http://localhost:3000
```

---

## Testing the full flow

You don't need a wallet with real funds. Use any **public Solana address** — look one up on https://solscan.io.

**Test card for Stripe:** `4242 4242 4242 4242` · any future expiry · any CVC

**End-to-end checklist:**
- [ ] Install Phantom wallet from https://phantom.app and connect it
- [ ] Go to `/statement`, select date range (e.g. Jan 2024 – Dec 2024) and currency NGN
- [ ] Click "Preview Statement" — transactions load in the table
- [ ] At least one row should show a fiat value (not N/A)
- [ ] Click "Download PDF — $3" → Stripe Checkout opens
- [ ] Pay with test card → redirected to `/statement/success`
- [ ] PDF downloads with the bank statement layout
- [ ] Open PDF — verify dates, descriptions, and fiat values look correct

**Verifying a row manually:**
1. Copy the short signature from any row (e.g. `3xKt7pQm...a9Rz`)
2. Search it on https://solscan.io — confirm date and token amount match
3. Check CoinGecko for the token price on that date: https://coingecko.com/en/coins/solana/historical_data
4. Formula: `token_amount × usd_price × ngn_rate = fiat_value`

---

## Deploying to Vercel (free)

```bash
npm install -g vercel
vercel
```

Then add all `.env.local` variables in the Vercel dashboard under **Settings → Environment Variables**. Update `NEXT_PUBLIC_APP_URL` to your live Vercel URL.

---

## Adding more SPL tokens

If users have tokens beyond SOL/USDC/USDT, add them in `lib/coingecko.ts`:

```typescript
const MINT_TO_COINGECKO_ID: Record<string, string> = {
  [SOL_MINT]: "solana",
  [USDC_MINT]: "usd-coin",
  [USDT_MINT]: "tether",
  // Add any SPL token — find the CoinGecko ID at coingecko.com/en/coins/{name}
  "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN": "jupiter-exchange-solana",
};
```

Unknown tokens show as `N/A` in the statement — handled gracefully, won't crash.

---

## Week 3–4 improvements (post-hackathon)

- **QR code per row** — links directly to Solscan for each transaction. Adds legitimacy. Use `qrcode.react`.
- **Email delivery** — send the PDF after payment via Resend (free: 3000 emails/month). `npm install resend`
- **$15/month unlimited tier** — add a Stripe subscription product. Store paid sessions in Postgres (Neon free tier).
- **Multi-wallet** — aggregate 2–3 wallets into one statement (useful for freelancers with multiple addresses).
- **Verification page** — public URL where institutions can verify the statement against on-chain data.

---

## Colosseum demo script

1. Show the problem — screenshot of a Superteam Earn contributor in Nigeria who can't prove their income to a bank
2. Connect wallet → select NGN → click "Preview Statement"
3. Show the transaction table loading with real fiat values
4. Click "Download PDF — $3" → Stripe → success → PDF opens
5. Show the PDF looks like a real bank statement
6. Pick one row, open Solscan, show the transaction matches exactly
7. Close: "$3 per statement, zero competition, millions of crypto earners globally need this"

---

## Tech stack

| Layer | Tool |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | TailwindCSS v4 |
| Wallet | Solana wallet adapter (Phantom, Solflare) |
| Transactions | Helius Enhanced Transactions API |
| Token prices | CoinGecko historical price API (free tier) |
| FX rates | ExchangeRate.host + Frankfurter (both free, no key needed) |
| PDF | @react-pdf/renderer |
| Payments | Stripe Checkout |
| Deployment | Vercel |
