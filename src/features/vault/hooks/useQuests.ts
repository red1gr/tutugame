import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { logToDiscord } from "../api/discord";
import * as api from "../api/quests";
import { displayName, userMeta } from "../domain/quest";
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
    const { data } = await api.listQuests(roomKey);
    return data;
  }, [roomKey]);

  const syncData = useCallback(async () => {
    const data = await fetchQuests();
    if (data) setQuests(data);
  }, [fetchQuests]);

  useEffect(() => {
    if (!active || !roomKey) return;
    void fetchQuests().then((data) => data && setQuests(data));
    return api.subscribeToRoom(roomKey, () => void syncData());
  }, [active, roomKey, fetchQuests, syncData]);

  const secureBounty = async (id: string, isDuo: boolean, partner: string) => {
    const q = quests.find((q) => q.id === id);
    if (!q || q.is_claimed) return;
    const partnerName = partner.trim().toUpperCase();
    if (isDuo && partnerName === currentUserName) {
      onNotify("PICK ANOTHER PARTNER");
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
      onNotify("COULD NOT SECURE MISSION");
    } else {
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
    const { error } = await api.updateQuest(id, { partner_confirmed: true });
    onNotify(error ? "COULD NOT CONFIRM DUO" : "DUO CONFIRMED");
    await syncData();
  };

  const terminateBounty = async (id: string) => {
    const { error } = await api.deleteQuest(id);
    onNotify(error ? "COULD NOT TERMINATE MISSION" : "MISSION TERMINATED");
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
    if (error) onNotify("COULD NOT SAVE REACTION");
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
