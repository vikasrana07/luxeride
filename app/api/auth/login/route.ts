import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, formatZodError } from "@/lib/validators";
import { ZodError } from "zod";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = loginSchema.parse(body);

    const { supabase, cookiesToSet } = await createClient();

    const { data: loginData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const res = NextResponse.json(
      { message: "Login successful", user: loginData.user },
      { status: 200 }
    );

    // 🔥 ADD COOKIES TO RESPONSE
    cookiesToSet.forEach(({ name, value }) => {
      res.cookies.set({
        name,
        value,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      });
    });

    return res;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: formatZodError(error) },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
