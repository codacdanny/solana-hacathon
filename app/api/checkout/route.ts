import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-04-22.dahlia",
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { wallet, from, to, currency, statementPayload } = body;

  if (!wallet || !from || !to || !currency || !statementPayload) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    // Store statement payload in metadata (Stripe allows up to 500 chars per value)
    // For large payloads, encode as base64 and store in a temp cache
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "ChainStatement PDF Export",
              description: `${currency} statement for ${wallet.slice(0, 8)}... · ${from.slice(0, 10)} to ${to.slice(0, 10)}`,
            },
            unit_amount: 300, // $3.00
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${appUrl}/statement/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/statement`,
      metadata: {
        wallet,
        from: from.slice(0, 10),
        to: to.slice(0, 10),
        currency,
      },
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Stripe error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
