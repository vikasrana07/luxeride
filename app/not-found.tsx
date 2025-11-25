import Link from 'next/link'
import { Home, ArrowLeft, Car } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center text-center bg-brand-primary text-white px-6">
      <div className="animate-fade-in">
        <Car className="w-16 h-16 text-brand-accent mx-auto mb-6" />
        <h1 className="text-6xl font-extrabold mb-4">404</h1>
        <h2 className="text-2xl font-bold mb-2">Page Not Found</h2>
        <p className="text-brand-light max-w-md mx-auto mb-8">
          Oops! The page you’re looking for doesn’t exist or may have been moved.
        </p>

        <div className="flex gap-4 justify-center">
          <Link
            href="/"
            className="flex items-center gap-2 bg-brand-accent px-5 py-3 rounded-lg font-semibold hover:bg-brand-light hover:text-brand-primary transition-colors"
          >
            <Home size={18} /> Go Home
          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 border border-brand-accent px-5 py-3 rounded-lg text-brand-light hover:bg-brand-accent hover:text-white transition-colors"
          >
            <ArrowLeft size={18} /> Go Back
          </Link>
        </div>
      </div>
    </section>
  )
}
