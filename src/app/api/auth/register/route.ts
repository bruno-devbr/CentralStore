import { AppError } from "@/lib/errors/app-error";
import { getError } from "@/lib/errors/get-error";
import { AuthBodySchema } from "@/lib/schemas/auth";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient(); // Initialize the Supabase server client.
    const body = await req.json(); // Parse the request body.

    const { data: schema, error: schemaError } = AuthBodySchema.safeParse(body); // Validate the request body against the authentication schema.

    if (schemaError) {
      throw schemaError;
    }

    const provider = schema.provider;
    const requestedNext = req.nextUrl.searchParams.get("next") ?? "/"; // Retrieve the requested destination after authentication.

    // Default to the home page if the requested destination is invalid.
    let safeNext = "/";

    try {
      const target = new URL(requestedNext, req.nextUrl.origin);

      // Allow only relative paths pointing to the current application.
      if (
        target.origin === req.nextUrl.origin &&
        requestedNext.startsWith("/") &&
        !requestedNext.startsWith("//") &&
        !requestedNext.startsWith("/\\")
      ) {
        safeNext = `${target.pathname}${target.search}${target.hash}`;
      }
    } catch {
      // Keep the default destination when URL parsing fails.
      safeNext = "/";
    }

    // Build the authentication callback URL.
    const redirectTo = new URL(
      "/api/auth/callback",
      process.env.NEXT_PUBLIC_SITE_URL!,
    );

    // Preserve the original destination through the authentication flow.
    redirectTo.searchParams.set("next", safeNext);

    // Handle email and password registration.
    if (provider === "email") {
      const user_values = schema.user_values!;

      const { error } = await supabase.auth.signUp({
        email: user_values.email,
        password: user_values.password,
        options: {
          // Store additional user information in the authentication metadata.
          data: {
            first_name: user_values.first_name,
            last_name: user_values.last_name,
          },

          // Redirect users to the callback after email confirmation.
          emailRedirectTo: redirectTo.toString(),
        },
      });

      if (error) {
        throw error;
      }

      // Return a confirmation message after successful registration.
      return NextResponse.json(
        {
          data: {
            message: "Account created successfully. Please verify your email.",
          },
        },
        { status: 201 },
      );
    }

    // Handle OAuth authentication with GitHub and Google.
    if (provider === "github" || provider === "google") {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          // Redirect the OAuth provider back to the authentication callback.
          redirectTo: redirectTo.toString(),
        },
      });

      if (error) {
        throw error;
      }

      // Return the OAuth authorization URL to the frontend.
      return NextResponse.json({
        data: {
          url: data.url,
        },
      });
    }

    // Reject authentication providers that are not supported.
    throw new AppError(
      "UNSUPPORTED_AUTH_PROVIDER",
      400,
      "Unsupported authentication provider.",
    );
  } catch (error) {
    // Handle and format authentication and validation errors.
    return getError(error);
  }
}
