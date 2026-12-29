import { getSupabase, isDemo } from "./client";

export const signInWithGoogle = () =>
  getSupabase().auth.signInWithOAuth({ provider: "google" });

export const signOut = async () => {
  // Leaving the demo reloads the app without the ?demo flag.
  if (isDemo) window.location.assign(window.location.pathname);
  else await getSupabase().auth.signOut();
};
