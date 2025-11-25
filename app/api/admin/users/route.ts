import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: Request) {
  const supabase = await createClient()
  const url = new URL(req.url)

  const page = Number(url.searchParams.get('page') || 1)
  const limit = Number(url.searchParams.get('limit') || 10)
  const q = url.searchParams.get('q') || ''
  const role = url.searchParams.get('role') || 'all'
  const sortBy = url.searchParams.get('sortBy') || 'name'
  const sortDir = url.searchParams.get('sortDir') === 'desc' ? 'desc' : 'asc'

  const from = (page - 1) * limit
  const to = from + limit - 1

  let supabaseQuery = supabase.from('users').select('*', { count: 'exact' })

  // Search
  if (q) {
    supabaseQuery = supabaseQuery.or(`name.ilike.%${q}%,email.ilike.%${q}%`)
  }

  // Role Filter
  if (role !== 'all') {
    supabaseQuery = supabaseQuery.eq('role', role)
  }

  // Sorting
  supabaseQuery = supabaseQuery.order(sortBy, { ascending: sortDir === 'asc' })

  // Pagination
  supabaseQuery = supabaseQuery.range(from, to)

  const { data: users, count, error } = await supabaseQuery

  if (error) {
    console.error(error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    users: users || [],
    total: count || 0,
  })
}
