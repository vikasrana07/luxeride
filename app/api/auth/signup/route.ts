import { NextResponse } from "next/server"
import { signupSchema,formatZodError} from "@/lib/validators"
import { createClient } from "@/lib/supabase/server"
import { ZodError } from "zod"

export async function POST(req: Request) {
  try {
    const body = await req.json()

    // Validate using shared schema
    const data = signupSchema.parse(body)

    const supabase = await createClient()

    // Create user in Supabase
    const { data: signUpData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          name: data.name,
          avatar_url: "",
        },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`
      },
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({
      message: "Signup successful! Please check your inbox to verify email.",
      user: signUpData.user,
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
