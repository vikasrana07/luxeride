// app/api/admin/payments/kpis/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  // Total revenue
  const { data: totalData } = await supabase.rpc("sum_payments"); // optional RPC or query below
  // We'll use inline selects:
  const [{ data: totalRes }] = await Promise.all([
    supabase.from("stripe_payments").select("sum(amount)").single(),
  ]);

  const totalRevenue = totalRes?.sum ?? 0;

  // Paid / Pending counts
  const { data: counts } = await supabase
    .from("stripe_payments")
    .select("status, count:id", { count: "exact" })
    .group("status");

  // Last 30 days revenue
  const { data: l30 } = await supabase
    .from("stripe_payments")
    .select("sum(amount)")
    .gte("created_at", new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString());

  const last30Revenue = l30?.[0]?.sum ?? 0;

  return NextResponse.json({
    totalRevenue: Number(totalRevenue),
    counts: counts ?? [],
    last30Revenue: Number(last30Revenue),
  });
}
