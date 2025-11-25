import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'

export async function POST(req: Request) {
  const body = await req.json()
  const { bookingId, car, amount, type } = body

  const currency = (
    process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || 'INR'
  ).toLowerCase()

  // --- Create Stripe Checkout Session ---
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/booking-confirmation/${bookingId}`,
    cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/cars/${car.id}`,
    customer_email: body.email,
    metadata: {
      bookingId,
      type, // full or partial
    },
    line_items: [
      {
        price_data: {
          currency,
          product_data: {
            name:
              type === 'partial'
                ? `${car.name} - Advance Booking Fee`
                : `${car.name} - Full Payment`,
          },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      },
    ],
  })

  return NextResponse.json({ url: session.url })
}
