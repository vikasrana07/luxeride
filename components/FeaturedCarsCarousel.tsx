import React, { useRef, useState, useEffect } from 'react'
import { Car } from '../types'
import CarCard from './CarCard'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface FeaturedCarsCarouselProps {
  cars: Car[]
}

const FeaturedCarsCarousel: React.FC<FeaturedCarsCarouselProps> = ({ cars }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [visibleCards, setVisibleCards] = useState(3)

  // ✅ Responsive card count
  useEffect(() => {
    const updateVisibleCards = () => {
      if (window.innerWidth < 640) setVisibleCards(1)
      else if (window.innerWidth < 1024) setVisibleCards(2)
      else setVisibleCards(3)
    }
    updateVisibleCards()
    window.addEventListener('resize', updateVisibleCards)
    return () => window.removeEventListener('resize', updateVisibleCards)
  }, [])

  if (!cars || cars.length === 0) return null

  const scroll = (direction: 'left' | 'right') => {
    const container = scrollContainerRef.current
    if (!container) return

    const gap = 24 // Tailwind gap-6 = 1.5rem
    const cardWidth =
      (container.clientWidth - gap * (visibleCards - 1)) / visibleCards

    const scrollLeft = container.scrollLeft
    const scrollWidth = container.scrollWidth
    const clientWidth = container.clientWidth

    // 🔁 Infinite scroll without edge gaps
    if (direction === 'left' && scrollLeft <= 0) {
      container.scrollTo({ left: scrollWidth - clientWidth, behavior: 'smooth' })
    } else if (
      direction === 'right' &&
      scrollLeft + clientWidth >= scrollWidth - 1
    ) {
      container.scrollTo({ left: 0, behavior: 'smooth' })
    } else {
      container.scrollBy({
        left: direction === 'left' ? -(cardWidth + gap) : cardWidth + gap,
        behavior: 'smooth',
      })
    }
  }

  return (
    <section className="relative w-full max-w-7xl mx-auto overflow-hidden">
      <h2 className="text-4xl font-extrabold text-white text-center mb-8">
        Featured Rides
      </h2>

      {/* Left Button */}
      <div className="absolute inset-y-0 left-0 z-10 flex items-center">
        <button
          onClick={() => scroll('left')}
          className="bg-brand-secondary/60 hover:bg-brand-secondary p-3 rounded-full text-white transition-colors ml-2 shadow-lg"
        >
          <ChevronLeft size={24} />
        </button>
      </div>

      {/* Right Button */}
      <div className="absolute inset-y-0 right-0 z-10 flex items-center">
        <button
          onClick={() => scroll('right')}
          className="bg-brand-secondary/60 hover:bg-brand-secondary p-3 rounded-full text-white transition-colors mr-2 shadow-lg"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* ✅ Carousel container */}
      <div
        ref={scrollContainerRef}
        className="flex gap-6 snap-x snap-mandatory scroll-smooth hide-scrollbar"
        style={{
          overflowX: 'auto',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          alignItems: 'stretch',
        }}
      >
        {cars.map((car) => (
          <div
            key={car.id}
            className="flex-shrink-0 snap-start flex"
            style={{
              width: `calc((100% - ${
                visibleCards === 1 ? 0 : visibleCards === 2 ? 24 : 48
              }px) / ${visibleCards})`,
              height: '540px',
            }}
          >
            <div className="w-full h-full flex flex-col">
              <CarCard car={car} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default FeaturedCarsCarousel
