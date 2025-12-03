'use client'

import React, { useState, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Booking, Car, Review } from '@/types'
import { Star, UserCircle, Send } from 'lucide-react'
import { DayPicker } from 'react-day-picker'
import { format, isWithinInterval } from 'date-fns'
import { Button } from './ui/button'
import Image from 'next/image'
import UniversalShare from './UniversalShare'
import CurrencySymbol from './CurrencySymbol'
import { safeHTML } from '@/lib/utils/sanitize'

interface Props {
  car: Car
  reviews: Review[]
  bookings: Booking[]
  currentUser: any
}

export default function CarDetailsClient({
  car,
  reviews,
  bookings,
  currentUser,
}: Props) {
  const router = useRouter()
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')
  const [totalPrice, setTotalPrice] = useState<number>(0)
  const [paymentOption, setPaymentOption] = useState<'full' | 'partial'>('full')
  const [error, setError] = useState<string>('')

  const [rating, setRating] = useState<number>(0)
  const [comment, setComment] = useState<string>('')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)

  // Convert bookings → ranges
  const bookedRanges: { from: Date; to: Date }[] = bookings.map((b) => ({
    from: new Date(b.start_date),
    to: new Date(b.end_date),
  }))

  const isBookedDay = (day: Date) =>
    bookedRanges.some((range) =>
      isWithinInterval(day, { start: range.from, end: range.to })
    )

  const getBookedColor = (day: Date) => {
    const index = bookedRanges.findIndex((range) =>
      isWithinInterval(day, { start: range.from, end: range.to })
    )

    if (index === -1) return null

    const colors = [
      'bg-red-500',
      'bg-orange-500',
      'bg-yellow-500',
      'bg-purple-500',
    ]
    return colors[index % colors.length]
  }

  // Calculate price
  useEffect(() => {
    if (startDate && endDate) {
      const s = new Date(startDate)
      const e = new Date(endDate)

      if (e > s) {
        const days = Math.ceil((e.getTime() - s.getTime()) / (1000 * 3600 * 24))
        setTotalPrice(days * car.price_per_day)
        setError('')
      } else {
        setTotalPrice(0)
        setError('End date must be after start date.')
      }
    }
  }, [startDate, endDate, car.price_per_day])

  const handleCalendarSelect = (day: Date | undefined) => {
    if (!day) return

    if (isBookedDay(day)) {
      setError('This date is already booked.')
      return
    }

    // No start date yet
    if (!startDate) {
      setStartDate(day.toISOString().split('T')[0])
      setEndDate('')
      return
    }

    const s = new Date(startDate)

    // selecting end date
    if (!endDate) {
      if (day <= s) {
        setError('End date must be after start date.')
        return
      }

      const overlaps = bookedRanges.some(
        (b) =>
          isWithinInterval(day, { start: b.from, end: b.to }) ||
          isWithinInterval(s, { start: b.from, end: b.to })
      )

      if (overlaps) {
        setError('Selected date range includes booked dates.')
        return
      }

      setEndDate(day.toISOString().split('T')[0])
      return
    }

    // restart selection
    setStartDate(day.toISOString().split('T')[0])
    setEndDate('')
  }

  const averageRating = useMemo(() => {
    if (!reviews.length) return 0
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
  }, [reviews])

  const canReview = useMemo(() => {
    if (!currentUser) return false

    const hasReviewed = reviews.some(
      (r) => r.user_id === currentUser.id && r.car.id === car.id
    )
    if (hasReviewed) return false
    const hasCompletedBooking = bookings.some(
      (b) =>
        b.user_id === currentUser.id &&
        b.car.id === car.id &&
        new Date(b.end_date) < new Date()
    )
    console.log('currentUser', currentUser)
    console.log('hasCompletedBooking', hasCompletedBooking)

    return hasCompletedBooking
  }, [currentUser, reviews, bookings, car.id])

  const handleBooking = async () => {
    if (!currentUser) {
      router.push('/auth/login')
      return
    }

    if (!startDate || !endDate || totalPrice <= 0) {
      setError('Please select valid start and end dates.')
      return
    }

    try {
      const res = await fetch('/api/bookings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          carId: car.id,
          startDate,
          endDate,
          totalPrice,
          paymentOption,
        }),
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Booking failed')

      const stripeRes = await fetch('/api/stripe/checkout', {
        method: 'POST',
        body: JSON.stringify(result.stripeSessionPayload),
      })

      const { url } = await stripeRes.json()
      window.location.href = url
    } catch (err: unknown) {
      if (err instanceof Error) alert('❌ ' + err.message)
    }
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!rating) return alert('Please give a rating')
    if (!comment.trim()) return alert('Please write a comment')

    try {
      setIsSubmittingReview(true)

      const res = await fetch('/api/reviews/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating,
          comment,
          carId: car.id,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Failed to submit review')

      setComment('')
      setRating(0)

      router.refresh()
    } catch (err: unknown) {
      if (err instanceof Error) alert(err.message)
    } finally {
      setIsSubmittingReview(false)
    }
  }

  const payableNow =
    paymentOption === 'full'
      ? totalPrice
      : car.min_booking_amount ?? totalPrice * 0.25

  const isBookingButtonDisabled =
    currentUser && (!startDate || !endDate || !!error)

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'dd/MM/yyyy')
  }
  const currency = process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || 'INR'
  return (
    <div className="animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* LEFT: Car Info */}
        <div className="lg:col-span-3">
          <Image
            width={500}
            height={96}
            src={car.image_url || '/placeholder-car.png'}
            alt={car.name}
            className="w-full h-96 object-cover rounded-lg shadow-xl mb-6"
          />
          <h1 className="text-4xl font-extrabold text-white">
            {car.name} {car.model}
          </h1>
          <div className="flex items-center space-x-4 mt-2 text-brand-light">
            <span>{car.year}</span>
            <span>&bull;</span>
            <span>{car.type}</span>
          </div>
          <UniversalShare
            url={`${process.env.NEXT_PUBLIC_BASE_URL}/cars/${car.slug}`}
            title={`Rent ${car.name} today!`}
          />
          <p className="mt-6 text-brand-light leading-relaxed">
            {car.description}
          </p>
        </div>

        {/* RIGHT: Booking Widget */}
        <div className="lg:col-span-2">
          <div className="bg-brand-secondary p-6 rounded-lg shadow-lg sticky top-24">
            {/* Car Price */}
            <div className="flex justify-between items-baseline mb-4">
              <p className="text-2xl font-bold text-white">
                <CurrencySymbol code={currency} />
                {car.price_per_day}
                <span className="text-sm font-normal text-brand-light">
                  /day
                </span>
              </p>
              <div className="flex items-center">
                <Star
                  className={`w-5 h-5 ${
                    averageRating > 0 ? 'text-yellow-400' : 'text-gray-600'
                  }`}
                  fill="currentColor"
                />
                <span className="ml-1 text-white font-semibold">
                  {averageRating.toFixed(1)}
                </span>
                <span className="ml-1 text-brand-light text-sm">
                  ({reviews.length} reviews)
                </span>
              </div>
            </div>

            {/* Booking Dates */}
            {/* BEAUTIFUL CALENDAR */}
            <div className="mt-4 bg-brand-primary w-full p-4 rounded-lg border border-brand-accent">
              <h3 className="text-white font-semibold mb-2">
                Select Dates on Calendar
              </h3>

              <DayPicker
                mode="range"
                selected={
                  startDate && endDate
                    ? { from: new Date(startDate), to: new Date(endDate) }
                    : startDate
                    ? { from: new Date(startDate) }
                    : undefined
                }
                onDayClick={handleCalendarSelect}
                disabled={[...bookedRanges, { before: new Date() }]}
                modifiers={{
                  booked: bookedRanges,
                }}
                modifiersClassNames={{
                  booked: 'cursor-not-allowed opacity-60 bg-red-600 text-white',
                }}
                classNames={{
                  day: 'rdp-day',
                }}
                components={{
                  DayContent: ({ date }) => {
                    const isBooked = isBookedDay(date)
                    const bookedColor = getBookedColor(date)

                    return (
                      <div
                        className={`w-8 h-8 flex items-center justify-center rounded-md transition
                        ${isBooked ? `${bookedColor} text-white` : ''}
                        ${
                          !isBooked
                            ? 'hover:bg-blue-600/40 cursor-pointer'
                            : 'cursor-not-allowed'
                        }
                      `}
                      >
                        {date.getDate()}
                      </div>
                    )
                  },
                }}
              />
            </div>

            {/* Payment Option */}
            {totalPrice > 0 && (
              <div className="mt-4 border-t border-brand-accent pt-4">
                <h3 className="font-semibold text-white mb-2">
                  Payment Option
                </h3>
                <div className="flex items-center gap-4">
                  <label className="flex items-center text-brand-light cursor-pointer">
                    <input
                      type="radio"
                      name="paymentOption"
                      value="full"
                      checked={paymentOption === 'full'}
                      onChange={() => setPaymentOption('full')}
                      className="mr-2 accent-brand-accent"
                    />
                    Full Payment
                  </label>

                  <label className="flex items-center text-brand-light cursor-pointer">
                    <input
                      type="radio"
                      name="paymentOption"
                      value="partial"
                      checked={paymentOption === 'partial'}
                      onChange={() => setPaymentOption('partial')}
                      className="mr-2 accent-brand-accent"
                    />
                    Partial Payment
                  </label>
                </div>

                <div className="mt-3 bg-brand-primary/40 border border-brand-accent/40 rounded-lg p-3">
                  <p className="text-brand-light text-sm">
                    {paymentOption === 'full' ? (
                      <>You will pay the full booking amount now.</>
                    ) : (
                      <>
                        You will pay a partial amount now (
                        <CurrencySymbol code={currency} />
                        {car.min_booking_amount ?? totalPrice * 0.25}
                        ). Remaining due at pickup.
                      </>
                    )}
                  </p>
                </div>
              </div>
            )}

            {/* Total Section */}
            {totalPrice > 0 && (
              <div className="mt-4 border-t border-brand-accent pt-4">
                <h3 className="font-semibold text-white">Total</h3>
                <div className="flex justify-between items-center text-white text-xl font-bold mt-2">
                  <span>Total Price:</span>
                  <span>
                    <CurrencySymbol code={currency} />
                    {totalPrice.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-brand-light text-sm mt-1">
                  <span>Payable Now:</span>
                  <span className="text-brand-accent font-semibold text-lg flex items-center">
                    <CurrencySymbol code={currency} />
                    {payableNow.toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

            {/* Book Button */}
            <button
              onClick={handleBooking}
              disabled={isBookingButtonDisabled}
              className="w-full mt-5 bg-brand-accent text-white font-bold py-3 rounded-lg hover:bg-brand-light hover:text-brand-primary transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              {currentUser ? 'Book Now' : 'Login to Book'}
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12">
        <h2 className="text-3xl font-bold text-white border-b border-brand-accent pb-2">
          Reviews & Ratings
        </h2>

        {canReview && (
          <form
            onSubmit={handleReviewSubmit}
            className="my-6 bg-brand-secondary p-6 rounded-lg"
          >
            <h3 className="text-xl font-semibold text-white mb-2">
              Leave a Review
            </h3>
            <div className="flex items-center mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-7 h-7 cursor-pointer transition-colors ${
                    rating >= star
                      ? 'text-yellow-400'
                      : 'text-gray-600 hover:text-yellow-500'
                  }`}
                  fill="currentColor"
                  onClick={() => setRating(star)}
                />
              ))}
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us about your experience..."
              rows={4}
              className="w-full bg-brand-primary p-3 rounded-md border border-brand-accent text-white"
              required
            />
            <Button
              type="submit"
              disabled={isSubmittingReview || !rating || !comment.trim()}
              className={`mt-4 flex items-center justify-center bg-brand-accent text-white font-bold py-2 px-5 rounded-lg transition-colors
                ${
                  isSubmittingReview
                    ? 'opacity-60 cursor-not-allowed'
                    : 'hover:bg-brand-light hover:text-brand-primary'
                }
              `}
            >
              {isSubmittingReview ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Submitting
                </>
              ) : (
                <>
                  <Send size={16} className="mr-2" /> Submit Review
                </>
              )}
            </Button>
          </form>
        )}

        {reviews.length > 0 ? (
          <div className="space-y-6 mt-6">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="bg-brand-secondary p-5 rounded-lg"
              >
                <div className="flex items-center mb-3">
                  <UserCircle className="w-10 h-10 text-brand-light mr-3" />
                  <div>
                    <p className="font-semibold text-white">
                      {review.user?.name || 'Anonymous'}
                    </p>
                    <p className="text-xs text-brand-light">
                      {formatDate(review.created_at)}
                    </p>
                  </div>
                  <div className="ml-auto flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < review.rating
                            ? 'text-yellow-400'
                            : 'text-gray-600'
                        }`}
                        fill="currentColor"
                      />
                    ))}
                  </div>
                </div>
                <p className="text-brand-light">{safeHTML(review.comment)}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-6 text-brand-light bg-brand-secondary p-5 rounded-lg">
            No reviews yet. Be the first to review this car!
          </p>
        )}
      </div>
    </div>
  )
}
