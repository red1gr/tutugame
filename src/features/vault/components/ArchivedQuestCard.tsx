import { forwardRef } from "react";
import { motion } from "framer-motion";
import { questPoints } from "../domain/quest";
import type { Quest, Theme } from "../types";

// AnimatePresence "popLayout" needs a ref to the DOM node.
export const ArchivedQuestCard = forwardRef<
  HTMLDivElement,
  { q: Quest; theme: Theme }
>(({ q, theme }, ref) => (
  <motion.div
    ref={ref}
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
      <p className={`text-2xl font-black ${theme.text}`}>+{questPoints(q)}</p>
      <p className="text-[10px] font-black uppercase opacity-30">PTS</p>
    </div>
  </motion.div>
));
ArchivedQuestCard.displayName = "ArchivedQuestCard";
