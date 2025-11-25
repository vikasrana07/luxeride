import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PUT(req: Request,  context: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await context.params 
  const body = await req.json()

  const { data, error } = await supabase
    .from('users')
    .update({
      name: body.name,
      email: body.email,
      role: body.role,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function DELETE(req: Request,  context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params 
  const supabase = await createClient()
  const { error } = await supabase
    .from('users')
    .delete()
    .eq('id', id)

  if (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
