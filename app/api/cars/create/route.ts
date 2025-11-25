import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { carId, startDate, endDate, totalPrice, paymentOption } =
      await req.json()

    if (!carId || !startDate || !endDate || !totalPrice) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // ✅ Fetch car details (for price & min booking validation)
    const { data: car, error: carError } = await supabase
      .from('cars')
      .select('id, name, min_booking_amount')
      .eq('id', carId)
      .single()

    if (carError || !car) {
      return NextResponse.json({ error: 'Car not found' }, { status: 404 })
    }

    // ✅ Calculate amount to pay now
    const amountPaid =
      paymentOption === 'partial'
        ? car.min_booking_amount ?? totalPrice * 0.25 // fallback if min_booking_amount not set
        : totalPrice

    const paymentStatus =
      paymentOption === 'full'
        ? 'Fully Paid'
        : amountPaid < totalPrice
        ? 'Partially Paid'
        : 'Fully Paid'

    // ✅ Insert booking record
    const { data: booking, error } = await supabase
      .from('bookings')
      .insert({
        user_id: user.id,
        car_id: carId,
        start_date: startDate,
        end_date: endDate,
        total_price: totalPrice,
        amount_paid: amountPaid,
        payment_option: paymentOption,
        payment_status: paymentStatus,
      })
      .select('*')
      .single()

    if (error) {
      console.error('❌ Booking creation error:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ booking }, { status: 201 })
  } catch (err: any) {
    console.error('⚠️ Server error:', err.message)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
