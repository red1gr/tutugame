import { useState, type ComponentProps } from "react";
import { CATEGORY_CONFIG, DIFFICULTY_CONFIG } from "../constants";
import { isArchived } from "../domain/board";
import type { Category, Difficulty, Quest } from "../types";
import { ArchivedQuestCard } from "./ArchivedQuestCard";
import { QuestCard } from "./QuestCard";

type CardActions = Pick<
  ComponentProps<typeof QuestCard>,
  | "onSecure"
  | "onTerminate"
  | "onReact"
  | "onComment"
  | "onExpire"
  | "onConfirmDuo"
>;

interface Props extends CardActions {
  quests: Quest[];
  currentUserName: string;
}

export const MissionBoard = ({
  quests,
  currentUserName,
  onSecure,
  onTerminate,
  onReact,
  onComment,
  onExpire,
  onConfirmDuo,
}: Props) => {
  const [tab, setTab] = useState<"active" | "archive">("active");
  const [filterCat, setFilterCat] = useState<Category | "ALL">("ALL");
  const [filterDiff, setFilterDiff] = useState<Difficulty | "ALL">("ALL");

  const activeQuests = quests.filter(
    (q) =>
      !isArchived(q) &&
      (filterCat === "ALL" || q.category === filterCat) &&
      (filterDiff === "ALL" || q.difficulty === filterDiff)
  );
  const archivedQuests = quests.filter(isArchived);

  const openCount = activeQuests.filter((q) => !q.is_claimed).length;
  const visible = tab === "active" ? activeQuests : archivedQuests;

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-3">
        <div className="flex gap-6">
          {(["active", "archive"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              aria-pressed={tab === t}
              className="display text-4xl text-muted aria-pressed:text-ink"
            >
              {t === "active"
                ? `Open ${openCount}`
                : `Past ${archivedQuests.length}`}
            </button>
          ))}
        </div>
        {tab === "active" && (
          <div className="flex gap-2">
            <select
              aria-label="Filter by category"
              className="field w-auto text-sm"
              value={filterCat}
              onChange={(e) =>
                setFilterCat(e.target.value as Category | "ALL")
              }
            >
              <option value="ALL">All categories</option>
              {(Object.keys(CATEGORY_CONFIG) as Category[]).map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_CONFIG[c].label}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by difficulty"
              className="field w-auto text-sm"
              value={filterDiff}
              onChange={(e) =>
                setFilterDiff(e.target.value as Difficulty | "ALL")
              }
            >
              <option value="ALL">Any difficulty</option>
              {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((d) => (
                <option key={d} value={d}>
                  {DIFFICULTY_CONFIG[d].label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {visible.length === 0 && (
        <p className="py-10 text-muted">
          {tab === "active"
            ? "Nothing here yet. Add a mission to start."
            : "Expired missions will show up here."}
        </p>
      )}

      {tab === "active"
        ? activeQuests.map((q) => (
            <QuestCard
              key={q.id}
              q={q}
              currentUserName={currentUserName}
              onSecure={onSecure}
              onTerminate={onTerminate}
              onReact={onReact}
              onComment={onComment}
              onExpire={onExpire}
              onConfirmDuo={onConfirmDuo}
            />
          ))
        : archivedQuests.map((q) => <ArchivedQuestCard key={q.id} q={q} />)}
    </section>
  );
};
