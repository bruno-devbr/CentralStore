import z from "zod";

export const UpdateUserSchema = z
  .object({
    first_name: z.string().trim().min(1).max(50).optional(),
    last_name: z.string().trim().min(1).max(50).optional(),
  })
  .strict()
  .refine(
    (data) => data.first_name !== undefined || data.last_name !== undefined,
    { message: "At least one field must be provided" },
  );

export const UpdateEmailSchema = z
  .object({
    email: z.email().trim().max(254),
  })
  .strict();

export const UpdatePasswordSchema = z
  .object({
    password: z.string().min(8).max(72),
  })
  .strict();
