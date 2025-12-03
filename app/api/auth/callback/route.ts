import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const supabase = await createClient();
  const url = new URL(req.url);

  const redirect = url.searchParams.get("redirect") || "/my-bookings";

  // 1) Exchange token for a session
  const { error } = await supabase.auth.exchangeCodeForSession(url.toString());

  if (error) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_SITE_URL}/auth/login?error=${encodeURIComponent(error.message)}`
    );
  }

  // 2) Get newly authenticated user
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
 
  if (!user) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_SITE_URL}/auth/login`);
  }

  // 3) Extract the role (stored in auth metadata)
  const userRole = user.user_metadata?.role || "user";

  // 4) Optional: Role-based redirect
  if (userRole === "admin") {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_SITE_URL}/admin/dashboard`
    );
  }

  // 5) Generic redirect
  return NextResponse.redirect(
    `${process.env.NEXT_PUBLIC_SITE_URL}${redirect}`
  );
}
