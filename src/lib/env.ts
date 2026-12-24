import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("Ganachly OS"),
  NEXT_PUBLIC_DEFAULT_TIMEZONE: z.string().min(1).default("Asia/Kolkata"),
  NEXT_PUBLIC_DEFAULT_CURRENCY: z.string().min(3).max(3).default("INR"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().optional().default(""),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().optional().default(""),
});

const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(""),
  GEMINI_API_KEY: z.string().optional().default(""),
  GEMINI_MODEL: z.string().min(1).default("gemini-2.5-flash"),
  LOG_LEVEL: z
    .enum(["debug", "info", "warn", "error"])
    .optional()
    .default("info"),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type AdminKeyStatus = "valid" | "missing" | "invalid_publishable_key";

function cleanEnvValue(value: string | undefined): string {
  return (value ?? "").trim();
}

export function getPublicEnv(): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_APP_URL:
      cleanEnvValue(process.env.NEXT_PUBLIC_APP_URL) || "http://localhost:3000",
    NEXT_PUBLIC_APP_NAME:
      cleanEnvValue(process.env.NEXT_PUBLIC_APP_NAME) || "Ganachly OS",
    NEXT_PUBLIC_DEFAULT_TIMEZONE:
      cleanEnvValue(process.env.NEXT_PUBLIC_DEFAULT_TIMEZONE) || "Asia/Kolkata",
    NEXT_PUBLIC_DEFAULT_CURRENCY:
      cleanEnvValue(process.env.NEXT_PUBLIC_DEFAULT_CURRENCY) || "INR",
    NEXT_PUBLIC_SUPABASE_URL: cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: cleanEnvValue(
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    ),
  });
}

export function getServerEnv(): ServerEnv {
  const pub = getPublicEnv();
  return serverEnvSchema.parse({
    ...pub,
    SUPABASE_SERVICE_ROLE_KEY: cleanEnvValue(
      process.env.SUPABASE_SERVICE_ROLE_KEY
    ),
    GEMINI_API_KEY: cleanEnvValue(process.env.GEMINI_API_KEY),
    GEMINI_MODEL: cleanEnvValue(process.env.GEMINI_MODEL) || "gemini-2.5-flash",
    LOG_LEVEL: cleanEnvValue(process.env.LOG_LEVEL) || "info",
  });
}

export function isSupabaseConfigured(): boolean {
  const url = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  return url.startsWith("https://") && key.length > 0;
}

export function getAdminKeyStatus(): AdminKeyStatus {
  const key = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!key) {
    return "missing";
  }
  if (key.startsWith("sb_publishable_")) {
    return "invalid_publishable_key";
  }
  return "valid";
}

export function isAdminKeyConfigured(): boolean {
  return getAdminKeyStatus() === "valid";
}

export function isGeminiConfigured(): boolean {
  return cleanEnvValue(process.env.GEMINI_API_KEY).length > 0;
}
