import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Car } from '@/types'
import CarCard from '@/components/CarCard'
import { Search } from 'lucide-react'
import { Suspense } from 'react'
import CarListingSkeleton from '@/components/skeletons/CarListingSkeleton'

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const title = "Available Cars | LuxeRide Rentals";
  const description =
    "Explore our premium collection of luxury cars available for booking. Rent SUVs, Sedans, Sports Cars, and more at LuxeRide.";

  const url = `${process.env.NEXT_PUBLIC_BASE_URL}/cars`;

  return {
    title,
    description,

    openGraph: {
      title,
      description,
      url,
      type: "website",
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_BASE_URL}/cars-listing.png`,
          height: 630,
          alt: "LuxeRide Car Listings",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${process.env.NEXT_PUBLIC_BASE_URL}/cars-listing.png`],
    },

    // Optional
    alternates: {
      canonical: url,
    },
  };
}

async function CarsList() {
  const supabase = await createClient()

  const { data: cars, error } = await supabase
    .from('cars')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching cars:', error.message)
  }

  if (!cars || cars.length === 0) {
    return (
      <div className="text-center py-12 bg-brand-secondary rounded-lg">
        <h3 className="text-2xl font-bold text-white">No Cars Found</h3>
        <p className="text-brand-light mt-2">
          No cars are available in the system yet.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {cars.map((car: Car) => (
        <CarCard key={car.id} car={car} />
      ))}
    </div>
  )
}

export default async function CarsPage() {
  const supabase = await createClient()

  // ✅ Auth check
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/auth/login')
  }

  // ✅ Fetch car types for dropdown separately (faster)
  const { data: typeData } = await supabase
    .from('cars')
    .select('type')
    .not('type', 'is', null)

  const carTypes = Array.from(new Set(typeData?.map((c) => c.type))).filter(Boolean)

  return (
    <section id="car-listing" className="py-16">
      {/* ✅ Always visible header + filters */}
      <h2 className="text-4xl font-extrabold text-white text-center">
        Our Collection
      </h2>
      <p className="mt-4 text-center max-w-2xl mx-auto text-brand-light">
        Find the perfect vehicle for any occasion.
      </p>

      {/* Filters stay visible during loading */}
      <div className="my-8 flex flex-col md:flex-row gap-4 justify-center items-center">
        <div className="relative flex-grow w-full md:w-auto md:max-w-xs">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-light"
            size={20}
          />
          <input
            type="text"
            placeholder="Search by name or model..."
            disabled
            className="w-full bg-brand-secondary border border-brand-accent p-3 pl-10 rounded-md text-white opacity-60 cursor-not-allowed"
          />
        </div>

        <select
          disabled
          className="w-full md:w-auto bg-brand-secondary border border-brand-accent p-3 rounded-md text-white opacity-60 cursor-not-allowed"
        >
          <option value="All">All Types</option>
          {carTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {/* ✅ Only this part shows skeleton loader */}
      <Suspense fallback={<CarListingSkeleton />}>
        <CarsList />
      </Suspense>
    </section>
  )
}
