import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Creates a Supabase client configured for server-side operations.
export async function createClient() {
  // Retrieves the current request's cookie store.
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        // Retrieves all cookies associated with the current request.
        // Supabase uses these cookies to access the user's authentication session.
        getAll() {
          return cookieStore.getAll();
        },

        // Updates authentication cookies when Supabase refreshes or changes the session.
        // This allows authentication state to persist across requests.
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );
}
