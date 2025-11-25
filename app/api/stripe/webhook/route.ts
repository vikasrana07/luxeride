import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  const signature = req.headers.get('stripe-signature')!
  const rawBody = await req.text()

  let event
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err: any) {
    console.error('❌ Stripe signature error:', err.message)
    return new Response(`Webhook Error: ${err.message}`, { status: 400 })
  }

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY! // MUST be correct
  )

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const bookingId = session.metadata?.bookingId
    const type = session.metadata?.type

    const amount = session.amount_total! / 100

    const { data: bookingData, error: fetchError } = await supabaseAdmin
      .from('bookings')
      .select('amount_paid')
      .eq('id', bookingId)
      .single()

    if (fetchError) {
      console.error('❌ Error fetching booking:', fetchError)
    }

    const oldAmount = bookingData?.amount_paid || 0
    const totalAmountPaid = oldAmount + amount

    const paymentStatus =
      type === 'full'
        ? 'Fully Paid'
        : type === 'partial'
        ? 'Partially Paid'
        : 'Fully Paid'
    const { error: bookingError } = await supabaseAdmin
      .from('bookings')
      .update({
        payment_status: paymentStatus,
        amount_paid: totalAmountPaid,
      })
      .eq('id', bookingId)

    if (bookingError) {
      console.error('❌ Error updating booking:', bookingError)
    }

    const { error: insertError } = await supabaseAdmin
      .from('stripe_payments')
      .insert({
        booking_id: bookingId,
        stripe_session_id: session.id,
        stripe_payment_intent: session.payment_intent,
        amount,
        status: 'paid',
        payment_type: type,
      })

    if (insertError) console.error('❌ Insert Error:', insertError)
  }

  return NextResponse.json({ received: true })
}
