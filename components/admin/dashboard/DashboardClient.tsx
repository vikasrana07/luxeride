"use client";

import { useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { motion } from "framer-motion";
import { Briefcase, Users, Box } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Booking, CarRankingItem } from "@/types";
import CurrencySymbol from "@/components/CurrencySymbol";


export default function DashboardClient({
  monthlyData,
  latestBookings,
  carRanking,
  totals,
  ogImage,
}: {
  monthlyData: { label: string; total: number }[];
  latestBookings: Booking[];
  carRanking: CarRankingItem[];
  totals: { totalRevenue: number; activeRentals: number; totalCars: number; totalUsers: number };
  ogImage?: string;
}) {
  const revenueFormatted = (v: number) =>
    new Intl.NumberFormat(undefined, { style: "currency", currency: process.env.NEXT_PUBLIC_DEFAULT_CURRENCY ?? "USD" }).format(v);

  const areaData = useMemo(() => monthlyData.map((m) => ({ name: m.label, Earnings: Math.round(m.total) })), [monthlyData]);
const currency = (
      process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || 'INR'
    ).toLowerCase()
  return (
    <div className="space-y-8 p-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Admin Dashboard</h1>
            <p className="text-brand-light mt-1">Overview of bookings, revenue and car performance.</p>
          </div>

          {/* OG image preview (small) */}
          {ogImage && (
            <div className="hidden md:block">
              <Image src={ogImage} alt="OG" width={160} height={80} className="rounded-md object-cover" />
            </div>
          )}
        </div>
      </motion.div>

      {/* Metrics row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <div className="bg-brand-secondary p-5 rounded-lg shadow border border-brand-secondary/50">
            <div className="flex justify-between">
              <div>
                <p className="text-brand-light text-sm">Total Revenue</p>
                <h3 className="text-2xl font-bold text-white mt-1">{revenueFormatted(totals.totalRevenue)}</h3>
              </div>
              <div className="bg-green-500/20 p-3 rounded-full text-green-400">
                <CurrencySymbol code={currency} />
              </div>
            </div>
            <p className="text-xs text-brand-light mt-3">Lifetime earnings</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="bg-brand-secondary p-5 rounded-lg shadow border border-brand-secondary/50">
            <div className="flex justify-between">
              <div>
                <p className="text-brand-light text-sm">Total Bookings</p>
                <h3 className="text-2xl font-bold text-white mt-1">{latestBookings.length}</h3>
              </div>
              <div className="bg-blue-500/20 p-3 rounded-full text-blue-400">
                <Briefcase size={20} />
              </div>
            </div>
            <p className="text-xs text-brand-light mt-3">Recent bookings shown</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <div className="bg-brand-secondary p-5 rounded-lg shadow border border-brand-secondary/50">
            <div className="flex justify-between">
              <div>
                <p className="text-brand-light text-sm">Active Rentals</p>
                <h3 className="text-2xl font-bold text-white mt-1">{totals.activeRentals}</h3>
              </div>
              <div className="bg-brand-accent/20 p-3 rounded-full text-brand-accent">
                <Box size={20} />
              </div>
            </div>
            <p className="text-xs text-brand-light mt-3">Currently active</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="bg-brand-secondary p-5 rounded-lg shadow border border-brand-secondary/50">
            <div className="flex justify-between">
              <div>
                <p className="text-brand-light text-sm">Total Cars</p>
                <h3 className="text-2xl font-bold text-white mt-1">{totals.totalCars}</h3>
              </div>
              <div className="bg-purple-500/20 p-3 rounded-full text-purple-400">
                <Users size={20} />
              </div>
            </div>
            <p className="text-xs text-brand-light mt-3">Inventory size</p>
          </div>
        </motion.div>
      </div>

      {/* Charts + Latest bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Earnings Chart */}
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <div className="bg-brand-secondary p-6 rounded-lg shadow border border-brand-secondary/50 h-full">
            <h3 className="text-lg font-semibold text-white mb-3">Monthly Earnings</h3>
            <div style={{ width: "100%", height: 260 }}>
              <ResponsiveContainer>
                <AreaChart data={areaData} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2b2b2b" />
                  <XAxis dataKey="name" tick={{ fill: "#9ca3af" }} />
                  <YAxis tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v)} tick={{ fill: "#9ca3af" }} />
                  <Tooltip formatter={(v: any) => revenueFormatted(Number(v))} />
                  <Area type="monotone" dataKey="Earnings" stroke="#10b981" fill="url(#colorEarnings)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        {/* Latest Bookings Table */}
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="bg-brand-secondary p-6 rounded-lg shadow border border-brand-secondary/50">
            <h3 className="text-lg font-semibold text-white mb-3">Latest Bookings</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-sm text-brand-light border-b border-brand-secondary/40">
                    <th className="py-2">Booking</th>
                    <th className="py-2">Date</th>
                    <th className="py-2">Amount</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {latestBookings.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-brand-light">No bookings yet</td>
                    </tr>
                  ) : (
                    latestBookings.map((b) => (
                      <tr key={b.id} className="border-b last:border-b-0">
                        <td className="py-3 text-white">
                          <Link href={`/bookings/${b.id}`} className="underline">
                            #{b.id.slice(0, 8)}
                          </Link>
                        </td>
                        <td className="py-3 text-brand-light">{new Date(b.created_at).toLocaleString()}</td>
                        <td className="py-3 text-white">{revenueFormatted(Number(b.amount_paid || 0))}</td>
                        <td className={`py-3 font-semibold ${b.status === "Completed" ? "text-green-400" : "text-brand-light"}`}>
                          {b.status}
                        </td>
                        <td className="py-3">
                          <Link href={`/bookings/${b.id}`} className="text-sm text-brand-accent underline">View</Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 text-right">
              <Link href="/admin/bookings" className="text-sm text-brand-light underline">View all bookings</Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Car performance ranking */}
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <div className="bg-brand-secondary p-6 rounded-lg shadow border border-brand-secondary/50">
          <h3 className="text-lg font-semibold text-white mb-4">Top Cars (by bookings)</h3>

          <div className="grid gap-3">
            {carRanking.length === 0 ? (
              <div className="text-brand-light">No data yet</div>
            ) : (
              carRanking.map((c, idx) => (
                <div key={c.carId} className="flex items-center justify-between bg-brand-primary/10 p-3 rounded">
                  <div className="flex items-center gap-3">
                    {c.image_url ? (
                      <Image src={c.image_url} alt={c.name} width={56} height={40} className="rounded object-cover" />
                    ) : (
                      <div className="w-14 h-10 rounded bg-neutral-800 flex items-center justify-center text-sm text-brand-light">No image</div>
                    )}
                    <div>
                      <div className="text-white font-medium">{c.name}</div>
                      <div className="text-brand-light text-xs">{c.count} bookings</div>
                    </div>
                  </div>
                  <div className="text-brand-light text-sm">#{idx + 1}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
