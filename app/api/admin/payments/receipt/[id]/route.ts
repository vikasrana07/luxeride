// app/api/admin/payments/receipt/[id]/route.ts
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // payment id from stripe_payments table
  const supabase = await createClient();
  const { data } = await supabase.from("stripe_payments").select("stripe_payment_intent, stripe_session_id").eq("id", id).single();

  const paymentIntentId = data?.stripe_payment_intent;
  if (!paymentIntentId) return NextResponse.json({ error: "No payment intent" }, { status: 404 });

  // Fetch payment intent from Stripe
  const pi = await stripe.paymentIntents.retrieve(paymentIntentId, { expand: ["charges.data.balance_transaction"] });
  const charge = pi.charges?.data?.[0];
  const receiptUrl = (charge as any)?.receipt_url;

  if (!receiptUrl) return NextResponse.json({ error: "Receipt not available" }, { status: 404 });

  // redirect to Stripe-hosted receipt
  return NextResponse.redirect(receiptUrl);
}
