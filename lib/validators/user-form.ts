import { z } from "zod";

export const userFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string("Invalid email"),
  role: z.enum(["admin", "user"]),
});

export type UserFormInput = z.infer<typeof userFormSchema>;
