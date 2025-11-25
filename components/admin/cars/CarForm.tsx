'use client'

import { SubmitHandler, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { carFormSchema, CarFormInput } from '@/lib/validators/car-form'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select'

export default function CarForm({
  defaultValues,
  loading,
  onSubmit,
}: {
  defaultValues?: CarFormInput
  loading?: boolean
  onSubmit: SubmitHandler<CarFormInput>
}) {
  const form = useForm<CarFormInput>({
    resolver: zodResolver(carFormSchema),
    defaultValues,
  })

  return (
    <div className="max-h-[75vh] overflow-y-auto pr-2">
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* NAME */}
        <div>
          <label className="text-sm text-brand-light">Car Name</label>
          <Input {...form.register('name')} className="mt-1" />
          {form.formState.errors.name && (
            <p className="text-red-400 text-sm">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        {/* MODEL */}
        <div>
          <label className="text-sm text-brand-light">Model</label>
          <Input {...form.register('model')} className="mt-1" />
          {form.formState.errors.model && (
            <p className="text-red-400 text-sm">
              {form.formState.errors.model.message}
            </p>
          )}
        </div>

        {/* YEAR */}
        <div>
          <label className="text-sm text-brand-light">Year</label>
          <Input
            type="number"
            {...form.register('year', { valueAsNumber: true })}
            className="mt-1"
          />
          {form.formState.errors.year && (
            <p className="text-red-400 text-sm">
              {form.formState.errors.year.message}
            </p>
          )}
        </div>

        {/* TYPE */}
        <div>
          <label className="text-sm text-brand-light">Car Type</label>
          <Select
            defaultValue={defaultValues?.type}
            onValueChange={(v) => form.setValue('type', v)}
          >
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Sedan">Sedan</SelectItem>
              <SelectItem value="SUV">SUV</SelectItem>
              <SelectItem value="Sports">Sports</SelectItem>
              <SelectItem value="Luxury">Luxury</SelectItem>
              <SelectItem value="Hatchback">Hatchback</SelectItem>
            </SelectContent>
          </Select>

          {form.formState.errors.type && (
            <p className="text-red-400 text-sm">
              {form.formState.errors.type.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm text-brand-light">Upload Image</label>

          <Input
            type="file"
            accept="image/*"
            className="mt-1"
            onChange={(e) =>
              form.setValue('image_file', e.target.files?.[0] ?? null)
            }
          />
        </div>
        {/* PRICE PER DAY */}
        <div>
          <label className="text-sm text-brand-light">Price Per Day</label>
          <Input
            type="number"
            {...form.register('price_per_day', { valueAsNumber: true })}
            className="mt-1"
          />
          {form.formState.errors.price_per_day && (
            <p className="text-red-400 text-sm">
              {form.formState.errors.price_per_day.message}
            </p>
          )}
        </div>

        {/* MIN BOOKING AMOUNT */}
        <div>
          <label className="text-sm text-brand-light">
            Minimum Booking Amount
          </label>
          <Input
            type="number"
            {...form.register('min_booking_amount', { valueAsNumber: true })}
            className="mt-1"
          />
          {form.formState.errors.min_booking_amount && (
            <p className="text-red-400 text-sm">
              {form.formState.errors.min_booking_amount.message}
            </p>
          )}
        </div>

        {/* AVAILABLE SWITCH */}
        <div className="flex items-center gap-3">
          <Switch
            checked={form.watch('is_available')}
            onCheckedChange={(v) => form.setValue('is_available', v)}
          />
          <label className="text-sm text-brand-light">Available</label>
        </div>
        
        {/* FEATURED SWITCH */}
        <div className="flex items-center gap-3">
          <Switch
            checked={form.watch('is_featured')}
            onCheckedChange={(v) => form.setValue('is_featured', v)}
          />
          <label className="text-sm text-brand-light">Featured</label>
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="text-sm text-brand-light">Description</label>
          <Textarea
            {...form.register('description')}
            rows={4}
            className="mt-1"
          />
          {form.formState.errors.description && (
            <p className="text-red-400 text-sm">
              {form.formState.errors.description.message}
            </p>
          )}
        </div>

        <Button type="submit" disabled={loading} className="w-full bg-brand-accent text-white font-semibold hover:bg-brand-light hover:text-brand-primary">
          {loading ? 'Saving...' : 'Save Car'}
        </Button>
      </form>
    </div>
  )
}
