'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search } from 'lucide-react'
import { SkeletonBookingItem } from '@/components/ui/skeleton-variants'
import { Booking } from '@/types'
import BookingCard from '@/components/admin/bookings/BookingCard'
import { authFetch } from '@/lib/auth-fetch'
import { Button } from '@/components/ui/button'

const PAGE_SIZE = 10

export default function BookingsClient() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'Partially Paid' | 'Fully Paid'>('all')

  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  // 🚀 FIXED: fetch function does not recreate endlessly
  const fetchBookings = useCallback(async (pageToLoad: number) => {
    setLoading(true)

    try {
      const q = new URLSearchParams({
        page: String(pageToLoad),
        limit: String(PAGE_SIZE)
      })

      if (searchTerm.trim()) q.set("q", searchTerm)
      if (statusFilter !== "all") q.set("status", statusFilter)

      const res = await authFetch(`/api/bookings?${q.toString()}`)
      const data = await res.json()

      setBookings(data.bookings || [])
      setTotal(data.total || 0)

    } catch (err) {
      console.error("Error loading bookings:", err)
    } finally {
      setLoading(false)
    }
  }, [searchTerm, statusFilter])   // ✔ only depends on real filters

  // 🎯 Runs when filters change → reset to page 1
  useEffect(() => {
    setPage(1)
    fetchBookings(1)
  }, [searchTerm, statusFilter, fetchBookings])

  // 🎯 Runs when page changes
  useEffect(() => {
    fetchBookings(page)
  }, [page, fetchBookings])

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })

  // Skeleton UI
  if (loading) {
    return (
      <div className="container mx-auto py-8 space-y-6">
        <h1 className="text-4xl font-bold text-white">Bookings</h1>
        <SkeletonBookingItem />
        <SkeletonBookingItem />
        <SkeletonBookingItem />
      </div>
    )
  }

  if (!bookings.length) {
    return (
      <div className="text-center py-16 bg-brand-secondary rounded-lg mt-8">
        <h2 className="text-3xl font-bold text-white mb-2">No Bookings Found</h2>
        <p className="text-brand-light">Try adjusting your filters.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-4xl font-bold text-white mb-8">Bookings</h1>

      {/* Filters */}
      <div className="bg-brand-secondary p-4 rounded-lg mb-8 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-grow w-full md:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-light" size={20} />
          <input
            type="text"
            placeholder="Search by car name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-brand-primary border border-brand-accent p-3 pl-10 rounded-md text-white"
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

      <div className="space-y-6">
        {bookings.map((booking) => (
          <BookingCard key={booking.id} booking={booking} formatDate={formatDate} />
        ))}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-6">
        <div className="text-sm text-brand-light">
          Showing {(page - 1) * PAGE_SIZE + 1} – {Math.min(page * PAGE_SIZE, total)} of {total}
        </div>

        <div className="flex items-center gap-2">
          <Button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</Button>
          <div className="px-3 py-1 bg-gray-800 rounded">
            Page {page} / {totalPages}
          </div>
          <Button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
