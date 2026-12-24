import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const OWNER_EMAIL = "hardikkush987@gmail.com";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const secretKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

if (!url.startsWith("https://")) {
  console.error("ERROR: NEXT_PUBLIC_SUPABASE_URL is missing in .env.local.");
  process.exit(1);
}

if (!secretKey) {
  console.error("ERROR: SUPABASE_SERVICE_ROLE_KEY is empty in .env.local.");
  process.exit(1);
}

if (secretKey.startsWith("sb_publishable_")) {
  console.error(
    "ERROR: SUPABASE_SERVICE_ROLE_KEY contains a publishable key (sb_publishable_...).\n" +
      "Replace it in .env.local with your Supabase Secret key (sb_secret_... or service_role JWT) from:\n" +
      "Supabase Dashboard -> Project Settings -> API Keys"
  );
  process.exit(1);
}

const admin = createClient(url, secretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data, error } = await admin.auth.admin.inviteUserByEmail(OWNER_EMAIL, {
  redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/auth/callback?next=/reset-password`,
});

if (error) {
  console.error("Failed to invite owner:", error.message);
  process.exit(1);
}

console.log(`Owner account invited: ${data.user.email} (id: ${data.user.id})`);
console.log("The auth.users trigger has automatically assigned Owner / Super Admin role in Ganachly OS.");
