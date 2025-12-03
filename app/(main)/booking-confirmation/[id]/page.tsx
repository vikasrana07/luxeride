import CurrencySymbol from '@/components/CurrencySymbol'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export default async function BookingConfirmation({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { id } = await params
  const { data: booking } = await supabase
    .from('bookings')
    .select('*, car:cars(name, model, image_url)')
    .eq('id', id)
    .single()
  
  if (!booking) return notFound()

  return (
    <div className="container mx-auto py-16 text-center text-white">
      <h1 className="text-4xl font-bold mb-6">🎉 Booking Confirmed!</h1>
      <p className="text-lg text-brand-light mb-4">
        You successfully booked <strong>{booking.car.name}</strong> (
        {booking.car.model})
      </p>
      <p className="text-brand-light mb-2">
        Booking Dates: {booking.start_date} → {booking.end_date}
      </p>
      <p className="text-brand-light mb-6">
        Amount Paid: <CurrencySymbol code={currency} />{booking.amount_paid.toLocaleString()} / <CurrencySymbol code={currency} />
        {booking.total_price.toLocaleString()}
      </p>
      <Link
        href="/my-bookings"
        className="inline-block bg-brand-accent py-3 px-6 rounded-lg text-white font-semibold hover:bg-brand-light hover:text-brand-primary transition-colors"
      >
        View My Bookings
      </Link>
    </div>
  )
}
