import { useState, type ComponentProps } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CATEGORY_CONFIG, DIFFICULTY_CONFIG } from "../constants";
import { isPast, questPoints } from "../domain/quest";
import type { Category, Difficulty, Quest, Theme } from "../types";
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
  theme: Theme;
  quests: Quest[];
  currentUserName: string;
}

export const MissionBoard = ({
  theme,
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
      !q.is_archived &&
      (filterCat === "ALL" || q.category === filterCat) &&
      (filterDiff === "ALL" || q.difficulty === filterDiff)
  );
  const archivedQuests = quests.filter((q) =>
    [q.is_archived, isPast(q.expires_at)].some(Boolean)
  );

  return (
    <div className="space-y-4 lg:col-span-8">
      <div className="flex gap-2">
        {(["active", "archive"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-[6px] px-5 py-2 text-[10px] font-black uppercase transition-all ${tab === t ? "bg-white text-black" : "opacity-30 hover:opacity-60"}`}
          >
            {t === "active"
              ? `ACTIVE (${activeQuests.filter((q) => !q.is_claimed).length})`
              : `ARCHIVE (${archivedQuests.length})`}
          </button>
        ))}
      </div>

      {/* Filters */}
      {tab === "active" && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterCat("ALL")}
            className={`rounded border px-3 py-1.5 text-[10px] font-black uppercase transition-all ${filterCat === "ALL" ? "border-white bg-white text-black" : "border-white/10 opacity-40 hover:opacity-70"}`}
          >
            ALL
          </button>
          {(Object.keys(CATEGORY_CONFIG) as Category[]).map((c) => (
            <button
              key={c}
              onClick={() => setFilterCat(c)}
              className={`rounded border px-3 py-1.5 text-[10px] font-black uppercase transition-all ${filterCat === c ? `${CATEGORY_CONFIG[c].color} border-current` : "border-white/10 opacity-40 hover:opacity-70"}`}
            >
              {c}
            </button>
          ))}
          <div className="mx-1 w-px bg-white/10" />
          <button
            onClick={() => setFilterDiff("ALL")}
            className={`rounded border px-3 py-1.5 text-[10px] font-black uppercase transition-all ${filterDiff === "ALL" ? "border-white bg-white text-black" : "border-white/10 opacity-40 hover:opacity-70"}`}
          >
            ALL DIFF
          </button>
          {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => setFilterDiff(d)}
              className={`rounded border px-3 py-1.5 text-[10px] font-black uppercase transition-all ${filterDiff === d ? DIFFICULTY_CONFIG[d].color + " border-current" : "border-white/10 opacity-40 hover:opacity-70"}`}
            >
              {d}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="popLayout">
        {tab === "active" &&
          activeQuests.map((q) => (
            <QuestCard
              key={q.id}
              q={q}
              theme={theme}
              currentUserName={currentUserName}
              onSecure={onSecure}
              onTerminate={onTerminate}
              onReact={onReact}
              onComment={onComment}
              onExpire={onExpire}
              onConfirmDuo={onConfirmDuo}
            />
          ))}

        {tab === "active" && activeQuests.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-24 text-center opacity-20"
          >
            <p className="text-6xl font-black uppercase italic">NO MISSIONS</p>
            <p className="mt-2 text-xs font-black uppercase tracking-widest">
              DEPLOY YOUR FIRST GOAL
            </p>
          </motion.div>
        )}

        {tab === "archive" &&
          archivedQuests.map((q) => (
            <motion.div
              key={q.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-between gap-4 rounded-[8px] border border-white/5 bg-black/20 p-6"
            >
              <div>
                <p className="text-[10px] font-black uppercase opacity-40">
                  {q.category} — {q.difficulty}
                </p>
                <h4 className="text-2xl font-black uppercase italic line-through opacity-60">
                  {q.goal}
                </h4>
                {q.is_claimed ? (
                  <p className="mt-1 text-[10px] font-black uppercase opacity-40">
                    DONE — {q.claimed_by}
                  </p>
                ) : (
                  <p className="mt-1 text-[10px] font-black uppercase text-red-400/60">
                    EXPIRED UNCLAIMED
                  </p>
                )}
              </div>
              <div className="shrink-0 text-right">
                <p className={`text-2xl font-black ${theme.text}`}>
                  +{questPoints(q)}
                </p>
                <p className="text-[10px] font-black uppercase opacity-30">
                  PTS
                </p>
              </div>
            </motion.div>
          ))}

        {tab === "archive" && archivedQuests.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-24 text-center opacity-20"
          >
            <p className="text-4xl font-black uppercase italic">
              ARCHIVE EMPTY
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
