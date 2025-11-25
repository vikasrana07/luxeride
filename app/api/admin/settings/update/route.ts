import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const supabase = createAdminClient();
  const body = await req.json();

  const { currency, site_title, site_description, meta_keywords } = body;

  // STEP 1: Fetch existing settings row
  const { data: existing } = await supabase
    .from("settings")
    .select("*")
    .limit(1)
    .single();

  // STEP 2A: If row exists → UPDATE it
  if (existing) {
    const { data, error } = await supabase
      .from("settings")
      .update({
        currency,
        site_title,
        site_description,
        meta_keywords,
        updated_at: new Date(),
      })
      .eq("id", existing.id)
      .select()
      .single();

    if (error)
      return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ success: true, settings: data });
  }

  // STEP 2B: If no row exists → INSERT new one
  const { data: inserted, error: insertError } = await supabase
    .from("settings")
    .insert([
      {
        currency,
        site_title,
        site_description,
        meta_keywords,
        updated_at: new Date(),
      },
    ])
    .select()
    .single();

  if (insertError)
    return NextResponse.json({ error: insertError.message }, { status: 500 });

  return NextResponse.json({ success: true, settings: inserted });
}
