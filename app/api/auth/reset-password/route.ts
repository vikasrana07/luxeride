import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const resetSchema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(req: Request) {
  const supabase = await createClient();

  try {
    const body = await req.json();
    const parsed = resetSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { password } = parsed.data;

    const { error } = await supabase.auth.updateUser({ password });

    if (error)
      return NextResponse.json({ error: error.message }, { status: 400 });

    return NextResponse.json(
      { message: "Password updated successfully!" },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "Something went wrong updating password" },
      { status: 500 }
    );
  }
}
