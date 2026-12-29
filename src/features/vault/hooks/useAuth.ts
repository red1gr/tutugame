import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase, isConfigured, isDemo } from "../api/client";

export type Step = "auth" | "room" | "game";

const demoUser = {
  id: "demo",
  user_metadata: { full_name: "Demo Player" },
} as unknown as User;

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(isDemo ? demoUser : null);
  const [step, setStep] = useState<Step>(isDemo ? "room" : "auth");

  useEffect(() => {
    if (isDemo || !isConfigured) return;
    const { auth } = getSupabase();
    void auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user);
        setStep("room");
      }
    });
    const {
      data: { subscription },
    } = auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === "SIGNED_IN" && session) setStep("room");
      if (event === "SIGNED_OUT") setStep("auth");
    });
    return () => subscription.unsubscribe();
  }, []);

  return { user, step, setStep };
};
