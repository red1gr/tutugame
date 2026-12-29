import { questPoints, titleCase } from "../domain/quest";
import type { Quest } from "../types";

export const ArchivedQuestCard = ({ q }: { q: Quest }) => (
  <article className="flex items-start justify-between gap-4 border-b border-rule py-5">
    <div className="min-w-0">
      <h3 className="display break-words text-2xl">{q.goal}</h3>
      <p className="mt-1 text-sm text-muted">
        {q.is_claimed
          ? `Done by ${titleCase(q.claimed_by ?? "")}`
          : `Nobody did it. Penalty: ${q.penalty}`}
      </p>
    </div>
    <p className="display text-2xl tabular-nums text-muted">
      {q.is_claimed ? `+${questPoints(q)}` : "0"}
    </p>
  </article>
);
