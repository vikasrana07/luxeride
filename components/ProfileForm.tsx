'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { UserIcon, Mail, Phone, Save } from 'lucide-react'
import { toast } from 'sonner'

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^[+]?[0-9]{7,15}$/.test(val.trim()),
      'Invalid phone number format'
    ),
})

type ProfileSchema = z.infer<typeof profileSchema>

type Profile = {
  id: string
  name: string
  email: string
  phone?: string
}

export default function ProfileClient({
  initialProfile,
}: {
  initialProfile: Profile | null
}) {
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileSchema>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: initialProfile?.name || '',
      phone: initialProfile?.phone || '',
    },
  })

  const email = initialProfile?.email || ''

  const onSubmit = async (data: ProfileSchema) => {
    setLoading(true)
    try {
      const res = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Update failed')
      toast.success("Changes saved");
    } catch (err: unknown) {
      toast.error('❌ ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-brand-secondary p-8 rounded-lg shadow-xl">
      {/* Header */}
      <div className="flex items-center mb-8">
        <UserIcon className="w-12 h-12 text-brand-accent mr-4" />
        <div>
          <h1 className="text-3xl font-bold text-white">My Profile</h1>
          <p className="text-brand-light">
            View and edit your personal information.
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Full Name */}
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-brand-light mb-1"
          >
            Full Name
          </label>
          <div className="relative">
            <UserIcon
              className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-light"
              size={20}
            />
            <input
              type="text"
              id="name"
              {...register('name')}
              className={`w-full bg-brand-primary border ${
                errors.name ? 'border-red-500' : 'border-brand-accent'
              } p-3 pl-10 rounded-md text-white focus:ring-2 focus:ring-brand-light outline-none`}
            />
          </div>
          {errors.name && (
            <p className="text-red-400 text-sm mt-1">{errors.name.message}</p>
          )}
        </div>

        {/* Email (read-only) */}
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-brand-light mb-1"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail
              className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-light"
              size={20}
            />
            <input
              type="email"
              id="email"
              value={email}
              readOnly
              className="w-full bg-brand-primary/50 border border-brand-accent/50 p-3 pl-10 rounded-md text-brand-light cursor-not-allowed"
            />
          </div>
          <p className="text-xs text-brand-light mt-1">
            Email address cannot be changed.
          </p>
        </div>

        {/* Phone */}
        <div>
          <label
            htmlFor="phone"
            className="block text-sm font-medium text-brand-light mb-1"
          >
            Phone Number (Optional)
          </label>
          <div className="relative">
            <Phone
              className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-light"
              size={20}
            />
            <input
              type="tel"
              id="phone"
              {...register('phone')}
              placeholder="e.g., +1 234 567 8901"
              className={`w-full bg-brand-primary border ${
                errors.phone ? 'border-red-500' : 'border-brand-accent'
              } p-3 pl-10 rounded-md text-white focus:ring-2 focus:ring-brand-light outline-none`}
            />
          </div>
          {errors.phone && (
            <p className="text-red-400 text-sm mt-1">{errors.phone.message}</p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center bg-brand-accent text-white font-bold py-3 px-6 rounded-lg hover:bg-brand-light hover:text-brand-primary transition-colors duration-300 disabled:opacity-50"
          >
            <Save size={18} className="mr-2" />
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out;
        }
      `}</style>
    </div>
  )
}
