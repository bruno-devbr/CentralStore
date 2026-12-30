import { getError } from "@/lib/api/getError";
import { UpdatePasswordSchema } from "@/lib/schemas/user";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest) {
  try {
    const supabase = await createClient();
    const body = await req.json();

    const { data: schema, error: schemaError } =
      UpdatePasswordSchema.safeParse(body);

    if (schemaError) {
      throw schemaError;
    }

    const password = schema.password;
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      message: "User password updated successfully",
    });
  } catch (error) {
    return getError(error);
  }
}
