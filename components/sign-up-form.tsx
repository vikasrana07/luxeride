'use client'

import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

/* ------------------- ✅ ZOD SCHEMA ------------------- */
const signUpSchema = z
  .object({
    name: z
      .string('Please enter name')
      .min(2, 'Name must be at least 2 characters long')
      .max(100, 'Name too long'),
    email: z.email('Please enter a valid email address'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters long')
      .max(64, 'Password too long'),
    repeatPassword: z.string(),
  })
  .refine((data) => data.password === data.repeatPassword, {
    message: 'Passwords do not match',
    path: ['repeatPassword'],
  })

type SignUpFormValues = z.infer<typeof signUpSchema>

/* ------------------- ✅ COMPONENT ------------------- */
export function SignUpForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<'div'>) {
  const router = useRouter()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // ✅ Hook Form with Zod validation
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    mode: 'onBlur',
  })

  const onSubmit = async (data: SignUpFormValues) => {
    setSubmitError(null)
    setIsLoading(true)

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error)
      }

      router.push('/auth/sign-up-success')
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error ? error.message : 'An error occurred'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <h2 className="text-3xl font-bold text-center text-white mb-6">
        Create Your Account
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        {/* Name */}
        <div className="grid gap-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" type="name" placeholder="" {...register('name')} />
          {errors.name && (
            <p className="text-sm text-red-500">{errors.name.message}</p>
          )}
        </div>

        {/* Email */}
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="jon@example.com"
            {...register('email')}
          />
          {errors.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" {...register('password')} />
          {errors.password && (
            <p className="text-sm text-red-500">{errors.password.message}</p>
          )}
        </div>

        {/* Repeat Password */}
        <div className="grid gap-2">
          <Label htmlFor="repeatPassword">Repeat Password</Label>
          <Input
            id="repeatPassword"
            type="password"
            {...register('repeatPassword')}
          />
          {errors.repeatPassword && (
            <p className="text-sm text-red-500">
              {errors.repeatPassword.message}
            </p>
          )}
        </div>

        {/* Supabase errors */}
        {submitError && <p className="text-sm text-red-500">{submitError}</p>}

        {/* Submit button */}
        <Button
          type="submit"
          className="w-full bg-brand-accent text-white font-semibold py-3 rounded-lg hover:bg-brand-light hover:text-brand-primary transition-all duration-300"
          disabled={isLoading}
        >
          {isLoading ? 'Creating your account...' : 'Sign up'}
        </Button>

        {/* Link */}
        <div className="mt-4 text-center text-sm text-white/80">
          Already have an account?{' '}
          <Link href="/auth/login" className="underline underline-offset-4">
            Login
          </Link>
        </div>
      </form>
    </div>
  )
}
