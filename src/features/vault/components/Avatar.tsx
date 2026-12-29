import { userMeta, displayName } from "../domain/quest";
import type { User } from "@supabase/supabase-js";

/** Profile picture, or the player's initial when the account has none. */
export const Avatar = ({
  user,
  className,
}: {
  user: User | null;
  className: string;
}) => {
  const url = userMeta(user).avatar_url;
  return url ? (
    <img src={url} alt="" className={`object-cover ${className}`} />
  ) : (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center bg-ink text-xl font-bold text-white ${className}`}
    >
      {displayName(user)[0]}
    </div>
  );
};
