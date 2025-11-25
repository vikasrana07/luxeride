'use client'

import { useRouter } from 'next/navigation'

export default function BookingActions() {
  const router = useRouter()

  return (
    <button
      onClick={() => router.push('/my-bookings')}
      className="mt-8 bg-brand-accent text-white px-6 py-3 rounded-lg hover:bg-brand-light hover:text-brand-primary transition-colors"
    >
      View My Bookings
    </button>
  )
}
