import { createClient } from '@supabase/supabase-js'

import { NextResponse } from 'next/server'

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
    const { id } = await context.params
 
    // Car
    const { data: car, error: carError } = await supabase
      .from('cars')
      .select('*')
      .eq('slug', id)
      .single()

    if (carError || !car) {
      return NextResponse.json({ error: 'Car not found' }, { status: 404 })
    }

    // Reviews with user info
    const { data: reviews } = await supabase
      .from('reviews')
      .select('*, user:users(name, id)')
      .eq('car_id', id)
      .order('date', { ascending: false })

    // All bookings of this car (for disabling calendar dates)
    const { data: bookings } = await supabase
      .from('bookings')
      .select('*')
      .eq('car_id', id)

    return NextResponse.json({
      car,
      reviews,
      bookings
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
