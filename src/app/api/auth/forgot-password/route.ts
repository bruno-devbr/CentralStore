import { getError } from "@/lib/api/getError";
import { EmailBodySchema } from "@/lib/schemas/emailSchema";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient(); // Creates the Supabase server client.

    // Extracts and validates the request body using the email schema.
    const body = await req.json();
    const schema = EmailBodySchema.safeParse(body);

    // Throws the Zod validation error if the request body is invalid.
    if (!schema.success) {
      throw schema.error;
    }

    // Retrieves the validated email address.
    const email = schema.data.email;

    // Requests a password recovery email from Supabase.
    // Redirects the user to the password reset page after clicking the recovery link.
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL!}/reset-password`,
    });

    // Throws the Supabase error if the recovery request fails.
    if (error) {
      throw error;
    }

    // Returns a generic success message to prevent email account enumeration.
    return NextResponse.json({
      message:
        "If the email is registered, you will receive a password recovery link.",
    });
  } catch (error) {
    // Handles and returns standardized API errors.
    return getError(error);
  }
}
