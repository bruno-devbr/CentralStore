import * as z from "zod";

export const AuthBodySchema = z
  .object({
    provider: z.enum(["email", "google", "github"]),
    user_values: z
      .object({
        first_name: z.string().min(2).max(50),
        last_name: z.string().min(2).max(50),
        email: z.email(),
        password: z.string().min(8).max(72),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.provider === "email" && !data.user_values) {
      ctx.addIssue({
        code: "custom",
        path: ["user_values"],
        message: "User values are required for email authentication.",
      });
    }
  });

export const LoginBodySchema = z
  .object({
    provider: z.enum(["email", "google", "github"]),
    user_values: z
      .object({
        email: z.email(),
        password: z.string().min(1),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.provider === "email" && !data.user_values) {
      ctx.addIssue({
        code: "custom",
        path: ["user_values"],
        message: "User values are required for email authentication.",
      });
    }
  });

export const RequestPasswordResetSchema = z.object({
  email: z.email(),
});
