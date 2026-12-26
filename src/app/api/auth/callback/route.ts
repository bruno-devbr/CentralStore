import { getError } from "@/lib/api/getError";
import { getSearchParams } from "@/lib/api/getSearchParams";
import { AppError } from "@/lib/errors/AppError";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient(); // Creates a Supabase client configured for server-side operations.
    const searchParams = getSearchParams(req); // Retrieves and parses the callback query parameters.

    const code = searchParams.code;
    const next = searchParams.next;

    // Retrieves the application's base URL for redirect validation.
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL!;

    // Ensures an authorization code was provided by the OAuth provider.
    if (!code) {
      throw new AppError(
        "Authorization code is required",
        "VALIDATION_ERROR",
        422,
      );
    }

    // Validates the redirect destination to prevent external redirects.
    if (next) {
      const nextUrl = new URL(next, siteUrl);
      const siteOrigin = new URL(siteUrl).origin;

      if (nextUrl.origin !== siteOrigin) {
        throw new AppError("Invalid redirect URL", "VALIDATION_ERROR", 422);
      }
    }

    // Exchanges the authorization code for an authenticated user session.
    // Supabase updates the session cookies through the configured cookie store.
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      throw error;
    }

    // Redirects the user to the requested destination or the application homepage.
    const redirectUrl = new URL(next ?? "/", siteUrl);

    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    // Converts application and unexpected errors into standardized API responses.
    return getError(error);
  }
}
