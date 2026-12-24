import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { logToDiscord } from "../lib/discord";
import { supabase } from "../lib/supabase";
import { displayName, userMeta } from "../lib/utils";
import type { Quest, Theme } from "../types";

interface Options {
  roomKey: string;
  active: boolean;
  user: User | null;
  theme: Theme;
  onNotify: (message: string) => void;
}

export const useQuests = ({
  roomKey,
  active,
  user,
  theme,
  onNotify,
}: Options) => {
  const [quests, setQuests] = useState<Quest[]>([]);
  const currentUserName = displayName(user);

  const fetchQuests = useCallback(async () => {
    if (!roomKey) return null;
    const { data } = await supabase
      .from("quests")
      .select("*")
      .eq("room_code", roomKey)
      .order("created_at", { ascending: false });
    return data as Quest[] | null;
  }, [roomKey]);

  const syncData = useCallback(async () => {
    const data = await fetchQuests();
    if (data) setQuests(data);
  }, [fetchQuests]);

  useEffect(() => {
    if (!active || !roomKey) return;
    void fetchQuests().then((data) => data && setQuests(data));
    const ch = supabase
      .channel(`room-${roomKey}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "quests",
          filter: `room_code=eq.${roomKey}`,
        },
        () => void syncData()
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(ch);
    };
  }, [active, roomKey, fetchQuests, syncData]);

  const secureBounty = async (id: string, isDuo: boolean, partner: string) => {
    const q = quests.find((q) => q.id === id);
    if (!q || q.is_claimed) return;
    const update: Partial<Quest> = {
      is_claimed: true,
      claimed_by: currentUserName,
      claimant_avatar: userMeta(user).avatar_url ?? "",
    };
    if (isDuo) {
      update.duo_partner = partner.toUpperCase();
      update.partner_confirmed = false;
    } else {
      update.partner_confirmed = true;
    }
    const { error } = await supabase
      .from("quests")
      .update(update)
      .eq("id", id)
      .eq("is_claimed", false);
    if (!error) {
      onNotify(isDuo ? `DUO REQUEST SENT TO ${partner}` : "MISSION SECURED");
      void logToDiscord(
        theme,
        "MISSION SECURED",
        isDuo
          ? `${currentUserName} + ${partner} (DUO PENDING)`
          : currentUserName
      );
      await syncData();
    }
  };

  const confirmDuo = async (id: string) => {
    await supabase
      .from("quests")
      .update({ partner_confirmed: true })
      .eq("id", id);
    onNotify("DUO CONFIRMED");
    await syncData();
  };

  const terminateBounty = async (id: string) => {
    await supabase.from("quests").delete().eq("id", id);
    onNotify("MISSION TERMINATED");
    await syncData();
  };

  const reactToQuest = async (id: string, label: string) => {
    const q = quests.find((q) => q.id === id);
    if (!q) return;
    const reactions = { ...(q.reactions ?? {}) };
    const users = reactions[label] ?? [];
    reactions[label] = users.includes(currentUserName)
      ? users.filter((name) => name !== currentUserName)
      : [...users, currentUserName];
    await supabase.from("quests").update({ reactions }).eq("id", id);
    await syncData();
  };

  const expireQuest = async (id: string) => {
    await supabase.from("quests").update({ is_archived: true }).eq("id", id);
    await syncData();
  };

  return {
    quests,
    currentUserName,
    syncData,
    secureBounty,
    confirmDuo,
    terminateBounty,
    reactToQuest,
    expireQuest,
  };
};
