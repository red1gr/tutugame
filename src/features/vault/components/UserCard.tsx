import type { User } from "@supabase/supabase-js";
import { getRank, userMeta } from "../domain/quest";
import { Avatar } from "./Avatar";
import type { Theme } from "../types";

interface Props {
  theme: Theme;
  user: User | null;
  points: number;
  onView: () => void;
}

export const UserCard = ({ theme, user, points, onView }: Props) => {
  const rank = getRank(points);

  return (
    <div className="flex items-center gap-4 rounded-[8px] border border-white/10 bg-black/40 p-5 backdrop-blur-2xl">
      <Avatar
        user={user}
        className={`h-14 w-14 rounded-[8px] border-2 ${theme.border}`}
      />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-black uppercase opacity-40">OPERATOR</p>
        <h2 className="truncate text-xl font-black uppercase italic">
          {userMeta(user).full_name?.split(" ")[0]}
        </h2>
        <p className={`text-[10px] font-black ${rank.color}`}>
          {rank.rank} — {points} PTS
        </p>
      </div>
      <button
        onClick={onView}
        className="text-[10px] font-black uppercase opacity-40 transition-all hover:opacity-100"
      >
        VIEW
      </button>
    </div>
  );
};
