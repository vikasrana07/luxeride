'use client'

import { Calendar, Info, CreditCard } from 'lucide-react'
import { Booking } from '@/types'
import Image from 'next/image'
import Link from 'next/link'
import CurrencySymbol from '../CurrencySymbol'

export default function BookingCard({
  booking,
  setConfirmingPayment,
  formatDate,
}: {
  booking: Booking
  setConfirmingPayment: (b: Booking) => void
  formatDate: (date: string) => string
}) {
  const currency = (
      process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || 'INR'
    ).toLowerCase()
  return (
    <div className="bg-brand-secondary rounded-lg shadow-lg overflow-hidden md:flex">
      <Link href={`/cars/${booking.car.slug}`} className="md:flex-shrink-0">
        <Image
          src={booking.car.image_url || '/placeholder-car.png'}
          alt={booking.car.name}
          width={400}
          height={250}
          className="w-full md:w-64 h-48 md:h-full object-cover rounded-l-lg"
          priority
        />
      </Link>

      <div className="p-6 flex-grow">
        <h2 className="text-2xl font-bold text-white">{booking.car.name}</h2>
        <p className="text-brand-light">{booking.car.model}</p>

        <div className="mt-4 border-t border-brand-accent pt-4 space-y-3">
          {/* Booking Dates */}
          <div className="flex justify-between items-center text-sm">
            <span className="text-brand-light flex items-center">
              <Calendar size={16} className="mr-2" />
              Booking Dates
            </span>
            <span className="font-medium">
              {formatDate(booking.start_date)} → {formatDate(booking.end_date)}
            </span>
          </div>

          {/* Total Price */}
          <div className="flex justify-between items-center text-sm">
            <span className="text-brand-light flex items-center">
              <CurrencySymbol code={currency} />
              Total Price
            </span>
            <span className="font-medium">
              <CurrencySymbol code={currency} />{booking.total_price.toLocaleString()}
            </span>
          </div>

          {/* Payment Status */}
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

        {/* Pay Remaining */}
        {booking.payment_status === 'Partially Paid' && (
          <div className="mt-4 border-t border-brand-accent pt-4 text-center">
            <p className="text-brand-light">
              Remaining Balance:{' '}
              <span className="text-white font-bold text-lg">
                <CurrencySymbol code={currency} />{(booking.total_price - booking.amount_paid).toLocaleString()}
              </span>
            </p>

            <button
              onClick={() => setConfirmingPayment(booking)}
              className="mt-3 w-full md:w-auto bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-500 transition-colors flex items-center justify-center"
            >
              <CreditCard size={18} className="mr-2" />
              Pay Remaining Balance
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
