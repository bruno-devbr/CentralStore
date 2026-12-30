import { AppError } from "@/lib/errors/app-error";
import { getError } from "@/lib/errors/get-error";
import { LoginBodySchema } from "@/lib/schemas/auth";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import {
  createAuthCallbackUrl,
  getSafeNextPath,
} from "@/lib/supabase/redirect";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient(); // Initialize the Supabase server client.
    const body = await req.json(); // Parse the request body.

    // Validate the request body against the authentication schema.
    const { data: schema, error: errorSchema } =
      LoginBodySchema.safeParse(body);

    if (errorSchema) {
      throw errorSchema;
    }

    const provider = schema.provider;

    // Authenticate users with email and password.
    if (provider === "email") {
      const userValues = schema.user_values!;

      const { error } = await supabase.auth.signInWithPassword({
        email: userValues.email,
        password: userValues.password,
      });

      if (error) {
        throw error;
      }

      // Return a success response after establishing the user session.
      return NextResponse.json(
        {
          data: {
            message: "User logged in successfully.",
          },
        },
        { status: 200 },
      );
    }

    // Validate the requested destination to prevent external redirects.
    const safeNext = getSafeNextPath(
      req.nextUrl.searchParams.get("next"),
      req.nextUrl.origin,
    );

    // Build the callback URL while preserving the validated destination.
    const redirectTo = createAuthCallbackUrl(safeNext);

    // Initiate OAuth authentication with the selected provider.
    if (provider === "github" || provider === "google") {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          // Redirect the provider back to the application's authentication callback.
          redirectTo: redirectTo.toString(),
        },
      });

      if (error) {
        throw error;
      }

      // Return the authorization URL for the frontend to handle the OAuth redirect.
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
    return getError(error);
  }
}
