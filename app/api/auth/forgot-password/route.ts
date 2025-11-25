import { NextResponse } from "next/server"
import { forgotPasswordSchema,formatZodError } from "@/lib/validators"
import { createClient } from "@/lib/supabase/server"
import { ZodError } from "zod"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email } = forgotPasswordSchema.parse(body)

    const supabase = await createClient()

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password`,
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({
      message: "Password reset email sent."
    })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: formatZodError(error) },
        { status: 400 }
      )
    }
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}
