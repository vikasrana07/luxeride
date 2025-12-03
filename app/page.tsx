'use client'

import { useEffect, useState, useMemo } from 'react'
import { Search } from 'lucide-react'
import CarCard from '@/components/CarCard'
import FeaturedCarsCarousel from '@/components/FeaturedCarsCarousel'
import SmartTripPlanner from '@/components/SmartTripPlanner'
import StatsSection from '@/components/StatsSection'
import { Car } from '@/types'
import Link from 'next/link'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select'
import { useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
export default function Home() {
  const [cars, setCars] = useState<Car[]>([])
  const [featuredCars, setFeaturedCars] = useState<Car[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('All')
  const [loading, setLoading] = useState(true)
  const params = useSearchParams();

  useEffect(() => {
    const error = params.get("error");
    const description = params.get("error_description");

    if (error) {
      toast.error(description || "Something went wrong.");
    }
  }, [params]);
  // ✅ Fetch all cars from Supabase
  useEffect(() => {
    const fetchCars = async () => {
      try {
        setLoading(true)

        const res = await fetch('/api/cars', {
          method: 'GET',
          cache: 'no-store', // prevents stale data
        })

        const result = await res.json()

        if (!res.ok) throw new Error(result.error)

        setCars(result.cars)

        const featured = result.cars.filter(
          (c: Car) => c.is_featured && c.is_available
        )
        setFeaturedCars(featured)
      } catch (err: any) {
        console.error('Error loading cars:', err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchCars()
  }, [])

  // ✅ Derived filters
  const filteredCars = useMemo(() => {
    return cars.filter((car) => {
      const matchesSearch =
        car.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (car.model &&
          car.model.toLowerCase().includes(searchTerm.toLowerCase()))

      const matchesType = typeFilter === 'All' || car.type === typeFilter

      return matchesSearch && matchesType
    })
  }, [cars, searchTerm, typeFilter])

  const carTypes = useMemo(() => {
    const types = new Set(cars.map((c) => c.type))
    return Array.from(types)
  }, [cars])

  // ✅ Skeleton for Featured Section
  const featuredSkeleton = (
    <section className="relative">
      <h2 className="text-4xl justify-centerfont-extrabold text-white text-center mb-8">
        Featured Rides
      </h2>
      <div className="flex overflow-x-auto justify-center space-x-8 p-4 scrollbar-hide">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="flex-shrink-0 w-[90vw] sm:w-1/2 md:w-1/3 lg:w-1/4 bg-brand-secondary rounded-xl animate-pulse"
          >
            <div className="h-56 bg-gray-700 rounded-t-xl" />
            <div className="p-4 space-y-3">
              <div className="h-4 bg-gray-600 rounded w-3/4" />
              <div className="h-6 bg-gray-500 rounded w-1/2" />
              <div className="h-4 bg-gray-600 rounded w-2/3" />
              <div className="h-10 bg-gray-500 rounded-lg mt-4" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )

  // ✅ Skeleton for Listing Section
  const listingSkeleton = (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {[...Array(6)].map((_, index) => (
        <div
          key={index}
          className="bg-brand-secondary rounded-xl shadow-lg overflow-hidden animate-pulse"
        >
          <div className="w-full h-56 bg-gray-700" />
          <div className="p-6 space-y-4">
            <div className="h-4 bg-gray-600 rounded w-1/3" />
            <div className="h-6 bg-gray-500 rounded w-2/3" />
            <div className="h-4 bg-gray-600 rounded w-1/2" />
            <div className="flex justify-between mt-6">
              <div className="h-6 bg-gray-500 rounded w-1/4" />
              <div className="h-6 bg-gray-600 rounded w-1/5" />
            </div>
            <div className="h-10 bg-gray-600 rounded-lg mt-6" />
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-20 bg-brand-secondary rounded-lg shadow-xl">
        <div className="container mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight">
            Experience<span className="text-brand-accent"> Luxury </span>On The
            Road
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-brand-light">
            Rent the car of your dreams from our exclusive collection of luxury
            and sports vehicles.
          </p>
          <Link
            href="#car-listing"
            className="mt-8 inline-block bg-brand-accent text-white font-bold py-3 px-8 rounded-lg hover:bg-brand-light hover:text-brand-primary transition-colors duration-300"
          >
            Browse Collection
          </Link>
        </div>
      </section>

      {/* ✅ Featured Cars Section */}
      {loading ? (
        featuredSkeleton
      ) : featuredCars.length > 0 ? (
        <FeaturedCarsCarousel cars={featuredCars} />
      ) : null}
      <StatsSection />

      <SmartTripPlanner cars={featuredCars} />

      {/* Car Listing Section */}
      {/* ✅ Car Listing Section */}
      <section id="car-listing" className="py-16">
        <h2 className="text-4xl font-extrabold text-white text-center">
          Our Collection
        </h2>
        <p className="mt-4 text-center max-w-2xl mx-auto text-brand-light">
          Find the perfect vehicle for any occasion. Filter by type or search
          for your favorite model.
        </p>

        {/* Filters */}
        <div className="my-8 flex flex-col md:flex-row gap-4 justify-center items-center">
          <div className="relative w-full md:w-[70%]">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-light"
              size={20}
            />
            <input
              type="text"
              placeholder="Search by name or model..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-brand-secondary border border-brand-accent p-3 pl-10 rounded-md text-white outline-none focus:ring-2 focus:ring-brand-light"
            />
          </div>

          <div className="w-full md:w-[30%]">
            <Select
              defaultValue={typeFilter}
              onValueChange={(v) => setTypeFilter(v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Types" >All Types</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {carTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* ✅ Listing Section */}
        {loading ? (
          listingSkeleton
        ) : filteredCars.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-brand-secondary rounded-lg">
            <h3 className="text-2xl font-bold text-white">No Cars Found</h3>
            <p className="text-brand-light mt-2">
              Your search and filter criteria did not match any available cars.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
