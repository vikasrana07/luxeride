import CarDetailsClient from '@/components/CarDetailsClient'
import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';

export const dynamic = "force-dynamic"; 
export async function generateMetadata({ params }: any) {
  const { id } = await params;
  const supabase = await createClient();

  // Fetch car directly from Supabase
  const { data: car } = await supabase
    .from("cars")
    .select("*")
    .eq("slug", id)
    .single();

  if (!car) {
    return {
      title: "Car Not Found | LuxeRide",
      description: "This car does not exist or is unavailable.",
    };
  }

  const title = `${car.name} ${car.model} | LuxeRide Rentals`;
  const description = car.description?.slice(0, 150) || "Rent premium cars with LuxeRide.";
  const image = car.image_url;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/cars/${id}`,
      images: [{ url: image }],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

// ⭐ STEP 2: Your page component stays below
export default async function CarDetailPage({ params }: any) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/cars/${id}`, {
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || !data.car) {
    notFound();
  }

  return (
    <CarDetailsClient
      car={data.car}
      reviews={data.reviews || []}
      bookings={data.bookings || []}
      currentUser={user}
    />
  );
}
