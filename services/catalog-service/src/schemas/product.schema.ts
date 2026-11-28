import { z } from "zod";

export const createProductSchema = z.object({
  code: z.string().trim().min(1).max(100),

  title: z.string().trim().min(2).max(250),

  description: z.string().trim().min(1),

  fullDescription: z.string().trim().nullable().optional(),

  price: z.coerce.number().int().positive(),

  oldPrice: z.preprocess(
    (value) => (value === "" || value === undefined ? null : value),
    z.coerce.number().int().nonnegative().nullable(),
  ),

  quantity: z.coerce.number().int().min(0).default(0),

  category: z.string().trim().min(1).max(120),

  image: z.string().trim().min(1),
});

export const updateProductSchema = createProductSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export type CreateProductInput = z.infer<typeof createProductSchema>;

export type UpdateProductInput = z.infer<typeof updateProductSchema>;
