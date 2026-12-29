import { describe, expect, it } from "vitest";
import type { Quest } from "../types";
import { getRank, questPoints } from "./quest";
import { getScores } from "./scores";

const quest = (overrides: Partial<Quest> = {}): Quest => ({
  id: "1",
  goal: "RUN",
  penalty: "PUSH UPS",
  room_code: "0000",
  created_at: "2026-01-01T00:00:00Z",
  is_claimed: true,
  partner_confirmed: true,
  claimed_by: "ALICE",
  difficulty: "MEDIUM",
  ...overrides,
});

describe("getScores", () => {
  it("awards full points to both confirmed duo partners", () => {
    expect(getScores([quest({ duo_partner: "BOB" })])).toEqual({
      ALICE: 25,
      BOB: 25,
    });
  });

  it("ignores open and unconfirmed quests", () => {
    const quests = [
      quest({ is_claimed: false }),
      quest({ partner_confirmed: false, duo_partner: "BOB" }),
    ];
    expect(getScores(quests)).toEqual({});
  });

  it("counts a name once per quest", () => {
    expect(getScores([quest({ duo_partner: "ALICE" })])).toEqual({ ALICE: 25 });
  });
});

describe("questPoints", () => {
  it("prefers stored points over the difficulty default", () => {
    expect(questPoints(quest({ points: 99 }))).toBe(99);
    expect(questPoints(quest({ difficulty: undefined }))).toBe(10);
  });
});

describe("getRank", () => {
  it("picks the highest threshold reached", () => {
    expect(getRank(0).rank).toBe("RECRUIT");
    expect(getRank(50).rank).toBe("AGENT");
    expect(getRank(5000).rank).toBe("LEGEND");
  });
});
