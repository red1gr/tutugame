import type { Quest } from "../types";
import { questPoints } from "./utils";

export const getScores = (quests: Quest[]) =>
  quests
    .filter((q) => q.is_claimed && q.partner_confirmed)
    .reduce((acc: Record<string, number>, q) => {
      const add = (name: string) => {
        acc[name] = (acc[name] ?? 0) + questPoints(q);
      };
      if (q.claimed_by) add(q.claimed_by);
      if (q.duo_partner) add(q.duo_partner);
      return acc;
    }, {});
