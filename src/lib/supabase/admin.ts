import { Database } from "@/types/database.types";
import { createClient } from "@supabase/supabase-js";

// Creates a Supabase client with administrative privileges.
// This client uses the secret key, which bypasses Row Level Security (RLS).
// It must only be used in trusted server-side environments.
export const supabaseAdmin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!, // Secret key must never be exposed to the browser or included in client-side bundles.
);
