import type { Quest } from "../types";
import { getSupabase } from "./client";
import type { QuestRepository } from "./repository";

const table = () => getSupabase().from("quests");

export const supabaseRepository: QuestRepository = {
  async list(room) {
    const { data, error } = await table()
      .select("*")
      .eq("room_code", room)
      .order("created_at", { ascending: false });
    return { data: data as Quest[] | null, error };
  },
  create: (quest) =>
    table().insert([
      {
        ...quest,
        is_claimed: false,
        is_archived: false,
        reactions: {},
        comments: [],
      },
    ]),
  update: (id, changes) => table().update(changes).eq("id", id),
  claim: (id, changes) =>
    table().update(changes).eq("id", id).eq("is_claimed", false),
  remove: (id) => table().delete().eq("id", id).select("id"),
  subscribe(room, onChange) {
    const channel = getSupabase()
      .channel(`room-${room}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "quests",
          filter: `room_code=eq.${room}`,
        },
        onChange
      )
      .subscribe();
    return () => {
      void getSupabase().removeChannel(channel);
    };
  },
};
