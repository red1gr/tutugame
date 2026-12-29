import { getSupabase, isDemo } from "./client";
import type { Theme } from "../types";

// The webhook URL stays on the server: see supabase/functions/discord-log.
export const logToDiscord = async (
  theme: Theme,
  action: string,
  details: string
) => {
  if (isDemo) return;
  await getSupabase()
    .functions.invoke("discord-log", {
      body: {
        action,
        details,
        color: parseInt(theme.hex.replace("#", ""), 16),
      },
    })
    .catch(() => undefined);
};
