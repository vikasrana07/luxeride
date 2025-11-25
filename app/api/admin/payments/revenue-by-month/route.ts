import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  // Example aggregating by month for last 12 months
  const { data, error } = await supabase.rpc("revenue_by_month"); // recommended: create rpc in Postgres
  // Fallback: raw SQL using supabase.from().select() with SQL snippet if RPC not available
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ data });
}
