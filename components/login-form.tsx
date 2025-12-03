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

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<'div'>) {
  const supabase = useMemo(() => createClient(), [])

  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [sendingMagic, setSendingMagic] = useState(false)
  const [magicEmail, setMagicEmail] = useState("")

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

  // -------------------------------------
  // PASSWORD LOGIN
  // -------------------------------------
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

      toast.success('Login successful! Redirecting...')
      reset()

      router.push(redirectTo)
      router.refresh()
    } catch (err: any) {
      toast.error(err.message || 'An unexpected error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  // -------------------------------------
  // MAGIC LINK LOGIN
  // -------------------------------------
  const sendMagicLink = async () => {
    if (!magicEmail || !magicEmail.includes("@")) {
      toast.error("Enter a valid email first.")
      return
    }

    setSendingMagic(true)

    const { error } = await supabase.auth.signInWithOtp({
      email: magicEmail,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?redirect=${redirectTo}`,
      },
    })

    setSendingMagic(false)

    if (error) {
      toast.error(error.message)
      return
    }

    toast.success("Magic login link sent! Check your email.")
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-6 bg-brand-secondary p-8 rounded-xl shadow-2xl max-w-md mx-auto',
        className
      )}
      {...props}
    >
      <div className="text-3xl font-bold text-center text-white mb-1">
        Login to LuxeRide
      </div>
      <p className="text-sm text-brand-light text-center">
        Enter your credentials to log in
      </p>

      {/* -----------------------------
          PASSWORD LOGIN FORM
      ------------------------------ */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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

        <p className="text-right text-brand-light text-sm mt-3">
          <Link
            href="/auth/forgot-password"
            className="hover:underline hover:text-white"
          >
            Forgot your password?
          </Link>
        </p>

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

      {/* -----------------------------
         DIVIDER
      ------------------------------ */}
      <div className="flex items-center gap-4 my-4">
        <div className="flex-1 h-[1px] bg-brand-primary"></div>
        <span className="text-brand-light text-sm">OR</span>
        <div className="flex-1 h-[1px] bg-brand-primary"></div>
      </div>

      {/* -----------------------------
          MAGIC LINK LOGIN
      ------------------------------ */}
      <div className="space-y-3">
        <Label>Email for Magic Link</Label>

        <Input
          type="email"
          placeholder="your@email.com"
          value={magicEmail}
          onChange={(e) => setMagicEmail(e.target.value)}
          disabled={sendingMagic}
        />

        <Button
          className="w-full bg-brand-accent text-white"
          onClick={sendMagicLink}
          disabled={sendingMagic}
        >
          {sendingMagic ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Sending Link...
            </span>
          ) : (
            "Send Magic Login Link"
          )}
        </Button>
      </div>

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
