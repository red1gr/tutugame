import { useState } from "react";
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
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {Object.entries(reactions).map(
        ([label, users]) =>
          users.length > 0 && (
            <button key={label} onClick={() => onReact(label)} className="chip">
              {label} {users.length}
            </button>
          )
      )}
      <button
        onClick={() => setShowReactions((v) => !v)}
        aria-expanded={showReactions}
        className="link"
      >
        React
      </button>
      {showReactions &&
        REACTIONS.map((r) => (
          <button
            key={r}
            onClick={() => {
              onReact(r);
              setShowReactions(false);
            }}
            className="chip"
          >
            {r}
          </button>
        ))}
      <button onClick={onComment} className="link ml-auto">
        Comments ({commentCount})
      </button>
    </div>
  );
};
