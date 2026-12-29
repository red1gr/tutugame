import { createClient } from "@supabase/supabase-js";

const requireEnv = (name: string, value: unknown): string => {
  if (typeof value !== "string" || !value) {
    throw new Error(`Missing environment variable ${name}. See .env.example.`);
  }
  return value;
};

export const supabase = createClient(
  requireEnv("VITE_SUPABASE_URL", import.meta.env.VITE_SUPABASE_URL),
  requireEnv("VITE_SUPABASE_ANON_KEY", import.meta.env.VITE_SUPABASE_ANON_KEY)
);
