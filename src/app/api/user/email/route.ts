import { getError } from "@/lib/api/getError";
import { UpdateEmailSchema } from "@/lib/schemas/user";
import {
  createAuthCallbackUrl,
  getSafeNextPath,
} from "@/lib/supabase/redirect";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest) {
  try {
    const supabase = await createClient(); // Initialize the Supabase server client.
    const body = await req.json(); // Parse the request body.

    // Validate request body
    const { data: schema, error: schemaError } =
      UpdateEmailSchema.safeParse(body);

    // Throw validation errors.
    if (schemaError) {
      throw schemaError;
    }

    // Validate the requested destination and build the authentication callback URL.
    const safeNext = getSafeNextPath(
      req.nextUrl.searchParams.get("next"),
      req.nextUrl.origin,
    );

    const redirectTo = createAuthCallbackUrl(safeNext);

    // Update authenticated user email
    const { error } = await supabase.auth.updateUser(
      {
        email: schema.email,
      },
      {
        emailRedirectTo: redirectTo.toString(),
      },
    );

    // Throw Supabase errors.
    if (error) {
      throw error;
    }

    // Return update confirmation
    return NextResponse.json({
      message:
        "Email update requested successfully. Check your inbox for confirmation.",
    });
  } catch (error) {
    // Handle request errors
    return getError(error);
  }
}
