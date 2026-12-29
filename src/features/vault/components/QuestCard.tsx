import { CATEGORY_CONFIG, DIFFICULTY_CONFIG } from "../constants";
import { isPast, questPoints, titleCase } from "../domain/quest";
import type { Quest } from "../types";
import { ClaimActions } from "./ClaimActions";
import { ReactionBar } from "./ReactionBar";
import { CountdownTimer, MissionTimer } from "./Timers";

export const QuestCard = ({
  q,
  currentUserName,
  onSecure,
  onTerminate,
  onReact,
  onComment,
  onExpire,
  onConfirmDuo,
}: {
  q: Quest;
  currentUserName: string;
  onSecure: (id: string, isDuo: boolean, partner: string) => void;
  onTerminate: (id: string) => void;
  onReact: (id: string, label: string) => void;
  onComment: (q: Quest) => void;
  onExpire: (id: string) => void;
  onConfirmDuo: (id: string) => void;
}) => {
  const diff = DIFFICULTY_CONFIG[q.difficulty ?? "EASY"];
  const cat = q.category ? CATEGORY_CONFIG[q.category] : null;
  const isExpired = isPast(q.expires_at);
  const isDuoPending = q.is_claimed && q.duo_partner && !q.partner_confirmed;
  const isMyDuoConfirm =
    isDuoPending && q.duo_partner?.toUpperCase() === currentUserName;

  return (
    <article className="border-b border-rule py-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3
            className={`display break-words text-4xl ${q.is_claimed ? "text-muted line-through" : ""}`}
          >
            {q.goal}
          </h3>
          <p className="mt-1">
            <span className="text-muted">or else </span>
            <span className="font-semibold text-accent">{q.penalty}</span>
          </p>
        </div>
        <p className="display shrink-0 text-4xl tabular-nums">
          +{questPoints(q)}
        </p>
      </div>

      <p className="mt-3 flex flex-wrap gap-x-4 text-sm text-muted">
        {cat && <span>{cat.label}</span>}
        <span>{diff.label}</span>
        {q.is_claimed && (
          <span>
            Done by {titleCase(q.claimed_by ?? "")}
            {q.duo_partner ? ` and ${titleCase(q.duo_partner)}` : ""}
          </span>
        )}
        {!q.is_claimed && isExpired && <span>Expired</span>}
        {!q.is_claimed && !isExpired && (
          <MissionTimer startTime={q.created_at} />
        )}
        {q.expires_at && !q.is_claimed && !isExpired && (
          <CountdownTimer
            expiresAt={q.expires_at}
            onExpire={() => onExpire(q.id)}
          />
        )}
      </p>

      {isMyDuoConfirm && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-accent bg-white p-3">
          <p className="text-sm">
            {titleCase(q.claimed_by ?? "")} says you did this together.
          </p>
          <button onClick={() => onConfirmDuo(q.id)} className="btn-primary">
            Confirm
          </button>
        </div>
      )}

      <ClaimActions
        claimable={!q.is_claimed && !isExpired}
        onSecure={(isDuo, partner) => onSecure(q.id, isDuo, partner)}
        onTerminate={() => onTerminate(q.id)}
      />

      <ReactionBar
        reactions={q.reactions ?? {}}
        commentCount={q.comments?.length ?? 0}
        onReact={(label) => onReact(q.id, label)}
        onComment={() => onComment(q)}
      />
    </article>
  );
};
