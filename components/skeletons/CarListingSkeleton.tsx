// components/skeletons/CarListingSkeleton.tsx
export default function CarListingSkeleton() {
  return (
    <section id="car-listing" className="py-16 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[...Array(6)].map((_, index) => (
          <div
            key={index}
            className="bg-brand-secondary rounded-xl shadow-lg overflow-hidden"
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
    </section>
  )
}
