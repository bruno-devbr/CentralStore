import z from "zod";

export const EmailBodySchema = z.object({
  email: z.email(),
});
