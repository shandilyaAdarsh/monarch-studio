import { NextResponse } from "next/server";
import { isStripeConfigured } from "@/lib/supabase/config";
import Stripe from "stripe";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { items, email, shipping_cents = 0 } = body as {
      items: { name: string; unit_price_cents: number; quantity: number }[];
      email: string;
      shipping_cents?: number;
    };

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    if (!isStripeConfigured) {
      return NextResponse.json({
        mode: "demo",
        message:
          "Stripe test credentials are not configured. No payment was processed.",
      });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      line_items: [
        ...items.map((item) => ({
          price_data: {
            currency: "usd",
            product_data: { name: item.name },
            unit_amount: item.unit_price_cents,
          },
          quantity: item.quantity,
        })),
        ...(shipping_cents > 0
          ? [
              {
                price_data: {
                  currency: "usd",
                  product_data: { name: "Shipping" },
                  unit_amount: shipping_cents,
                },
                quantity: 1,
              },
            ]
          : []),
      ],
      success_url: `${siteUrl}/checkout?stripe=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/checkout?stripe=cancelled`,
    });

    return NextResponse.json({ mode: "stripe", url: session.url, sessionId: session.id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Checkout error" },
      { status: 500 }
    );
  }
}
