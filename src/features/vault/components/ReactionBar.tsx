import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { REACTIONS } from "../constants";

interface Props {
  reactions: Record<string, string[]>;
  commentCount: number;
  onReact: (label: string) => void;
  onComment: () => void;
}

export const ReactionBar = ({
  reactions,
  commentCount,
  onReact,
  onComment,
}: Props) => {
  const [showReactions, setShowReactions] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 px-6 pb-3">
        {Object.entries(reactions).map(
          ([label, users]) =>
            users.length > 0 && (
              <button
                key={label}
                onClick={() => onReact(label)}
                className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-0.5 text-[10px] font-black uppercase transition-all hover:bg-white/10"
              >
                {label} <span className="ml-1 opacity-50">{users.length}</span>
              </button>
            )
        )}
        <button
          onClick={() => setShowReactions((v) => !v)}
          className="text-[10px] font-black uppercase opacity-30 transition-all hover:opacity-80"
        >
          + REACT
        </button>
        <button
          onClick={() => onComment()}
          className="ml-auto text-[10px] font-black uppercase opacity-30 transition-all hover:opacity-80"
        >
          INTEL ({commentCount})
        </button>
      </div>

      <AnimatePresence>
        {showReactions && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-2 px-6 pb-3"
          >
            {REACTIONS.map((r) => (
              <button
                key={r}
                onClick={() => {
                  onReact(r);
                  setShowReactions(false);
                }}
                className="rounded border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider transition-all hover:bg-white/15"
              >
                {r}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
