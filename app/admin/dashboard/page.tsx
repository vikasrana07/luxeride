// app/admin/dashboard/page.tsx
import DashboardClient from "@/components/admin/dashboard/DashboardClient";
import { createClient } from "@/lib/supabase/server";

const OG_IMAGE = "/mnt/data/A_placeholder_image_features_a_simple,_digital_gra.png";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  // Fetch bookings (last 12 months aggregated + latest)
  const { data: bookings = [] } = await supabase
    .from("bookings")
    .select("id, created_at, amount_paid, status, car_id, user_id")
    .order("created_at", { ascending: false });

  // Fetch cars (for ranking)
  const { data: cars = [] } = await supabase.from("cars").select("id, name, slug, price_per_day, image_url");

  // Fetch users count
  const { data: users = [] } = await supabase.from("profiles").select("id");

  // Prepare monthly earnings (last 12 months)
  const now = new Date();
  const months = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
    return {
      label: d.toLocaleString("default", { month: "short", year: "numeric" }),
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      total: 0,
    };
  });

  bookings?.forEach((b: any) => {
    const dt = new Date(b.created_at);
    const idx = months.findIndex((m) => m.year === dt.getFullYear() && m.month === dt.getMonth() + 1);
    if (idx >= 0) months[idx].total += Number(b.amount_paid || 0);
  });

  // Car performance: count bookings per car (top 5)
  const carCounts: Record<string, number> = {};
  bookings?.forEach((b: any) => {
    if (!b.car_id) return;
    carCounts[b.car_id] = (carCounts[b.car_id] || 0) + 1;
  });

  const carRanking = Object.entries(carCounts)
    .map(([carId, count]) => {
      const meta = cars?.find((c: any) => c.id === carId) || { id: carId, name: "Unknown", image_url: null };
      return { carId, name: meta.name, image_url: meta.image_url, count };
    })
    .sort((a: any, b: any) => b.count - a.count)
    .slice(0, 10);

  const totalRevenue = bookings?.reduce((s: number, b: any) => s + Number(b.amount_paid || 0), 0);
  const activeRentals = bookings?.filter((b: any) => b.status === "active").length;
  const totalCars = cars?.length;
  const totalUsers = users?.length;

  // latest bookings (limit 10)
  const latestBookings = bookings?.slice(0, 10);

  return (
    <DashboardClient
      monthlyData={months}
      latestBookings={latestBookings}
      carRanking={carRanking}
      totals={{
        totalRevenue,
        activeRentals,
        totalCars,
        totalUsers,
      }}
      ogImage={OG_IMAGE}
    />
  );
}
