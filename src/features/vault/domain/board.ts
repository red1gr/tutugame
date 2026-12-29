import type { Quest } from "../types";
import { isPast } from "./quest";

const isAwaitingPartner = (q: Quest) =>
  Boolean(q.is_claimed && q.duo_partner && !q.partner_confirmed);

/**
 * Expired quests move to the archive, except duo claims still waiting for the
 * partner, who needs the card on the board to confirm.
 */
export const isArchived = (q: Quest) =>
  Boolean(q.is_archived) || (isPast(q.expires_at) && !isAwaitingPartner(q));
