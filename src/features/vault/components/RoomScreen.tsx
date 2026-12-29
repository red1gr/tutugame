import type { User } from "@supabase/supabase-js";
import { motion } from "framer-motion";
import { userMeta } from "../domain/quest";
import type { Theme } from "../types";

interface Props {
  theme: Theme;
  user: User | null;
  roomKey: string;
  onRoomKeyChange: (key: string) => void;
  onEnter: () => void;
  onLogout: () => void;
}

export const RoomScreen = ({
  theme,
  user,
  roomKey,
  onRoomKeyChange,
  onEnter,
  onLogout,
}: Props) => {
  return (
    <motion.div
      key="room"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center p-6"
    >
      <div className="flex w-full max-w-4xl flex-col items-center space-y-12">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex flex-col items-center space-y-6 text-center"
        >
          <div className="relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-4 rounded-full border-b-2 border-t-2 border-white/10"
            />
            <img
              src={userMeta(user).avatar_url}
              className={`mx-auto h-36 w-36 rounded-full border-2 ${theme.border} relative z-10 object-cover`}
              alt=""
            />
          </div>
          <div>
            <h2 className="mb-2 text-xs font-black uppercase tracking-[0.1em] text-white/40">
              SYSTEM IDENTITY VALIDATED
            </h2>
            <h1 className="text-4xl font-black uppercase italic tracking-tighter sm:text-7xl">
              WELCOME,{" "}
              <span className={theme.text}>
                {userMeta(user).full_name?.split(" ")[0] ?? "AGENT"}
              </span>
            </h1>
          </div>
        </motion.div>
        <div className="w-full max-w-lg space-y-6">
          <input
            type="text"
            className="w-full border-b-2 border-white/10 bg-transparent p-8 text-center text-8xl font-black tracking-[0.3em] outline-none focus:border-white/40"
            placeholder="0000"
            value={roomKey}
            onChange={(e) => onRoomKeyChange(e.target.value.toUpperCase())}
          />
          <div className="flex flex-col items-center space-y-8">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => roomKey && onEnter()}
              className={`rounded-full px-20 py-6 ${theme.btn} text-2xl font-black uppercase text-black shadow-2xl`}
            >
              ENTER
            </motion.button>
            <button
              onClick={onLogout}
              className="text-[11px] font-black uppercase opacity-20 transition-all hover:text-red-500 hover:opacity-100"
            >
              DISCONNECT
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
