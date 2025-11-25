import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { generateUniqueSlug } from '@/lib/utils'

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = createAdminClient()
  const { id } = await context.params

  const { data: car, error: fetchError } = await supabase
    .from('cars')
    .select('id, image_url')
    .eq('id', id)
    .maybeSingle()

  if (fetchError || !car) {
    return NextResponse.json({ error: 'Car not found' }, { status: 404 })
  }

  let fileName: string | null = null

  if (car.image_url) {
    const parts = car.image_url.split('/car-images/')
    if (parts.length > 1) {
      fileName = parts[1]
    }
  }

  const { error: deleteError } = await supabase
    .from('cars')
    .delete()
    .eq('id', id)

  if (deleteError) {
    return NextResponse.json({ error: 'Failed to delete car' }, { status: 500 })
  }

  if (fileName) {
    const { error: storageError } = await supabase.storage
      .from('car-images')
      .remove([fileName])

    if (storageError) {
      console.error('Storage delete failed:', storageError)
    }
  }

  return NextResponse.json({ success: true })
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = createAdminClient()
  const { id } = await context.params

  // Parse request JSON
  const body = await req.json()

  const {
    name,
    model,
    year,
    type,
    price_per_day,
    description,
    is_available,
    min_booking_amount,
    image_url,
  } = body

  const { data: existing, error: fetchErr } = await supabase
    .from('cars')
    .select('id, name, image_url, slug')
    .eq('id', id)
    .maybeSingle()

  if (fetchErr || !existing) {
    return NextResponse.json({ error: 'Car not found' }, { status: 404 })
  }

  let newSlug = existing.slug
  if (name && name !== existing.name) {
    newSlug = await generateUniqueSlug(name, supabase)
  }

  const { data, error } = await supabase
    .from('cars')
    .update({
      name,
      model,
      type,
      year,
      price_per_day,
      min_booking_amount,
      description,
      is_available,
      slug: newSlug,
      image_url: image_url ?? existing.image_url,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Car Update Error:', error)
    return NextResponse.json({ error: 'Failed to update car' }, { status: 500 })
  }

  return NextResponse.json(data)
}
