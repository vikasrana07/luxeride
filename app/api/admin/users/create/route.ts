import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatZodError } from "@/lib/validators";
import { ZodError } from "zod";
import { userFormSchema } from "@/lib/validators/user-form";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = userFormSchema.parse(body);

    const supabase = createAdminClient(); 

    const { data: user, error } = await supabase.auth.admin.createUser({
      email: data.email,
      email_confirm: true,
      user_metadata: {
        name: data.name,
        role: data.role,
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(user.user);
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: formatZodError(e) }, { status: 400 });
    }
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
