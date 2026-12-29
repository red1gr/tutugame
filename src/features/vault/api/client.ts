import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isConfigured = Boolean(url && anonKey);

/** Demo mode keeps everything in this browser and needs no backend. */
export const isDemo = new URLSearchParams(window.location.search).has("demo");

let client: SupabaseClient | undefined;

export const getSupabase = () => {
  if (!url || !anonKey) {
    throw new Error("Missing Supabase variables. See .env.example.");
  }
  client ??= createClient(url, anonKey);
  return client;
};
