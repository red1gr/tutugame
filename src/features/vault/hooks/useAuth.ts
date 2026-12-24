import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

export type Step = "auth" | "room" | "game";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [step, setStep] = useState<Step>("auth");

  useEffect(() => {
    void supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user);
        setStep("room");
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === "SIGNED_IN" && session) {
        setStep("room");
      }
      if (event === "SIGNED_OUT") {
        setStep("auth");
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  return { user, step, setStep };
};
