import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(req: Request) {
  const supabase = await createClient()
  const { ids } = await req.json()

  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json(
      { error: "Invalid or empty IDs array" },
      { status: 400 }
    )
  }

  const { error } = await supabase
    .from('users')
    .delete()
    .in('id', ids)

  if (error) {
    console.error(error)
    return NextResponse.json(
      { error: "Failed to delete selected users" },
      { status: 500 }
    )
  }

  return NextResponse.json({ success: true })
}
