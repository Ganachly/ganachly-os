import "server-only";
import { createClient } from "@supabase/supabase-js";
import {
  getAdminKeyStatus,
  getServerEnv,
  isSupabaseConfigured,
} from "@/lib/env";
import { IntegrationUnavailableError } from "@/lib/errors";
import type { Database } from "@/types/database";

/**
 * Server-only privileged Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Requires a Supabase Secret key (sb_secret_...) or legacy service_role JWT.
 * NEVER import this module into Client Components.
 */
export function createAdminSupabaseClient() {
  if (!isSupabaseConfigured()) {
    throw new IntegrationUnavailableError(
      "Supabase URL and publishable key are not configured.",
      "supabase-admin"
    );
  }

  const keyStatus = getAdminKeyStatus();
  if (keyStatus === "invalid_publishable_key") {
    throw new IntegrationUnavailableError(
      "SUPABASE_SERVICE_ROLE_KEY currently holds a publishable key (sb_publishable_...). Replace it in .env.local with your Supabase Secret key (sb_secret_... or service_role JWT).",
      "supabase-admin"
    );
  }
  if (keyStatus === "missing") {
    throw new IntegrationUnavailableError(
      "SUPABASE_SERVICE_ROLE_KEY is missing. Add your Supabase Secret key (sb_secret_...) to .env.local.",
      "supabase-admin"
    );
  }

  const env = getServerEnv();
  return createClient<Database>(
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
