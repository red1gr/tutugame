import { describe, expect, it } from "vitest";
import type { Quest } from "../types";
import { isArchived } from "./board";

const PAST = "2000-01-01T00:00:00Z";

const quest = (overrides: Partial<Quest> = {}): Quest => ({
  id: "1",
  goal: "RUN",
  penalty: "PUSH UPS",
  room_code: "0000",
  created_at: PAST,
  is_claimed: false,
  ...overrides,
});

describe("isArchived", () => {
  it("keeps open quests on the board", () => {
    expect(isArchived(quest())).toBe(false);
  });

  it("archives expired and explicitly archived quests", () => {
    expect(isArchived(quest({ expires_at: PAST }))).toBe(true);
    expect(isArchived(quest({ is_archived: true }))).toBe(true);
  });

  it("keeps an expired duo claim until the partner confirms", () => {
    const pending = quest({
      expires_at: PAST,
      is_claimed: true,
      duo_partner: "BOB",
      partner_confirmed: false,
    });
    expect(isArchived(pending)).toBe(false);
    expect(isArchived({ ...pending, partner_confirmed: true })).toBe(true);
  });
});
