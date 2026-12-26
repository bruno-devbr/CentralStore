import { getError } from "@/lib/api/getError";
import { RegisterBodySchema } from "@/lib/schemas/register";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

// Handles user registration through email or OAuth providers.
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient(); // Initializes the Supabase client using the current request's authentication cookies.

    // Parses the request body and validates it against the registration schema.
    const body = await req.json();
    const schema = RegisterBodySchema.safeParse(body);

    // Throws validation errors to be handled by the centralized error handler.
    if (!schema.success) {
      throw schema.error;
    }

    const provider = schema.data.provider;

    // Builds the callback URL used after authentication.
    // The original destination is passed through the "next" query parameter.
    const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL}/api/auth/callback?next=${encodeURIComponent(schema.data.redirect)}`;

    // Handles registration through GitHub or Google OAuth.
    if (provider === "github" || provider === "google") {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo,
        },
      });

      if (error) {
        throw error;
      }

      // Returns the OAuth authorization URL for the frontend to redirect the user.
      return NextResponse.json({
        url: data.url,
      });
    }

    // Handles registration through email and password.
    if (provider === "email") {
      const user_values = schema.data.user_values;

      const { data, error } = await supabase.auth.signUp({
        email: user_values.email,
        password: user_values.password,
        options: {
          emailRedirectTo: redirectTo, // Sets the destination users are redirected to after email confirmation.

          // Stores additional profile information in the user's Supabase Auth metadata.
          data: {
            first_name: user_values.first_name,
            last_name: user_values.last_name,
          },
        },
      });

      if (error) {
        throw error;
      }

      // Returns basic user information and confirmation instructions.
      return NextResponse.json({
        message:
          "Registration successful. Please check your email to confirm your account.",
        user: {
          id: data.user?.id,
          email: data.user?.email,
        },
      });
    }

    throw new Error("Unsupported authentication provider"); // Handles unexpected authentication providers not covered above.
  } catch (error) {
    // Converts errors into standardized API responses.
    return getError(error);
  }
}
