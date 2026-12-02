import { z } from "zod";

export const idParamsSchema = z.object({
  id: z.string().regex(/^[1-9]\d*$/, "ID must be a positive integer"),
});

export const createEventSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(1, "Title is required")
    .max(255, "Title must not exceed 255 characters"),
  description: z
    .string({ error: "Description is required" })
    .trim()
    .min(1, "Description is required"),
  category: z
    .string({ error: "Category is required" })
    .trim()
    .min(1, "Category is required")
    .max(100, "Category must not exceed 100 characters"),
  date: z
    .string({ error: "Date is required" })
    .trim()
    .min(1, "Date is required")
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Please provide a valid date",
    }),
  location: z
    .string({ error: "Location is required" })
    .trim()
    .min(1, "Location is required")
    .max(255, "Location must not exceed 255 characters"),
  total_seats: z
    .number({ error: "total_seats must be a number" })
    .int("total_seats must be an integer")
    .min(1, "total_seats must be greater than 0"),
  price: z
    .number({ error: "price must be a number" })
    .finite("price must be a finite number")
    .min(0, "price must be 0 or greater"),
});

export const updateEventSchema = z
  .object({
    title: z
      .string({ error: "Title must be a string" })
      .trim()
      .min(1, "Title cannot be empty")
      .max(255, "Title must not exceed 255 characters")
      .optional(),
    description: z
      .string({ error: "Description must be a string" })
      .trim()
      .min(1, "Description cannot be empty")
      .optional(),
    category: z
      .string({ error: "Category must be a string" })
      .trim()
      .min(1, "Category cannot be empty")
      .max(100, "Category must not exceed 100 characters")
      .optional(),
    date: z
      .string({ error: "Date must be a string" })
      .trim()
      .refine((val) => !Number.isNaN(Date.parse(val)), {
        message: "Please provide a valid date",
      })
      .optional(),
    location: z
      .string({ error: "Location must be a string" })
      .trim()
      .min(1, "Location cannot be empty")
      .max(255, "Location must not exceed 255 characters")
      .optional(),
    total_seats: z
      .number({ error: "total_seats must be a number" })
      .int("total_seats must be an integer")
      .min(1, "total_seats must be greater than 0")
      .optional(),
    price: z
      .number({ error: "price must be a number" })
      .finite("price must be a finite number")
      .min(0, "price must be 0 or greater")
      .optional(),
  })
  .strict()
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    {
      message: "At least one updatable field is required",
    }
  );

export const getEventsQuerySchema = z.object({
  search: z.string().optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
