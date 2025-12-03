'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Car as CarIcon, Calendar } from 'lucide-react'
import type { Car } from '../types'
/* import UniversalShare from './UniversalShare' */
interface CarCardProps {
  car: Car
}

const CarCard: React.FC<CarCardProps> = ({ car }) => {
  const currency = process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || 'INR'
  return (
    <div className="bg-brand-secondary rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-transform duration-300 ease-in-out group">
      {/* Image Section */}
      <div className="relative">
        <Image
          width={400}
          height={280}
          className="w-full h-56 object-cover"
          src={car.image_url}
          alt={`${car.name} ${car.model}`}
          priority
        />
        <span
          className={`absolute top-2 right-2 px-3 py-1 text-xs font-semibold rounded-full bg-green-500 text-white`}
        >
          {car.type}
        </span>
      </div>

      {/* Info Section */}
      <div className="p-5">
        <p className="text-sm text-brand-light flex items-center mb-1">
          <CarIcon className="w-8 h-8 mr-2 text-brand-accent" />
          {car.type}
        </p>

        <h3 className="text-2xl font-bold text-white">{car.name}</h3>
        <p className="text-brand-light">{car.model}</p>

        <div className="mt-4 flex justify-between items-center">
          <span className="text-xl font-semibold text-white flex items-center">
            <p className=" mr-1 text-green-400">{currency}</p>
            {car.price_per_day}
            <span className="text-sm font-normal text-brand-light ml-1">
              / day
            </span>
          </span>

          <p className="text-brand-light flex items-center">
            <Calendar className="w-4 h-4 mr-1 text-brand-accent" />
            {car.year}
          </p>
        </div>
        {/* <UniversalShare
          url={`${process.env.NEXT_PUBLIC_BASE_URL}/cars/${car.slug}`}
          title={`Check out this ${car.name}`}
        /> */}
        <Link
          href={`/cars/${car.slug}`}
          className="block w-full text-center bg-brand-accent text-white font-bold py-3 rounded-lg mt-6 hover:bg-brand-light hover:text-brand-primary transition-colors duration-300"
        >
          View Details & Book
        </Link>
      </div>
    </div>
  )
}

export default CarCard
