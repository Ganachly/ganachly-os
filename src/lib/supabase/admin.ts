import "server-only";
import { createClient } from "@supabase/supabase-js";
import {
  getServerEnv,
  isAdminKeyConfigured,
  isSupabaseConfigured,
} from "@/lib/env";
import { IntegrationUnavailableError } from "@/lib/errors";

/**
 * Server-only privileged Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * NEVER import this module into Client Components.
 */
export function createAdminSupabaseClient() {
  if (!isSupabaseConfigured() || !isAdminKeyConfigured()) {
    throw new IntegrationUnavailableError(
      "Admin database credentials are not configured on the server.",
      "supabase-admin"
    );
  }

  const env = getServerEnv();
  return createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
