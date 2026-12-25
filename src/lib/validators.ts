import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z
  .object({
    fullName: z.string().min(2, "Full name is required"),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const addressSchema = z.object({
  label: z.string().min(1, "Label is required"),
  full_name: z.string().min(2, "Recipient name is required"),
  line1: z.string().min(4, "Street address is required"),
  line2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().optional(),
  postal_code: z.string().min(3, "Postal code is required"),
  country: z.string().min(2, "Country is required"),
  phone: z.string().optional(),
});

export const checkoutSchema = z.object({
  email: z.string().email("Valid email is required"),
  full_name: z.string().min(2, "Full name is required"),
  line1: z.string().min(4, "Delivery address is required"),
  line2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().optional(),
  postal_code: z.string().min(3, "Postal code is required"),
  country: z.string().min(2, "Country is required"),
  phone: z.string().optional(),
  shipping_method: z.enum(["standard", "express", "atelier"]),
  notes: z.string().max(400).optional(),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  subject: z.string().min(3, "Subject is required"),
  message: z.string().min(12, "Please provide at least 12 characters"),
});

export const profileSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  phone: z.string().optional(),
});

export const adminProductSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  subtitle: z.string().min(2, "Subtitle is required"),
  sku: z.string().min(3, "SKU is required"),
  category: z.enum(["Outerwear", "Knitwear", "Tops", "Bottoms", "Accessories", "Footwear"]),
  price_usd: z.coerce.number().min(1, "Price must be positive"),
  material: z.string().min(3, "Material details required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  is_new_arrival: z.boolean(),
  is_featured: z.boolean(),
  stock_quantity: z.coerce.number().int().min(0),
});
