import { createBrowserClient } from "@supabase/ssr";

// Creates a Supabase client configured for browser-side operations.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!, // Supabase project URL.
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, // Public publishable key used to identify the Supabase project.
  );
}
