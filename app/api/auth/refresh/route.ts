import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function POST(req: Request) {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => [],
        setAll: () => {},
      },
    }
  );

  try {
    const body = await req.json();
    const { event, session } = body;

    if (event === "SIGNED_OUT") {
      // clear server session cookies
      await supabase.auth.signOut();
    } else if (session) {
      // set server session from client session
      await supabase.auth.setSession(session);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: "refresh failed" }, { status: 500 });
  }
}
