import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateUniqueSlug } from "@/lib/utils";

export async function POST(req: Request) {
  const supabase = createAdminClient();
  const formData = await req.formData();

  const image = formData.get("image") as File | null;
  let image_url = null;

  // Upload Image
  if (image) {
    const buffer = Buffer.from(await image.arrayBuffer());
    const filename = `${Date.now()}-${image.name.replace(/\s+/g, "-")}`;

    const { error } = await supabase.storage
      .from("car-images")
      .upload(filename, buffer, {
        contentType: image.type,
        upsert: false,
      });

    if (error) {
      console.error("Supabase Upload Error:", error);
      return NextResponse.json(
        { error: "Image upload failed" },
        { status: 500 }
      );
    }

    const { data: publicUrl } = supabase.storage
      .from("car-images")
      .getPublicUrl(filename);

    image_url = publicUrl.publicUrl;
  }

  // Form fields
  const name = formData.get("name") as string;
  const model = formData.get("model") as string;
  const type = formData.get("type") as string;
  const year = Number(formData.get("year"));
  const description = formData.get("description") as string;
  const price = Number(formData.get("price_per_day"));
  const min_booking_amount = Number(formData.get("min_booking_amount"));
  const is_available = formData.get("is_available") === "true";

  // Generate unique slug
  const slug = await generateUniqueSlug(name, supabase);

  // Insert into Supabase DB
  const { data: car, error: dbError } = await supabase
    .from("cars")
    .insert([
      {
        name,
        slug,
        model,
        type,
        year,
        description,
        price_per_day: price,
        min_booking_amount,
        is_available,
        image_url,
      },
    ])
    .select()
    .single();

  if (dbError) {
    console.error(dbError);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }

  return NextResponse.json({ success: true, car });
}
