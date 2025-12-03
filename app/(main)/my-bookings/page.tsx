'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { SkeletonBookingItem } from '@/components/ui/skeleton-variants'
import { Booking } from '@/types'
import BookingCard from '@/components/bookings/BookingCard'
import PaymentModal from '@/components/bookings/PaymentModal'
import { authFetch } from '@/lib/auth-fetch'

type Props = {
  initialBookings?: Booking[]
}

export default function BookingsClient({ initialBookings = [] }: Props) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings)
  const [loading, setLoading] = useState(initialBookings.length === 0) // 🔥 new
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'Partially Paid' | 'Fully Paid'
  >('all')
  const [confirmingPayment, setConfirmingPayment] = useState<Booking | null>(
    null
  )
  const [loadingPayment, setLoadingPayment] = useState(false)
  const currency = (
    process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || 'INR'
  ).toLowerCase()
  // Fetch bookings on mount if no SSR data
  useEffect(() => {
    if (initialBookings.length > 0) {
      setLoading(false)
      return
    }

    const fetchBookings = async () => {
      try {
        const res = await authFetch('/api/bookings')
        const data = await res.json()
        setBookings(data.bookings || [])
      } catch (err) {
        console.error('Error loading bookings:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchBookings()
  }, [initialBookings.length])

  // Filter logic
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchesSearch = b.car?.name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase())
      const matchesStatus =
        statusFilter === 'all' || b.payment_status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [bookings, searchTerm, statusFilter])

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  // Confirm payment
  const handlePaymentConfirm = async () => {
    if (!confirmingPayment) return
    const booking = confirmingPayment
    setLoadingPayment(true)

    try {
      const res = await authFetch(`/api/bookings/${booking.id}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Payment update failed')
      }

      setConfirmingPayment(null)
      const { url } = await res.json();
      window.location.href = url;
    } catch (err: any) {
      alert(`❌ ${err.message}`)
    } finally {
      setLoadingPayment(false)
    }
  }

  // 🔥 Show skeleton while loading
  if (loading) {
    return (
      <div className="container mx-auto py-8 space-y-6">
        <h1 className="text-4xl font-bold text-white">My Bookings</h1>

        <SkeletonBookingItem />
        <SkeletonBookingItem />
        <SkeletonBookingItem />
      </div>
    )
  }

  // Still no bookings after loading
  if (!bookings.length) {
    return (
      <div className="text-center py-16 bg-brand-secondary rounded-lg mt-8">
        <h2 className="text-3xl font-bold text-white mb-2">
          No Bookings Found
        </h2>
        <p className="text-brand-light mb-6">
          You haven’t made any bookings yet. Explore our premium collection
          below!
        </p>
        <Link
          href="/"
          className="inline-block bg-brand-accent text-white font-bold py-3 px-6 rounded-lg hover:bg-brand-light hover:text-brand-primary transition-colors"
        >
          Explore Cars
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-4xl font-bold text-white mb-8">My Bookings</h1>

      {/* Filters */}
      <div className="bg-brand-secondary p-4 rounded-lg mb-8 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-grow w-full md:w-auto">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-light"
            size={20}
          />
          <input
            type="text"
            placeholder="Search by car name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-brand-primary border border-brand-accent p-3 pl-10 rounded-md text-white outline-none focus:ring-2 focus:ring-brand-light"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="w-full md:w-auto bg-brand-primary border border-brand-accent p-3 rounded-md text-white"
        >
          <option value="all">All Statuses</option>
          <option value="Partially Paid">Partially Paid</option>
          <option value="Fully Paid">Fully Paid</option>
        </select>
      </div>

      {/* Booking Items */}
      <div className="space-y-6">
        {filteredBookings.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            setConfirmingPayment={setConfirmingPayment}
            formatDate={formatDate}
          />
        ))}
      </div>

      {/* Payment Modal */}
      {confirmingPayment && (
        <PaymentModal
          confirmingPayment={confirmingPayment}
          handlePaymentConfirm={handlePaymentConfirm}
          loadingPayment={loadingPayment}
          close={() => setConfirmingPayment(null)}
        />
      )}
    </div>
  )
}
