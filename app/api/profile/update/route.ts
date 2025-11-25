import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const supabase = await createClient()
  const { name, phone } = await req.json()

  // ✅ Get authenticated user securely from cookies
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  // ✅ Update auth metadata (auth.users)
  const { error: authError } = await supabase.auth.updateUser({
    data: { name, phone },
  })
  if (authError) {
    console.error('Auth update error:', authError.message)
    return NextResponse.json({ error: authError.message }, { status: 400 })
  }

  // ✅ Update users table
  const { error: dbError } = await supabase
    .from('users')
    .update({ name, phone })
    .eq('id', user.id)

  if (dbError) {
    console.error('DB update error:', dbError.message)
    return NextResponse.json({ error: dbError.message }, { status: 400 })
  }

  return NextResponse.json({ success: true })
}
