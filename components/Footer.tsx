import React from 'react'

const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-primary border-t border-brand-secondary mt-12">
      <div className="container mx-auto py-6 px-4 text-center text-brand-light">
        <p>&copy; {new Date().getFullYear()} LuxeRide Car Rental. All rights reserved.</p>
        <p className="text-sm mt-2">Experience luxury on the road.</p>
      </div>
    </footer>
  )
}

export default Footer
