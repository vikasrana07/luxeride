'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Car, Briefcase, LogIn, Menu, X } from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import UserDropdown from './ui/user-dropdown'

export default function Header() {
  // Stable client instance
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()
  const pathname = usePathname()

  const [user, setUser] = useState<User | null>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    let mounted = true

    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser()
      if (!mounted) return
      if (error) console.warn('[Header] getUser error:', error)
      setUser(data?.user ?? null)
    }

    loadUser()

    // Listen for login/logout/session refresh
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return
        setUser(session?.user ?? null)
      }
    )

    return () => {
      mounted = false
      listener?.subscription?.unsubscribe()
    }
  }, [supabase])

  const isActive = useCallback(
    (path: string) => pathname === path,
    [pathname]
  )

  const linkBase =
    "px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center gap-2"

  const activeLink = "bg-brand-accent text-white"
  const inactiveLink = "text-brand-light hover:text-white hover:bg-brand-secondary/40"

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    router.push("/")
    router.refresh()
  }

  return (
    <header className="bg-brand-primary shadow-lg sticky top-0 z-50">
      <nav className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-white">
            <Car className="h-8 w-8 text-brand-accent" />
            <span className="text-2xl font-bold">LuxeRide</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4 ml-10">
            {user ? (
              <>
                <Link
                  href="/my-bookings"
                  className={cn(
                    linkBase,
                    isActive('/my-bookings') ? activeLink : inactiveLink
                  )}
                >
                  <Briefcase className="h-4 w-4" /> My Bookings
                </Link>

                <UserDropdown user={user} onLogout={handleLogout} />                
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className={cn(
                    linkBase,
                    isActive('/auth/login') ? activeLink : inactiveLink
                  )}
                >
                  <LogIn className="h-4 w-4" /> Login
                </Link>

                <Link
                  href="/auth/signup"
                  className="px-4 py-2 rounded-lg bg-brand-accent text-white font-semibold hover:bg-brand-light hover:text-brand-primary"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setIsMenuOpen((v) => !v)}
            className="md:hidden p-2 text-white"
            aria-label="toggle menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-brand-secondary rounded-lg shadow-md mt-2 py-4 flex flex-col items-center space-y-3 animate-slideDown">
            {user ? (
              <>
                <Link
                  href="/my-bookings"
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(
                    linkBase,
                    isActive('/my-bookings') ? activeLink : inactiveLink,
                    'w-full text-center'
                  )}
                >
                  My Bookings
                </Link>

                <Link
                  href="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(
                    linkBase,
                    isActive('/profile') ? activeLink : inactiveLink,
                    'w-full text-center'
                  )}
                >
                  Profile
                </Link>

                <button
                  onClick={handleLogout}
                  className={cn(linkBase, inactiveLink, 'w-full text-center')}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(
                    linkBase,
                    isActive('/auth/login') ? activeLink : inactiveLink,
                    'w-full text-center'
                  )}
                >
                  Login
                </Link>

                <Link
                  href="/auth/signup"
                  onClick={() => setIsMenuOpen(false)}
                  className="px-4 py-2 rounded-lg bg-brand-accent text-white font-semibold w-full text-center"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  )
}
