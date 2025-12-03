'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import { CreditCard, Info, Calendar, Search, X } from 'lucide-react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { Booking } from '@/types'
import CurrencySymbol from './CurrencySymbol'

type Props = {
  initialBookings?: Booking[]
}

export default function BookingsClient({ initialBookings = [] }: Props) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'Partially Paid' | 'Fully Paid'>('all')
  const [confirmingPayment, setConfirmingPayment] = useState<string | null>(null)
  const [loadingPayment, setLoadingPayment] = useState(false)
  const supabase = createClientComponentClient()
  const currency = (
      process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || 'INR'
    ).toLowerCase()
  // ✅ Derived filtered data
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchesSearch = b.car?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus = statusFilter === 'all' || b.payment_status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [bookings, searchTerm, statusFilter])

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })

  // ✅ Payment confirmation logic
  const handlePaymentConfirm = async () => {
    if (!confirmingPayment) return
    const bookingToPay = bookings.find((b) => b.id === confirmingPayment)
    if (!bookingToPay) return

    setLoadingPayment(true)
    try {
      // ✅ Update payment in Supabase
      const { error } = await supabase
        .from('bookings')
        .update({
          payment_status: 'Fully Paid',
          amount_paid: bookingToPay.total_price,
        })
        .eq('id', confirmingPayment)

      if (error) throw error

      // ✅ Update state locally
      const updated: Booking[] = bookings.map((b) =>
        b.id === confirmingPayment
          ? { ...b, payment_status: 'Fully Paid' as Booking['payment_status'], amount_paid: b.total_price }
          : b
      )
      setBookings(updated)
      setConfirmingPayment(null)
    } catch (err: any) {
      alert('❌ Payment update failed: ' + err.message)
    } finally {
      setLoadingPayment(false)
    }
  }

  if (!bookings.length) {
    return (
      <div className="text-center py-16 bg-brand-secondary rounded-lg mt-8">
        <h2 className="text-3xl font-bold text-white mb-2">No Bookings Found</h2>
        <p className="text-brand-light mb-6">
          You haven’t made any bookings yet. Explore our premium collection below!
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

      {/* 🔍 Filters */}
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
        <div className="flex-shrink-0 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as typeof statusFilter)
            }
            className="w-full bg-brand-primary border border-brand-accent p-3 rounded-md text-white outline-none focus:ring-2 focus:ring-brand-light"
          >
            <option value="all">All Statuses</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Fully Paid">Fully Paid</option>
          </select>
        </div>
      </div>

      {/* 🧾 Bookings List */}
      <div className="space-y-6">
        {filteredBookings.map((booking) => (
          <div
            key={booking.id}
            className="bg-brand-secondary rounded-lg shadow-lg overflow-hidden md:flex"
          >
            <img
              src={booking.car.image_url || '/placeholder-car.jpg'}
              alt={booking.car.name}
              className="w-full md:w-1/3 h-64 md:h-auto object-cover"
            />
            <div className="p-6 flex-grow">
              <h2 className="text-2xl font-bold text-white">{booking.car.name}</h2>
              <p className="text-brand-light">{booking.car.model}</p>

              <div className="mt-4 border-t border-brand-accent pt-4 space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-brand-light flex items-center">
                    <Calendar size={16} className="mr-2" />
                    Booking Dates
                  </span>
                  <span className="font-medium">
                    {formatDate(booking.start_date)} → {formatDate(booking.end_date)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-brand-light flex items-center">
                    <CurrencySymbol code={currency} />
                    Total Price
                  </span>
                  <span className="font-medium">
                    <CurrencySymbol code={currency} />{booking.total_price.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-brand-light flex items-center">
                    <Info size={16} className="mr-2" />
                    Payment Status
                  </span>
                  <span
                    className={`font-semibold px-2 py-1 rounded-full text-xs ${
                      booking.payment_status === 'Fully Paid'
                        ? 'bg-green-500/20 text-green-300'
                        : 'bg-yellow-500/20 text-yellow-300'
                    }`}
                  >
                    {booking.payment_status}
                  </span>
                </div>
              </div>

              {/* 💳 Pay Remaining */}
              {booking.payment_status === 'Partially Paid' && (
                <div className="mt-4 border-t border-brand-accent pt-4 text-center">
                  <p className="text-brand-light">
                    Remaining Balance:{' '}
                    <span className="text-white font-bold text-lg">
                      <CurrencySymbol code={currency} />{(booking.total_price - booking.amount_paid).toLocaleString()}
                    </span>
                  </p>
                  <button
                    onClick={() => setConfirmingPayment(booking.id)}
                    className="mt-3 w-full md:w-auto bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-500 transition-colors flex items-center justify-center"
                  >
                    <CreditCard size={18} className="mr-2" />
                    Pay Remaining Balance
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 💰 Payment Modal */}
      {confirmingPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
          <div className="bg-brand-secondary p-8 rounded-lg shadow-xl w-full max-w-md text-center relative">
            <button
              onClick={() => setConfirmingPayment(null)}
              className="absolute top-3 right-3 text-brand-light hover:text-white"
            >
              <X size={18} />
            </button>
            <h2 className="text-xl font-bold text-white mb-4">Confirm Payment</h2>

            {(() => {
              const bookingToPay = bookings.find((b) => b.id === confirmingPayment)
              if (!bookingToPay) return null
              const remaining = bookingToPay.total_price - bookingToPay.amount_paid
              return (
                <>
                  <p className="text-brand-light mb-6">
                    Pay{' '}
                    <span className="font-bold text-white">
                      <CurrencySymbol code={currency} />{remaining.toLocaleString()}
                    </span>{' '}
                    for <span className="text-white">{bookingToPay.car.name}</span>?
                  </p>
                  <div className="flex justify-center space-x-4">
                    <button
                      onClick={() => setConfirmingPayment(null)}
                      className="bg-gray-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-gray-500"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handlePaymentConfirm}
                      disabled={loadingPayment}
                      className="bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-500 disabled:opacity-70"
                    >
                      {loadingPayment ? 'Processing...' : 'Confirm & Pay'}
                    </button>
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      )}
    </div>
  )
}
