import { getError } from "@/lib/api/getError";
import { getSearchParams } from "@/lib/api/getSearchParams";
import { AppError } from "@/lib/errors/app-error";
import { getSafeNextPath } from "@/lib/supabase/redirect";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { code, next } = getSearchParams(req);

    // Validate the requested destination to prevent external redirects.
    const safeNext = getSafeNextPath(next, req.nextUrl.origin);

    // Ensure an authentication code was provided.
    if (!code) {
      throw new AppError(
        "MISSING_AUTH_CODE",
        400,
        "Authentication code is required.",
      );
    }

    // Exchange the authentication code for a user session.
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      throw error;
    }

    // Redirect the user to the validated destination.
    const redirectUrl = new URL(safeNext, req.nextUrl.origin);

    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    // Handle and format authentication errors.
    return getError(error);
  }
}
