'use client'

import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

const UpdatePasswordSchema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[0-9]/, 'Must contain at least one number')
    .regex(/[A-Za-z]/, 'Must contain at least one letter'),
})

type UpdatePasswordType = z.infer<typeof UpdatePasswordSchema>

export function UpdatePasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<'div'>) {
  const router = useRouter()
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePasswordType>({
    resolver: zodResolver(UpdatePasswordSchema),
    defaultValues: {
      password: '',
    },
  })

  const onSubmit = async (data: UpdatePasswordType) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: data.password,
      })

      if (error) throw error

      toast.success('Password updated successfully!')
      router.push('/my-bookings')
      router.refresh()
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong.')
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
      <div className="text-2xl">Reset Your Password</div>
      <p className="text-brand-light">
        Please enter your new password below.
      </p>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-6">
          <div className="grid gap-2">
            <Label htmlFor="password" className="text-white">
              New Password
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="New password"
              {...register('password')}
              className={errors.password ? 'border-red-500' : ''}
            />
            {errors.password && (
              <p className="text-sm text-red-400">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-brand-accent text-white font-semibold hover:bg-brand-light hover:text-brand-primary transition"
          >
            {isSubmitting ? 'Saving...' : 'Save new password'}
          </Button>
        </div>
      </form>
    </div>
  )
}
