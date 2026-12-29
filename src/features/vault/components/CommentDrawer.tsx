import { useState } from "react";
import type { User } from "@supabase/supabase-js";
import { updateQuest } from "../api/quests";
import { displayName, titleCase, userMeta } from "../domain/quest";
import { Modal } from "./Modal";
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
      text: text.trim(),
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
    <Modal title={quest.goal} onClose={onClose}>
      <div className="max-h-72 overflow-y-auto">
        {comments.length === 0 && (
          <p className="text-sm text-muted">No comments yet.</p>
        )}
        {comments.map((c) => (
          <div key={c.id} className="border-b border-rule py-2">
            <p className="text-sm font-semibold">{titleCase(c.author)}</p>
            <p className="break-words">{c.text}</p>
          </div>
        ))}
      </div>
      {failed && (
        <p role="alert" className="text-sm text-accent">
          Your comment was not sent. Try again.
        </p>
      )}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void postComment();
        }}
      >
        <input
          className="field"
          aria-label="Comment"
          placeholder="Write a comment"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn-primary">
          Send
        </button>
      </form>
    </Modal>
  );
};
