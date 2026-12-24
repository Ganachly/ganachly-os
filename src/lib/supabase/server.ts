import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";
import { IntegrationUnavailableError } from "@/lib/errors";
import type { Database } from "@/types/database";

export async function createServerSupabaseClient(): Promise<
  SupabaseClient<Database>
> {
  if (!isSupabaseConfigured()) {
    throw new IntegrationUnavailableError(
      "Database connection is not configured yet.",
      "supabase"
    );
  }

  const env = getPublicEnv();
  const cookieStore = await cookies();

  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(
          cookiesToSet: { name: string; value: string; options: CookieOptions }[]
        ) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Invoked from a Server Component where cookies cannot be mutated.
            // Session refresh is handled in Next.js middleware.
          }
        },
      },
    }
  ) as unknown as SupabaseClient<Database>;
}
