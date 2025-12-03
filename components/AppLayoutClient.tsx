'use client'
import { Toaster } from '@/components/ui/sonner'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { SupabaseAuthListener } from './supabase-auth-listener'
import { Suspense } from 'react'
import LoadingFallback from './LoadingFallback'

export default function AppLayoutClient({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Toaster position="top-right" />
      <SupabaseAuthListener />
      <Header />
      <Suspense fallback={<LoadingFallback />}>
        <main className="container mx-auto px-4 py-8">{children}</main>
      </Suspense>
      <Footer />
    </>
  )
}
