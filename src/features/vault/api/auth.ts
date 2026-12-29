import { supabase } from "./client";

export const signInWithGoogle = () =>
  supabase.auth.signInWithOAuth({ provider: "google" });

export const signOut = () => supabase.auth.signOut();
