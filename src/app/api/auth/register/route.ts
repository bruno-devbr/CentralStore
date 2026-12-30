import { AppError } from "@/lib/errors/app-error";
import { getError } from "@/lib/errors/get-error";
import { AuthBodySchema } from "@/lib/schemas/auth";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import {
  createAuthCallbackUrl,
  getSafeNextPath,
} from "@/lib/supabase/redirect";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const body = await req.json();

    // Validate the request body against the authentication schema.
    const { data: schema, error: schemaError } = AuthBodySchema.safeParse(body);

    if (schemaError) {
      throw schemaError;
    }

    const provider = schema.provider;

    // Handle email and password registration.
    if (provider === "email") {
      const userValues = schema.user_values!;

      // Validate the requested destination and build the authentication callback URL.
      const safeNext = getSafeNextPath(
        req.nextUrl.searchParams.get("next"),
        req.nextUrl.origin,
      );

      const redirectTo = createAuthCallbackUrl(safeNext);

      const { error } = await supabase.auth.signUp({
        email: userValues.email,
        password: userValues.password,
        options: {
          // Store additional user information in the authentication metadata.
          data: {
            first_name: userValues.first_name,
            last_name: userValues.last_name,
          },

          // Redirect users to the authentication callback after email confirmation.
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

    // Handle OAuth registration with GitHub and Google.
    if (provider === "github" || provider === "google") {
      // Validate the requested destination and build the authentication callback URL.
      const safeNext = getSafeNextPath(
        req.nextUrl.searchParams.get("next"),
        req.nextUrl.origin,
      );

      const redirectTo = createAuthCallbackUrl(safeNext);

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          // Redirect the OAuth provider back to the application's authentication callback.
          redirectTo: redirectTo.toString(),
        },
      });

      if (error) {
        throw error;
      }

      if (!data.url) {
        throw new AppError(
          "OAUTH_URL_NOT_AVAILABLE",
          500,
          "OAuth authorization URL could not be generated.",
        );
      }

      // Return the OAuth authorization URL for the frontend to handle the redirect.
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
