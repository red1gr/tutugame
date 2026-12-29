import { motion } from "framer-motion";
import { getRank, questPoints } from "../domain/quest";
import { isCompleted, isParticipant } from "../domain/scores";
import type { Quest, Theme } from "../types";

export const PlayerProfileModal = ({
  name,
  quests,
  onClose,
  theme,
}: {
  name: string;
  quests: Quest[];
  onClose: () => void;
  theme: Theme;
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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 40 }}
        className="w-full max-w-md space-y-6 rounded-[12px] border border-white/10 bg-[#0a0a0a] p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] opacity-40">
            AGENT PROFILE
          </h2>
          <button
            onClick={onClose}
            aria-label="Close profile"
            className="text-lg font-black opacity-40 hover:opacity-100"
          >
            X
          </button>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-[8px] bg-white/10 text-2xl font-black">
            {name[0]}
          </div>
          <div>
            <p className="text-2xl font-black uppercase italic">{name}</p>
            <p className={`text-xs font-black ${rank.color}`}>{rank.rank}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "POINTS", value: totalPts, color: theme.text },
            { label: "MISSIONS", value: completed.length, color: "text-white" },
            { label: "DUO", value: duoMissions, color: "text-pink-400" },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-[8px] bg-white/5 p-3 text-center"
            >
              <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
              <p className="text-[9px] font-black uppercase opacity-40">
                {s.label}
              </p>
            </div>
          ))}
        </div>
        {Object.keys(catBreakdown).length > 0 && (
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase opacity-40">
              CATEGORY BREAKDOWN
            </p>
            {Object.entries(catBreakdown).map(([cat, count]) => (
              <div key={cat} className="flex items-center gap-2">
                <span className="flex-1 text-xs font-black uppercase">
                  {cat}
                </span>
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-white/40"
                    style={{ width: `${(count / completed.length) * 100}%` }}
                  />
                </div>
                <span className="w-4 text-right font-mono text-xs">
                  {count}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
