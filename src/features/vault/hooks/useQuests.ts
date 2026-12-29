import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { logToDiscord } from "../api/discord";
import * as api from "../api/quests";
import { displayName, titleCase, userMeta } from "../domain/quest";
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
  const [loaded, setLoaded] = useState<{ room: string; quests: Quest[] }>({
    room: "",
    quests: [],
  });
  // Never show the previous room's quests while the next room is loading.
  const quests = loaded.room === roomKey ? loaded.quests : [];
  const currentUserName = displayName(user);

  const fetchQuests = useCallback(async () => {
    if (!roomKey) return null;
    const { data, error } = await api.listQuests(roomKey);
    if (error) onNotify("Could not load missions. Check your connection.");
    return data;
  }, [roomKey, onNotify]);

  const syncData = useCallback(async () => {
    const data = await fetchQuests();
    if (data) setLoaded({ room: roomKey, quests: data });
  }, [fetchQuests, roomKey]);

  useEffect(() => {
    if (!active || !roomKey) return;
    void fetchQuests().then(
      (data) => data && setLoaded({ room: roomKey, quests: data })
    );
    return api.subscribeToRoom(roomKey, () => void syncData());
  }, [active, roomKey, fetchQuests, syncData]);

  const secureBounty = async (id: string, isDuo: boolean, partner: string) => {
    const q = quests.find((q) => q.id === id);
    if (!q || q.is_claimed) return;
    const partnerName = partner.trim().toUpperCase();
    if (isDuo && partnerName === currentUserName) {
      onNotify("Pick someone else as your partner.");
      return;
    }
    const update: Partial<Quest> = {
      is_claimed: true,
      claimed_by: currentUserName,
      claimant_avatar: userMeta(user).avatar_url ?? "",
    };
    if (isDuo) {
      update.duo_partner = partnerName;
      update.partner_confirmed = false;
    } else {
      update.partner_confirmed = true;
    }
    const { error } = await api.claimQuest(id, update);
    if (error) {
      onNotify("Could not mark it done. Try again.");
    } else {
      onNotify(
        isDuo
          ? `Duo request sent to ${titleCase(partnerName)}`
          : "Marked as done"
      );
      void logToDiscord(
        theme,
        "MISSION SECURED",
        isDuo
          ? `${currentUserName} + ${partnerName} (DUO PENDING)`
          : currentUserName
      );
      await syncData();
    }
  };

  const confirmDuo = async (id: string) => {
    const { error } = await api.updateQuest(id, { partner_confirmed: true });
    onNotify(error ? "Could not confirm. Try again." : "Duo confirmed");
    await syncData();
  };

  const terminateBounty = async (id: string) => {
    const { data, error } = await api.deleteQuest(id);
    // Row Level Security blocks a delete by matching no rows, without an error.
    if (error) onNotify("Could not delete the mission. Try again.");
    else if (!data.length)
      onNotify("Only the creator can delete this mission.");
    else onNotify("Mission deleted");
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
    const { error } = await api.updateQuest(id, { reactions });
    if (error) onNotify("Could not save your reaction.");
    await syncData();
  };

  const expireQuest = async (id: string) => {
    await api.updateQuest(id, { is_archived: true });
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
