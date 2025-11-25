import { z } from "zod";

export const carFormSchema = z.object({
  name: z.string().min(2, "Car name must be at least 2 characters"),
  model: z.string().min(1, "Model is required"),
  year: z
    .number("Year must be a number")
    .min(1900, "Year must be valid")
    .max(new Date().getFullYear() + 1, "Year cannot be in the far future"),
  type: z.string().min(2, "Car type is required"),
  price_per_day: z
    .number("Price must be a number")
    .min(1, "Price must be greater than 0"),
  image_file: z.any().optional(),
  image_url: z.string().optional(), 
  is_available: z.boolean(),
  is_featured: z.boolean(),
  description: z.string().min(10, "Description must be at least 10 characters"),
  min_booking_amount: z
    .number("Minimum booking amount must be a number")
    .optional(),
});

export type CarFormInput = z.infer<typeof carFormSchema>;
