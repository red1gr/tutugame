import type { User } from "@supabase/supabase-js";
import { DIFFICULTY_CONFIG, RANK_THRESHOLDS } from "../constants";
import type { Quest } from "../types";

export const getRank = (points: number) =>
  [...RANK_THRESHOLDS].reverse().find((r) => points >= r.min) ??
  RANK_THRESHOLDS[0];

export const questPoints = (q: Quest) =>
  q.points ?? DIFFICULTY_CONFIG[q.difficulty ?? "EASY"].points;

export const isPast = (date?: string | null) =>
  Boolean(date) && new Date(date!) < new Date();

export const userMeta = (user: User | null) =>
  (user?.user_metadata ?? {}) as { full_name?: string; avatar_url?: string };

// find(Boolean) also skips an empty name, not only a missing one.
export const displayName = (user: User | null) =>
  (
    [userMeta(user).full_name, user?.email].find(Boolean) ?? "AGENT"
  ).toUpperCase();

/** Names and ranks are stored in capitals; show them in title case. */
export const titleCase = (value: string) =>
  value.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
