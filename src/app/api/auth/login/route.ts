import { getError } from "@/lib/api/getError";
import { AuthBodySchema } from "@/lib/schemas/authSchema";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

// Handles user authentication through email/password or OAuth providers.
export async function POST(req: NextRequest) {
  try {
    // Initializes the Supabase client using the current request's authentication cookies.
    const supabase = await createClient();

    // Parses the request body and validates it against the authentication schema.
    const body = await req.json();
    const schema = AuthBodySchema.safeParse(body);

    // Throws validation errors to be handled by the centralized error handler.
    if (!schema.success) {
      throw schema.error;
    }

    // Retrieves the authentication provider selected in the request.
    const provider = schema.data.provider;

    // Builds the callback URL used after authentication.
    // The original destination is passed through the "next" query parameter.
    const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL}/api/auth/callback?next=${encodeURIComponent(schema.data.redirect)}`;

    // Handles authentication through GitHub or Google OAuth.
    if (provider === "github" || provider === "google") {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo,
        },
      });

      // Throws Supabase authentication errors to be handled centrally.
      if (error) {
        throw error;
      }

      // Returns the OAuth authorization URL for the frontend to redirect the user.
      return NextResponse.json({
        url: data.url,
      });
    }

    // Handles authentication through email and password.
    if (provider === "email") {
      // Retrieves the email and password provided in the request.
      const user_values = schema.data.user_values;

      // Attempts to authenticate the user using their email and password.
      const { data, error } = await supabase.auth.signInWithPassword({
        email: user_values.email,
        password: user_values.password,
      });

      // Throws Supabase authentication errors to be handled centrally.
      if (error) {
        throw error;
      }

      // Returns a success message and basic information about the authenticated user.
      return NextResponse.json({
        message: "Login successful.",
        user: {
          id: data.user.id,
          email: data.user.email,
        },
      });
    }

    // Handles unexpected authentication providers not covered by the schema.
    throw new Error("Unsupported login provider");
  } catch (error) {
    // Converts errors into standardized API responses.
    return getError(error);
  }
}
