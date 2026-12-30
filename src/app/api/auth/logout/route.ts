import { getError } from "@/lib/errors/get-error";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const supabase = await createClient();

    // Sign out the user from the current session.
    const { error } = await supabase.auth.signOut({
      scope: "local",
    });

    if (error) {
      throw error;
    }

    // Return a success response after ending the session.
    return NextResponse.json({
      data: {
        message: "User logged out successfully.",
      },
    });
  } catch (error) {
    // Handle and format authentication errors.
    return getError(error);
  }
}
