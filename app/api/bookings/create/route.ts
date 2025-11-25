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
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Convert to Date objects
    const start = new Date(startDate)
    const end = new Date(endDate)

    if (end <= start) {
      return NextResponse.json(
        { error: 'End date must be after start date.' },
        { status: 400 }
      )
    }

    // ================================
    // 🔥 1. SERVER-SIDE DATE OVERLAP VALIDATION
    // ================================
    const { data: overlappingBookings, error: overlapError } = await supabase
      .from('bookings')
      .select('id, start_date, end_date')
      .eq('car_id', carId)
      .or(
        `and(start_date.lte.${endDate},end_date.gte.${startDate})`
      )

    if (overlapError) {
      console.error('❌ Overlap check failed:', overlapError)
      return NextResponse.json({ error: 'Could not validate booking' }, { status: 500 })
    }

    if (overlappingBookings.length > 0) {
      return NextResponse.json(
        { error: 'Car is already booked for the selected dates.' },
        { status: 400 }
      )
    }

    // ================================
    // 🔥 2. FETCH CAR DETAILS
    // ================================
    const { data: car, error: carError } = await supabase
      .from('cars')
      .select('id, name, min_booking_amount')
      .eq('id', carId)
      .single()

    if (carError || !car) {
      return NextResponse.json({ error: 'Car not found' }, { status: 404 })
    }

    // ================================
    // 🔥 3. PAYMENT LOGIC
    // ================================
    const amountPaid =
      paymentOption === 'partial'
        ? car.min_booking_amount ?? totalPrice * 0.25
        : totalPrice

    const paymentStatus = 'Pending'

    // ================================
    // 🔥 4. INSERT BOOKING
    // ================================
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

    // ================================
    // 🔥 5. RETURN STRIPE CHECKOUT PAYLOAD
    // ================================
    return NextResponse.json(
      {
        booking,
        stripeSessionPayload: {
          bookingId: booking.id,
          car,
          amount: amountPaid,
          email: user.email,
          type: paymentOption,
        },
      },
      { status: 201 }
    )
  } catch (err: any) {
    console.error('⚠️ Server error:', err.message)
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
