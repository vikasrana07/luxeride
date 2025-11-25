'use client'
import { Toaster } from "@/components/ui/sonner"
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { SupabaseAuthListener } from './supabase-auth-listener'

export default function AppLayoutClient({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Toaster position="top-right"/>
      <SupabaseAuthListener />
      <Header />
      <main className="container mx-auto px-4 py-8">{children}</main>
      <Footer />
    </>
  )
}
