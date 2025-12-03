'use client'

import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { toast } from 'sonner'
import { zodResolver } from '@hookform/resolvers/zod'
import { Save, Globe } from 'lucide-react'
import { useState } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select'

const schema = z.object({
  currency: z.enum(['USD', 'INR', 'AUD', 'EUR', 'GBP']),
  site_title: z.string().min(2, 'Site title must be at least 2 characters'),
  site_description: z.string().optional(),
  meta_keywords: z.string().optional(),
})

type FormSchema = z.infer<typeof schema>

export default function SettingsForm({
  initialSettings,
}: {
  initialSettings: any
}) {
  const [loading, setLoading] = useState(false)

  const form = useForm<FormSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      currency: initialSettings?.currency || 'USD',
      site_title: initialSettings?.site_title || '',
      site_description: initialSettings?.site_description || '',
      meta_keywords: initialSettings?.meta_keywords || '',
    },
  })

  const { register, handleSubmit, watch, setValue } = form

  const onSubmit = async (data: FormSchema) => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/settings/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.error)

      toast.success('Settings updated successfully!')
    } catch (err: unknown) {
      toast.error('❌ ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-brand-secondary p-8 rounded-lg shadow-xl">
      {/* Header */}
      <div className="flex items-center mb-6">
        <Globe className="w-10 h-10 text-brand-accent mr-4" />
        <div>
          <h1 className="text-2xl font-bold text-white">Site Settings</h1>
          <p className="text-brand-light">Manage site-wide configuration.</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

        {/* Currency */}
        <div>
          <label className="block text-sm text-brand-light mb-1">
            Currency
          </label>

          <Select
            value={watch('currency')}
            onValueChange={(v) => setValue('currency', v as FormSchema['currency'])}
          >
            <SelectTrigger className="mt-1 bg-brand-primary border border-brand-accent text-white">
              <SelectValue placeholder="Select currency" />
            </SelectTrigger>
            <SelectContent className="bg-brand-primary border border-brand-accent text-white">
              <SelectItem value="USD">USD - US Dollar</SelectItem>
              <SelectItem value="INR">INR - Indian Rupee</SelectItem>
              <SelectItem value="AUD">AUD - Australian Dollar</SelectItem>
              <SelectItem value="EUR">EUR - Euro</SelectItem>
              <SelectItem value="GBP">GBP - British Pound</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Site Title */}
        <div>
          <label className="block text-sm text-brand-light mb-1">
            Site Title
          </label>
          <input
            {...register('site_title')}
            className="w-full bg-brand-primary border border-brand-accent p-3 rounded-md text-white"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm text-brand-light mb-1">
            Site Description
          </label>
          <textarea
            {...register('site_description')}
            rows={4}
            className="w-full bg-brand-primary border border-brand-accent p-3 rounded-md text-white"
          />
        </div>

        {/* Meta Keywords */}
        <div>
          <label className="block text-sm text-brand-light mb-1">
            Meta Keywords (comma separated)
          </label>
          <textarea
            {...register('meta_keywords')}
            rows={2}
            className="w-full bg-brand-primary border border-brand-accent p-3 rounded-md text-white"
          />
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center bg-brand-accent text-white font-bold py-3 px-6 rounded-lg hover:bg-brand-light hover:text-brand-primary transition disabled:opacity-50"
          >
            <Save className="mr-2 w-5 h-5" />
            {loading ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}
