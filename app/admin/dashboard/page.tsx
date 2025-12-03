import DashboardClient from '@/components/admin/dashboard/DashboardClient'
import { createClient } from '@/lib/supabase/server'
import { Booking, Car, CarRankingItem, User } from '@/types'

const OG_IMAGE =
  '/img/placeholder-car.png'

interface MonthlyData {
  label: string
  year: number
  month: number
  total: number
}

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  // ---------------------------
  // Fetch bookings
  // ---------------------------
  const { data: bookingsRaw } = (await supabase
    .from('bookings')
    .select('id, created_at, amount_paid, status, car_id, user_id')
    .order('created_at', { ascending: false })) as { data: Booking[] | null }

  const bookings: Booking[] = bookingsRaw ?? []

  // ---------------------------
  // Fetch cars
  // ---------------------------

  const { data: carsRaw } = (await supabase
    .from('cars')
    .select('id, name, slug, price_per_day, image_url')) as {
    data: Car[] | null
  }

  const cars: Car[] = carsRaw ?? []

  // ---------------------------
  // Fetch users
  // ---------------------------
  const { data: usersRaw } = (await supabase.from('users').select('id')) as {
    data: User[] | null
  }

  const users: User[] = usersRaw ?? []

  // ---------------------------
  // Monthly Earnings (12 months)
  // ---------------------------
  const now = new Date()
  const months: MonthlyData[] = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1)
    return {
      label: d.toLocaleString('default', { month: 'short', year: 'numeric' }),
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      total: 0,
    }
  })

  bookings.forEach((b) => {
    const dt = new Date(b.created_at)
    const idx = months.findIndex(
      (m) => m.year === dt.getFullYear() && m.month === dt.getMonth() + 1
    )
    if (idx >= 0) months[idx].total += Number(b.amount_paid || 0)
  })

  // ---------------------------
  // Car performance ranking
  // ---------------------------
  const carCounts: Record<string, number> = {}

  bookings.forEach((b) => {
    if (!b.car.id) return
    carCounts[b.car.id] = (carCounts[b.car.id] || 0) + 1
  })

  const carRanking: CarRankingItem[] = Object.entries(carCounts)
    .map(([carId, count]) => {
      const meta = cars.find((c) => c.id === carId)
      return {
        carId,
        name: meta?.name || 'Unknown',
        image_url: meta?.image_url || null,
        count,
      }
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  // ---------------------------
  // Totals
  // ---------------------------
  const totalRevenue = bookings.reduce(
    (sum, b) => sum + Number(b.amount_paid || 0),
    0
  )

  const activeRentals = bookings.filter((b) => b.status === 'Confirmed').length
  const totalCars = cars?.length ?? 0
  const totalUsers = users?.length ?? 0

  // ---------------------------
  // Latest 10 bookings
  // ---------------------------
  const latestBookings = bookings.slice(0, 10)

  // ---------------------------
  // Render
  // ---------------------------
  return (
    <DashboardClient
      monthlyData={months}
      latestBookings={latestBookings}
      carRanking={carRanking}
      totals={{
        totalRevenue,
        activeRentals,
        totalCars,
        totalUsers,
      }}
      ogImage={OG_IMAGE}
    />
  )
}
