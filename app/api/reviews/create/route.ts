import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();

    // Get user session
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await req.json();
    const { rating, comment, carId } = body;

    if (!rating || !carId) {
      return NextResponse.json(
        { error: "Rating and carId are required" },
        { status: 400 }
      );
    }
    
    // 1️⃣ Check if user already reviewed this car
    const { data: existing } = await supabase
      .from("reviews")
      .select("id")
      .eq("user_id", user.id)
      .eq("car_id", carId)
      .maybeSingle();
    
    if (existing) {
      return NextResponse.json(
        { error: "You have already reviewed this car" },
        { status: 400 }
      );
    }

    // 2️⃣ Check if user has completed booking for this car
    const { data: bookings } = await supabase
      .from("bookings")
      .select("id, end_date")
      .eq("user_id", user.id)
      .eq("car_id", carId);
    
    const hasCompletedBooking = bookings?.some(
      (b) => new Date(b.end_date).getTime() < Date.now()
    );

    if (!hasCompletedBooking) {
      return NextResponse.json(
        { error: "You can review only after completing a booking" },
        { status: 403 }
      );
    }
    // 3️⃣ Save review
    const { data, error } = await supabase
      .from("reviews")
      .insert({
        user_id: user.id,
        car_id: carId,
        rating,
        comment,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ review: data }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
