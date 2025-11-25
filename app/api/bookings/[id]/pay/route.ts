import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()
  const { id } = await context.params

  console.log('Processing payment for booking ID:', id)
  const { data: booking } = await supabase
    .from('bookings')
    .select('*, car:cars(*)')
    .eq('id', id)
    .single()

  if (!booking)
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 })

  const remainingAmount = booking.total_price - booking.amount_paid

  if (remainingAmount <= 0)
    return NextResponse.json({ error: 'Nothing to pay' }, { status: 400 })

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/my-bookings`,
    cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/my-bookings`,
    customer_email: booking.user_email,
    metadata: {
      bookingId: booking.id,
      type: 'remaining',
    },
    line_items: [
      {
        price_data: {
          currency: 'inr',
          product_data: { name: `${booking.car.name} - Remaining Balance` },
          unit_amount: Math.round(remainingAmount * 100),
        },
        quantity: 1,
      },
    ],
  })

  return NextResponse.json({ url: session.url })
}
