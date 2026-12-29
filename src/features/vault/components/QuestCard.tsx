import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CATEGORY_CONFIG, DIFFICULTY_CONFIG, REACTIONS } from "../constants";
import { isPast } from "../domain/quest";
import type { Comment, Quest, Theme } from "../types";
import { CountdownTimer, MissionTimer } from "./Timers";

export const QuestCard = ({
  q,
  theme,
  currentUserName,
  onSecure,
  onTerminate,
  onReact,
  onComment,
  onExpire,
  onConfirmDuo,
}: {
  q: Quest;
  theme: Theme;
  currentUserName: string;
  onSecure: (id: string, isDuo: boolean, partner: string) => void;
  onTerminate: (id: string) => void;
  onReact: (id: string, label: string) => void;
  onComment: (q: Quest) => void;
  onExpire: (id: string) => void;
  onConfirmDuo: (id: string) => void;
}) => {
  const [showReactions, setShowReactions] = useState(false);
  const [duoPartner, setDuoPartner] = useState("");
  const [showDuoInput, setShowDuoInput] = useState(false);

  const diff = DIFFICULTY_CONFIG[q.difficulty ?? "EASY"];
  const cat = q.category ? CATEGORY_CONFIG[q.category] : null;
  const reactions: Record<string, string[]> = q.reactions ?? {};
  const comments: Comment[] = q.comments ?? [];
  const isExpired = isPast(q.expires_at);
  const isDuoPending = q.is_claimed && q.duo_partner && !q.partner_confirmed;
  const isMyDuoConfirm =
    isDuoPending && q.duo_partner?.toUpperCase() === currentUserName;

  return (
    <motion.div
      layout
      key={q.id}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, x: -20 }}
      className={`relative overflow-hidden rounded-[8px] border transition-all ${q.is_claimed ? "border-white/5 bg-black/10 opacity-60" : isExpired ? "border-red-500/20 bg-red-900/10" : "border-white/10 bg-black/40"}`}
    >
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-2 px-6 pb-2 pt-5">
        <div
          className={`h-2 w-2 rounded-full ${q.is_claimed ? "bg-white/20" : isExpired ? "bg-red-500" : "animate-pulse bg-red-600"}`}
        />
        <span className="text-[10px] font-black uppercase opacity-40">
          {q.is_claimed ? "SECURED" : isExpired ? "EXPIRED" : "LIVE"}
        </span>
        {!q.is_claimed && !isExpired && (
          <MissionTimer startTime={q.created_at} />
        )}
        {q.expires_at && !q.is_claimed && !isExpired && (
          <CountdownTimer
            expiresAt={q.expires_at}
            onExpire={() => onExpire(q.id)}
          />
        )}
        {cat && (
          <span className={`text-[10px] font-black ${cat.color}`}>
            {cat.label}
          </span>
        )}
        <span
          className={`rounded border px-2 py-0.5 text-[10px] font-black ${diff.color}`}
        >
          {diff.label}
        </span>
        <span className={`ml-auto text-[10px] font-black ${theme.text}`}>
          +{q.points ?? diff.points} PTS
        </span>
        {q.duo_partner && (
          <span className="text-[10px] font-black text-pink-400">DUO</span>
        )}
      </div>

      {/* Goal + penalty */}
      <div className="px-6 pb-4">
        <h4
          className={`text-3xl font-[1000] uppercase italic tracking-tighter sm:text-4xl ${q.is_claimed ? "line-through opacity-40" : theme.text}`}
        >
          {q.goal}
        </h4>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="rounded-[4px] border border-red-500/20 bg-red-500/10 px-3 py-1 text-[10px] font-black uppercase text-red-400">
            {q.penalty}
          </span>
          {q.is_claimed && (
            <span className="text-[10px] font-black uppercase opacity-60">
              DONE — {q.claimed_by}
              {q.duo_partner ? ` + ${q.duo_partner}` : ""}
            </span>
          )}
        </div>
      </div>

      {/* Reactions row */}
      <div className="flex flex-wrap items-center gap-2 px-6 pb-3">
        {Object.entries(reactions).map(
          ([label, users]) =>
            users.length > 0 && (
              <button
                key={label}
                onClick={() => onReact(q.id, label)}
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
          onClick={() => onComment(q)}
          className="ml-auto text-[10px] font-black uppercase opacity-30 transition-all hover:opacity-80"
        >
          INTEL ({comments.length})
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
                  onReact(q.id, r);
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

      {/* Duo confirmation banner */}
      {isMyDuoConfirm && (
        <div className="mx-6 mb-4 flex items-center justify-between gap-3 rounded-[6px] border border-pink-500/30 bg-pink-500/10 p-3">
          <p className="text-[11px] font-black uppercase text-pink-400">
            {q.claimed_by} INVITED YOU FOR DUO
          </p>
          <button
            onClick={() => onConfirmDuo(q.id)}
            className="rounded bg-pink-500 px-4 py-1.5 text-[10px] font-black uppercase text-black"
          >
            CONFIRM
          </button>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-3 px-6 pb-5">
        {!q.is_claimed && !isExpired && (
          <>
            <button
              onClick={() => onSecure(q.id, false, "")}
              className={`${theme.btn} rounded-[8px] px-8 py-4 text-xs font-black uppercase tracking-widest text-black`}
            >
              SECURE SOLO
            </button>
            {!showDuoInput ? (
              <button
                onClick={() => setShowDuoInput(true)}
                className="rounded-[8px] border border-pink-500/30 bg-pink-600/20 px-8 py-4 text-xs font-black uppercase tracking-widest text-pink-400 transition-all hover:bg-pink-600/40"
              >
                DUO
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  value={duoPartner}
                  onChange={(e) => setDuoPartner(e.target.value.toUpperCase())}
                  className="w-36 rounded border border-pink-500/40 bg-white/5 px-3 py-2 text-xs font-black uppercase outline-none"
                  placeholder="PARTNER NAME..."
                />
                <button
                  onClick={() => {
                    if (duoPartner) {
                      onSecure(q.id, true, duoPartner);
                      setShowDuoInput(false);
                    }
                  }}
                  className="rounded bg-pink-600 px-4 py-2 text-xs font-black uppercase text-white"
                >
                  GO
                </button>
              </div>
            )}
          </>
        )}
        <button
          onClick={() => onTerminate(q.id)}
          aria-label="Delete mission"
          className="ml-auto rounded-[8px] bg-white/5 px-5 py-4 text-xs font-black uppercase transition-all hover:bg-red-600"
        >
          X
        </button>
      </div>
    </motion.div>
  );
};
