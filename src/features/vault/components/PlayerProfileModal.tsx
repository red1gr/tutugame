import { getRank, questPoints, titleCase } from "../domain/quest";
import { isCompleted, isParticipant } from "../domain/scores";
import { CATEGORY_CONFIG } from "../constants";
import { Modal } from "./Modal";
import type { Category, Quest } from "../types";

export const PlayerProfileModal = ({
  name,
  quests,
  onClose,
}: {
  name: string;
  quests: Quest[];
  onClose: () => void;
}) => {
  const completed = quests.filter(
    (q) => isCompleted(q) && isParticipant(q, name)
  );
  const totalPts = completed.reduce((s, q) => s + questPoints(q), 0);
  const rank = getRank(totalPts);
  const duoMissions = completed.filter((q) => q.duo_partner).length;
  const catBreakdown = completed.reduce(
    (acc, q) => {
      const c = q.category ?? "FITNESS";
      acc[c] = (acc[c] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <Modal title={titleCase(name)} onClose={onClose}>
      <p className="text-muted">{titleCase(rank.rank)}</p>
      <dl className="grid grid-cols-3 border-y-2 border-ink py-3">
        {[
          { label: "Points", value: totalPts },
          { label: "Missions", value: completed.length },
          { label: "As a duo", value: duoMissions },
        ].map((s) => (
          <div key={s.label}>
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="display text-4xl tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
      {Object.entries(catBreakdown).map(([cat, count]) => (
        <p key={cat} className="flex justify-between text-sm">
          <span>{CATEGORY_CONFIG[cat as Category].label}</span>
          <span className="tabular-nums">{count}</span>
        </p>
      ))}
    </Modal>
  );
};
