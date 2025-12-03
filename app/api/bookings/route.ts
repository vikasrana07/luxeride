import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

const PAGE_SIZE_DEFAULT = 10

export async function GET(req: Request) {
  try {
    const supabase = await createClient();
    const url = new URL(req.url);

    // query params
    const page = Number(url.searchParams.get("page") || 1);
    const limit = Number(url.searchParams.get("limit") || PAGE_SIZE_DEFAULT);
    const search = url.searchParams.get("q") || "";
    const status = url.searchParams.get("status") || "all";

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    // 1️⃣ Auth check
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // 2️⃣ Query builder
    let query = supabase
      .from("bookings")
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
          slug,
          name,
          model,
          image_url
        )
      `,
        { count: "exact" }
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    // 3️⃣ Filters
    if (search) {
      query = query.ilike("car.name", `%${search}%`);
    }

    if (status !== "all") {
      query = query.eq("payment_status", status);
    }

    // 4️⃣ Apply pagination
    const { data: bookings, count, error } = await query.range(from, to);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      bookings,
      total: count ?? 0,
      page,
      totalPages: Math.max(1, Math.ceil((count ?? 0) / limit)),
    });

  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
