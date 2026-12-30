import { getError } from "@/lib/api/getError";
import { RequestPasswordResetSchema } from "@/lib/schemas/auth";
import { createAuthCallbackUrl } from "@/lib/supabase/redirect";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient(); // Initialize the Supabase server client.
    const body = await req.json(); // Parse the request body.

    // Validate the request data.
    const { data: schema, error: schemaError } =
      RequestPasswordResetSchema.safeParse(body);

    // Throw validation errors.
    if (schemaError) {
      throw schemaError;
    }

    const email = schema.email; // Extract the validated email.
    const redirectTo = createAuthCallbackUrl("/user/password"); // Create the password recovery callback URL.

    // Request a password recovery email.
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectTo.toString(), // Set the callback destination.
    });

    // Throw Supabase errors.
    if (error) {
      throw error;
    }

    // Return a successful response.
    return NextResponse.json({
      message: "Password reset email sent successfully.",
    });
  } catch (error) {
    // Handle and format errors.
    return getError(error);
  }
}
