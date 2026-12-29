import type { Quest } from "../types";
import { questPoints } from "./quest";

/** A quest counts once it is claimed and, for duos, confirmed. */
export const isCompleted = (q: Quest) =>
  Boolean(q.is_claimed && q.partner_confirmed);

export const isParticipant = (q: Quest, name: string) =>
  q.claimed_by === name || q.duo_partner === name;

export const getScores = (quests: Quest[]) =>
  quests.filter(isCompleted).reduce((acc: Record<string, number>, q) => {
    for (const name of new Set([q.claimed_by, q.duo_partner])) {
      if (name) acc[name] = (acc[name] ?? 0) + questPoints(q);
    }
    return acc;
  }, {});
