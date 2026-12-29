import { useState } from "react";
import type { User } from "@supabase/supabase-js";
import { motion } from "framer-motion";
import { updateQuest } from "../api/quests";
import { displayName, userMeta } from "../domain/quest";
import type { Comment, Quest } from "../types";

export const CommentDrawer = ({
  quest,
  user,
  onClose,
  onUpdate,
}: {
  quest: Quest;
  user: User | null;
  onClose: () => void;
  onUpdate: () => void;
}) => {
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);
  const comments: Comment[] = quest.comments ?? [];

  const postComment = async () => {
    if (!text.trim() || !user) return;
    const newComment: Comment = {
      id: crypto.randomUUID(),
      author: displayName(user),
      avatar: userMeta(user).avatar_url ?? "",
      text: text.trim().toUpperCase(),
      created_at: new Date().toISOString(),
    };
    const { error } = await updateQuest(quest.id, {
      comments: [...comments, newComment],
    });
    setFailed(Boolean(error));
    if (error) return;
    setText("");
    onUpdate();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/80 p-4 backdrop-blur-xl"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        className="flex max-h-[70vh] w-full max-w-lg flex-col space-y-4 rounded-t-[16px] border border-white/10 bg-[#0d0d0d] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] opacity-40">
            MISSION INTEL
          </h3>
          <button
            onClick={onClose}
            aria-label="Close comments"
            className="font-black opacity-40 hover:opacity-100"
          >
            X
          </button>
        </div>
        <p className="truncate text-lg font-black uppercase italic">
          {quest.goal}
        </p>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto">
          {comments.length === 0 && (
            <p className="py-4 text-center text-xs font-black uppercase opacity-30">
              NO INTEL YET
            </p>
          )}
          {comments.map((c) => (
            <div key={c.id} className="flex items-start gap-3">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-black">
                {c.author[0]}
              </div>
              <div>
                <span className="text-[10px] font-black uppercase opacity-40">
                  {c.author}
                </span>
                <p className="text-sm font-black uppercase">{c.text}</p>
              </div>
            </div>
          ))}
        </div>
        {failed && (
          <p role="alert" className="text-[10px] font-black text-red-400">
            COULD NOT SEND, TRY AGAIN
          </p>
        )}
        <div className="flex gap-2">
          <input
            className="flex-1 rounded-[8px] border border-white/10 bg-white/5 px-4 py-3 text-sm font-black uppercase outline-none focus:border-white/30"
            placeholder="ADD INTEL..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void postComment()}
          />
          <button
            onClick={() => void postComment()}
            className="rounded-[8px] bg-white px-4 text-xs font-black uppercase text-black"
          >
            SEND
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
