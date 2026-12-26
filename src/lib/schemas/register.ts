import z from "zod";

// Validates redirect URLs to ensure users can only be redirected
// to pages within the application's own domain.
const redirectSchema = z.url().refine((url) => {
  const parsedUrl = new URL(url);
  const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL!);

  return parsedUrl.origin === siteUrl.origin;
}, "Invalid redirect URL");

// Validates registration request data based on the selected authentication provider.
// Each provider has its own required fields.
export const RegisterBodySchema = z.discriminatedUnion("provider", [
  // Email registration requires user credentials and profile information.
  z.object({
    provider: z.literal("email"),
    redirect: redirectSchema,
    user_values: z.object({
      email: z.email(),
      password: z.string().min(8),
      first_name: z.string().min(1),
      last_name: z.string().min(1),
    }),
  }),

  // OAuth registration only requires the provider and redirect destination.
  z.object({
    provider: z.enum(["github", "google"]),
    redirect: redirectSchema,
  }),
]);
