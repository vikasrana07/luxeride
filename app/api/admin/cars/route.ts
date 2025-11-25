import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(req.url);

  // Pagination
  const page = Number(searchParams.get("page") || 1);
  const limit = Number(searchParams.get("limit") || 10);
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  // Search
  const q = searchParams.get("q")?.trim() || "";

  // Filters
  const type = searchParams.get("type");
  const availability = searchParams.get("availability");

  // Sorting
  const sortBy = searchParams.get("sortBy") || "created_at";
  const sortDir =
    searchParams.get("sortDir") === "asc" ? "asc" : "desc";

  // Base query
  let query = supabase
    .from("cars")
    .select("*", { count: "exact" });

  // Apply search
  if (q) {
    query = query.ilike("name", `%${q}%`);
  }

  // Apply type filter
  if (type && type !== "all") {
    query = query.eq("type", type);
  }

  // Apply availability filter
  if (availability === "available") {
    query = query.eq("is_available", true);
  } else if (availability === "unavailable") {
    query = query.eq("is_available", false);
  }

  // Sorting
  query = query.order(sortBy, { ascending: sortDir === "asc" });

  // Pagination
  query = query.range(from, to);

  const { data, count, error } = await query;

  if (error) {
    console.error("Cars API Error:", error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    cars: data || [],
    total: count || 0,
    page,
    limit,
    totalPages: Math.ceil((count || 0) / limit),
  });
}
