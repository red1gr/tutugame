import type { Quest } from "../types";

export type NewQuest = Pick<
  Quest,
  "goal" | "penalty" | "room_code" | "difficulty" | "category" | "points"
> & { expires_at: string | null };

type Failure = { message: string } | null;

export interface QuestRepository {
  list(room: string): Promise<{ data: Quest[] | null; error: Failure }>;
  create(quest: NewQuest): PromiseLike<{ error: Failure }>;
  update(id: string, changes: Partial<Quest>): PromiseLike<{ error: Failure }>;
  /** Claims a quest only if nobody else has claimed it in the meantime. */
  claim(id: string, changes: Partial<Quest>): PromiseLike<{ error: Failure }>;
  remove(
    id: string
  ): PromiseLike<{ data: { id: string }[] | null; error: Failure }>;
  /** Calls `onChange` on every change in the room. Returns an unsubscribe. */
  subscribe(room: string, onChange: () => void): () => void;
}
