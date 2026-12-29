import type { Quest } from "../types";
import { supabase } from "./client";

const TABLE = "quests";

export type NewQuest = Pick<
  Quest,
  "goal" | "penalty" | "room_code" | "difficulty" | "category" | "points"
> & { expires_at: string | null };

export const listQuests = async (roomKey: string) => {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .eq("room_code", roomKey)
    .order("created_at", { ascending: false });
  return { data: data as Quest[] | null, error };
};

export const createQuest = (quest: NewQuest) =>
  supabase.from(TABLE).insert([
    {
      ...quest,
      is_claimed: false,
      is_archived: false,
      reactions: {},
      comments: [],
    },
  ]);

export const updateQuest = (id: string, changes: Partial<Quest>) =>
  supabase.from(TABLE).update(changes).eq("id", id);

/** Claims a quest only if nobody else has claimed it in the meantime. */
export const claimQuest = (id: string, changes: Partial<Quest>) =>
  updateQuest(id, changes).eq("is_claimed", false);

export const deleteQuest = (id: string) =>
  supabase.from(TABLE).delete().eq("id", id).select("id");

/** Calls `onChange` on every change in the room. Returns an unsubscribe. */
export const subscribeToRoom = (roomKey: string, onChange: () => void) => {
  const channel = supabase
    .channel(`room-${roomKey}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: TABLE,
        filter: `room_code=eq.${roomKey}`,
      },
      onChange
    )
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
};
