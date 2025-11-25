import React from 'react'
import { Car, Users, Smile } from 'lucide-react'

const StatsSection: React.FC = () => {
  const stats = [
    { icon: Car, value: '50+', label: 'Luxury Cars' },
    { icon: Users, value: '1,200+', label: 'Happy Clients' },
    { icon: Smile, value: '98%', label: 'Satisfaction Rate' },
  ]

  return (
    <section className="bg-brand-secondary py-12 rounded-lg">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          {stats.map((stat, index) => (
            <div key={index} className="p-6">
              <stat.icon className="h-12 w-12 mx-auto text-brand-accent mb-4" />
              <p className="text-4xl font-bold text-white">{stat.value}</p>
              <p className="text-brand-light mt-2">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default StatsSection
