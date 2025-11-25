import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // ✅ Create server-side Supabase client
    const supabase = await createClient()

    // ✅ Get logged-in user securely (via cookies)
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // ✅ Fetch bookings with related car details
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select(
        `
        id,
        start_date,
        end_date,
        total_price,
        amount_paid,
        payment_status,
        created_at,
        car:cars (
          id,
          name,
          model,
          image_url
        )
      `
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('❌ Fetch bookings error:', error.message)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // ✅ Return success JSON
    return NextResponse.json({ bookings }, { status: 200 })
  } catch (err: any) {
    console.error('⚠️ Unexpected API error:', err.message)
    return NextResponse.json(
      { error: 'Unexpected server error' },
      { status: 500 }
    )
  }
}
