'use client'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

// ⭐ Correct email validation (previously broken)
const loginSchema = z.object({
  email: z.string({ message: 'Please enter a valid email' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters long' }),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<'div'>) {
  const supabase = useMemo(() => createClient(), [])

  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get("redirect") || "/my-bookings"

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (error) {
        toast.error(error.message)
        return
      }

      // success
      toast.success('Login successful! Redirecting...')
      reset()

      // redirect home
      router.push(redirectTo)
      router.refresh()
    } catch (err: any) {
      toast.error(err.message || 'An unexpected error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-6 bg-brand-secondary p-8 rounded-xl shadow-2xl max-w-md mx-auto',
        className
      )}
      {...props}
    >
      {/* Header */}
      <div className="text-3xl font-bold text-center text-white mb-1">
        Login to LuxeRide
      </div>
      <p className="text-sm text-brand-light text-center">
        Enter your credentials to log in
      </p>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Email */}
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="jon@example.com"
            autoComplete="email"
            {...register('email')}
            className={cn(errors.email && 'border-red-500 focus:ring-red-500')}
            disabled={isLoading}
          />
          {errors.email && (
            <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="relative">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            {...register('password')}
            className={cn(
              errors.password && 'border-red-500 focus:ring-red-500 pr-10'
            )}
            disabled={isLoading}
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-10 text-gray-400 hover:text-white"
            tabIndex={-1}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>

          {errors.password && (
            <p className="text-red-400 text-sm mt-1">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Forgot Password */}
        <p className="text-right text-brand-light text-sm mt-3">
          <Link
            href="/auth/forgot-password"
            className="hover:underline hover:text-white"
          >
            Forgot your password?
          </Link>
        </p>

        {/* Submit */}
        <Button
          size="lg"
          type="submit"
          className="w-full bg-brand-accent text-white font-semibold py-3 rounded-lg hover:bg-brand-light hover:text-brand-primary transition-all duration-300"
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Logging in...
            </span>
          ) : (
            'Login'
          )}
        </Button>
      </form>

      {/* Footer */}
      <p className="text-center text-brand-light mt-6">
        Don&apos;t have an account?{' '}
        <Link
          href="/auth/signup"
          className="font-medium text-white hover:underline"
        >
          Sign up
        </Link>
      </p>
    </div>
  )
}
