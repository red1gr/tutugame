import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AuthScreen } from "../features/vault/components/AuthScreen";
import { CommentDrawer } from "../features/vault/components/CommentDrawer";
import { DeployForm } from "../features/vault/components/DeployForm";
import { GlobalDecorations } from "../features/vault/components/GlobalDecorations";
import { Leaderboard } from "../features/vault/components/Leaderboard";
import { MissionBoard } from "../features/vault/components/MissionBoard";
import { PlayerProfileModal } from "../features/vault/components/PlayerProfileModal";
import { RoomScreen } from "../features/vault/components/RoomScreen";
import { ThemeSwitcher } from "../features/vault/components/ThemeSwitcher";
import { UserCard } from "../features/vault/components/UserCard";
import { THEMES } from "../features/vault/constants";
import { useAuth } from "../features/vault/hooks/useAuth";
import { useQuests } from "../features/vault/hooks/useQuests";
import { logToDiscord } from "../features/vault/lib/discord";
import { getScores } from "../features/vault/lib/scores";
import { supabase } from "../features/vault/lib/supabase";
import type { Quest, Theme } from "../features/vault/types";

const savedTheme = () =>
  THEMES[localStorage.getItem("vault_theme") ?? ""] ?? THEMES.red;

const VaultGame = () => {
  const { user, step, setStep } = useAuth();
  const [roomKey, setRoomKey] = useState("");
  const [theme, setTheme] = useState<Theme>(savedTheme);
  const [notification, setNotification] = useState<string | null>(null);
  const [commentTarget, setCommentTarget] = useState<Quest | null>(null);
  const [profileTarget, setProfileTarget] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg.toUpperCase());
    setTimeout(() => setNotification(null), 3000);
  };

  const {
    quests,
    currentUserName,
    syncData,
    secureBounty,
    confirmDuo,
    terminateBounty,
    reactToQuest,
    expireQuest,
  } = useQuests({
    roomKey,
    active: step === "game",
    user,
    theme,
    onNotify: showNotification,
  });

  const scores = getScores(quests);

  const changeTheme = (t: Theme) => {
    setTheme(t);
    localStorage.setItem("vault_theme", t.id);
  };

  const handleLogout = async () => {
    await logToDiscord(theme, "DISCONNECT", "Agent initiated logout.");
    await supabase.auth.signOut();
    setStep("auth");
  };

  return (
    <div
      className={`min-h-screen ${theme.bg} relative flex flex-col items-center overflow-x-hidden p-4 text-slate-200 transition-colors duration-1000`}
    >
      <GlobalDecorations theme={theme} />

      {/* Notification toast */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-10 z-[100] rounded-[8px] bg-white px-6 py-3 text-xs font-black tracking-[0.3em] text-black shadow-[0_0_50px_rgba(255,255,255,0.2)]"
          >
            {notification}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comment drawer */}
      <AnimatePresence>
        {commentTarget && (
          <CommentDrawer
            quest={commentTarget}
            user={user}
            onClose={() => setCommentTarget(null)}
            onUpdate={() => {
              void syncData();
              setCommentTarget(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Profile modal */}
      <AnimatePresence>
        {profileTarget && (
          <PlayerProfileModal
            name={profileTarget}
            quests={quests}
            onClose={() => setProfileTarget(null)}
            theme={theme}
          />
        )}
      </AnimatePresence>

      <ThemeSwitcher theme={theme} onChange={changeTheme} />

      <AnimatePresence mode="wait">
        {step === "auth" && <AuthScreen key="auth" theme={theme} />}

        {step === "room" && (
          <RoomScreen
            key="room"
            theme={theme}
            user={user}
            roomKey={roomKey}
            onRoomKeyChange={setRoomKey}
            onEnter={() => setStep("game")}
            onLogout={() => void handleLogout()}
          />
        )}

        {step === "game" && (
          <motion.div
            key="game"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10 grid w-full max-w-[1400px] grid-cols-1 gap-8 px-4 pb-12 pt-24 lg:grid-cols-12"
          >
            <div className="space-y-5 lg:col-span-4">
              <UserCard
                theme={theme}
                user={user}
                points={scores[currentUserName] ?? 0}
                onView={() => setProfileTarget(currentUserName)}
              />
              <Leaderboard
                theme={theme}
                scores={scores}
                onSelect={setProfileTarget}
              />
              <DeployForm
                theme={theme}
                roomKey={roomKey}
                onNotify={showNotification}
              />
              <button
                onClick={() => setStep("room")}
                className="w-full py-2 text-[10px] font-black uppercase opacity-20 transition-all hover:opacity-60"
              >
                CHANGE ROOM
              </button>
            </div>

            <MissionBoard
              theme={theme}
              quests={quests}
              currentUserName={currentUserName}
              onSecure={(...args) => void secureBounty(...args)}
              onTerminate={(id) => void terminateBounty(id)}
              onReact={(id, label) => void reactToQuest(id, label)}
              onComment={setCommentTarget}
              onExpire={(id) => void expireQuest(id)}
              onConfirmDuo={(id) => void confirmDuo(id)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VaultGame;
