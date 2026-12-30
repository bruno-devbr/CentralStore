import { getError } from "@/lib/api/getError";
import { UpdateUserSchema } from "@/lib/schemas/user";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient(); // Initialize the Supabase server client.
    const { data, error } = await supabase.auth.getUser(); // Get authenticated user

    // Throw Supabase errors.
    if (error) {
      throw error;
    }

    const userId = data.user.id;

    // Fetch user profile from database
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("id, email, first_name, last_name, created_at, updated_at")
      .eq("id", userId)
      .single();

    // Throw Supabase errors.
    if (userError) {
      throw userError;
    }

    // Return user profile
    return NextResponse.json({
      user: userData,
    });
  } catch (error) {
    // Handle request errors
    return getError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const supabase = await createClient(); // Initialize the Supabase server client.
    const body = await req.json(); // Get request body

    // Validate request body
    const { data: schema, error: schemaError } =
      UpdateUserSchema.safeParse(body);

    // Throw validation errors.
    if (schemaError) {
      throw schemaError;
    }

    const firstName = schema.first_name;
    const lastName = schema.last_name;

    // Update user metadata
    const { error } = await supabase.auth.updateUser({
      data: {
        first_name: firstName,
        last_name: lastName,
      },
    });

    // Throw Supabase errors.
    if (error) {
      throw error;
    }

    // Return update confirmation
    return NextResponse.json({
      message: "User informations is updated",
    });
  } catch (error) {
    // Handle request errors
    return getError(error);
  }
}
