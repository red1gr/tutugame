import type { User } from "@supabase/supabase-js";
import { userMeta } from "../domain/quest";

interface Props {
  user: User | null;
  roomKey: string;
  onRoomKeyChange: (key: string) => void;
  onEnter: () => void;
  onLogout: () => void;
}

export const RoomScreen = ({
  user,
  roomKey,
  onRoomKeyChange,
  onEnter,
  onLogout,
}: Props) => (
  <section className="max-w-md py-16 sm:py-24">
    <h1 className="display text-6xl">
      Hi {userMeta(user).full_name?.split(" ")[0] ?? "there"}
    </h1>
    <form
      className="mt-8"
      onSubmit={(e) => {
        e.preventDefault();
        if (roomKey.trim()) onEnter();
      }}
    >
      <label htmlFor="room" className="font-semibold">
        Room code
      </label>
      <p className="text-sm text-muted">
        Friends who type the same code see the same missions.
      </p>
      <div className="mt-3 flex gap-2">
        <input
          id="room"
          className="field display text-4xl"
          placeholder="0000"
          value={roomKey}
          onChange={(e) => onRoomKeyChange(e.target.value.toUpperCase())}
        />
        <button type="submit" className="btn-primary whitespace-nowrap px-6">
          Join room
        </button>
      </div>
    </form>
    <button onClick={onLogout} className="link mt-8">
      Sign out
    </button>
  </section>
);
