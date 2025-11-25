import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export async function generateUniqueSlug(name: string, supabase: any) {
  const base = slugify(name);
  let slug = base;
  let counter = 1;

  while (true) {
    const { data } = await supabase
      .from("cars")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (!data) break; // no duplicate slug found

    slug = `${base}-${counter}`;
    counter++;
  }

  return slug;
}