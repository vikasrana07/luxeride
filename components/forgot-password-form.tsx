'use client'

import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

const ForgotPasswordSchema = z.object({
  email: z
    .string()
    .min(5, 'Email is too short')
    .email('Enter a valid email address'),
})

type ForgotPasswordType = z.infer<typeof ForgotPasswordSchema>

export function ForgotPasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<'div'>) {
  const [success, setSuccess] = useState(false)
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordType>({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  })

  const onSubmit = async (data: ForgotPasswordType) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
      })

      if (error) throw error

      setSuccess(true)
      toast.success('Password reset email sent!')
    } catch (err: any) {
      toast.error(err.message || 'Unable to send reset email')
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
      {success ? (
        <>
          <div className="text-2xl">Check Your Email</div>
          <div>Password reset instructions sent</div>
          <p className="text-sm text-brand-light">
            If the email exists in our system, you will receive a password reset link.
          </p>
        </>
      ) : (
        <>
          <div className="text-2xl font-semibold text-white">Reset Your Password</div>
          <p className="text-brand-light">
            Enter your email and we’ll send you a password reset link.
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-6">
              {/* Email Input */}
              <div className="grid gap-2">
                <Label htmlFor="email" className="text-white">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  {...register('email')}
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && (
                  <p className="text-sm text-red-400">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Button */}
              <Button
                type="submit"
                className="w-full bg-brand-accent text-white font-semibold hover:bg-brand-light hover:text-brand-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending...' : 'Send Reset Email'}
              </Button>
            </div>

            {/* Footer */}
            <div className="mt-4 text-center text-sm">
              Remember your password?{' '}
              <Link
                href="/auth/login"
                className="underline underline-offset-4 text-brand-accent"
              >
                Login
              </Link>
            </div>
          </form>
        </>
      )}
    </div>
  )
}
