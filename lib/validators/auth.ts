import { z } from "zod"

// Common reusable email validator
export const emailSchema = z
  .string()
  .email("Invalid email format")
  .min(1, "Email is required")

// Common reusable password schema
export const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")

export const roleSchema = z
  .string()


// LOGIN
export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

// SIGNUP
export const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: emailSchema,
  password: passwordSchema,
})

// FORGOT PASSWORD
export const forgotPasswordSchema = z.object({
  email: emailSchema,
})

// RESET PASSWORD
export const resetPasswordSchema = z.object({
  password: passwordSchema,
})

// UPDATE PROFILE
export const updateProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  avatar_url: z.string().url().optional(),
})
