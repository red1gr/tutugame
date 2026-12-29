import { getRank } from "../domain/quest";
import type { Theme } from "../types";

interface Props {
  theme: Theme;
  scores: Record<string, number>;
  onSelect: (name: string) => void;
}

export const Leaderboard = ({ theme, scores, onSelect }: Props) => {
  return (
    <div className="space-y-4 rounded-[8px] border border-white/5 bg-black/20 p-6">
      <h3 className="border-b border-white/10 pb-3 text-xs font-black uppercase tracking-[0.1em] opacity-40">
        LEADERBOARD
      </h3>
      <div className="space-y-3">
        {Object.entries(scores)
          .sort(([, a], [, b]) => b - a)
          .map(([name, val], i) => {
            const rank = getRank(val);
            return (
              <button
                key={name}
                onClick={() => onSelect(name)}
                className="group flex w-full items-center justify-between transition-all hover:opacity-80"
              >
                <div className="flex items-center gap-2">
                  <span className="w-4 font-mono text-[10px] opacity-30">
                    #{i + 1}
                  </span>
                  <span className="text-sm font-black uppercase group-hover:underline">
                    {name}
                  </span>
                  <span className={`text-[9px] font-black ${rank.color}`}>
                    {rank.rank}
                  </span>
                </div>
                <span className={`font-mono ${theme.text} text-lg font-black`}>
                  {val}
                </span>
              </button>
            );
          })}
        {Object.keys(scores).length === 0 && (
          <p className="text-[10px] uppercase opacity-30">NO SCORES YET</p>
        )}
      </div>
    </div>
  );
};
