import type { User } from "@supabase/supabase-js";
import { getRank, titleCase, userMeta } from "../domain/quest";
import { Avatar } from "./Avatar";

interface Props {
  user: User | null;
  points: number;
  onView: () => void;
}

export const UserCard = ({ user, points, onView }: Props) => (
  <div className="flex items-center gap-3">
    <Avatar user={user} className="h-12 w-12" />
    <div className="min-w-0 flex-1">
      <h2 className="truncate font-semibold">{userMeta(user).full_name}</h2>
      <p className="text-sm text-muted">
        {titleCase(getRank(points).rank)}, {points} points
      </p>
    </div>
    <button onClick={onView} className="link">
      Profile
    </button>
  </div>
);
