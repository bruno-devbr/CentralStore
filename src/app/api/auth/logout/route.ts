import { getError } from "@/lib/api/getError";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const supabase = await createClient(); // Creates the Supabase server client.

    // Signs out the user from the current session only.
    const { error } = await supabase.auth.signOut({
      scope: "local",
    });

    // Handles Supabase authentication errors.
    if (error) {
      throw error;
    }

    // Returns a success response.
    return NextResponse.json({
      message: "Successfully logged out.",
    });
  } catch (error) {
    // Returns a standardized error response.
    return getError(error);
  }
}
