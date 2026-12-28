import { z } from "zod";
import { CATEGORIES } from "./categories";

// All input is checked again on the server with Zod. Browser checks are
// only for convenience; the server is the real security boundary.
export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(60),
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(72),
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(72),
});

// Only Unsplash image links are accepted, so users cannot make the site
// load pictures from any random address (allowlist rule from the brief).
const imageUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => value === "" || value.startsWith("https://images.unsplash.com/"),
    "Image URL must be empty or an https://images.unsplash.com/ link."
  );

export const productSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(90),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(600),
  price: z.coerce.number().min(1, "Price must be at least Rs 1.").max(10000000),
  stock: z.coerce.number().int("Stock must be a whole number.").min(0).max(10000),
  category: z.enum(CATEGORIES),
  imageUrl: imageUrlSchema.optional().default(""),
});

export const orderSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name.").max(60),
  address: z.string().trim().min(8, "Enter your full delivery address.").max(200),
  phone: z.string().trim().min(7, "Enter a valid phone number.").max(20),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(20),
      })
    )
    .min(1, "Your cart is empty.")
    .max(20),
});

export function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Invalid input.";
}
