import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AuthScreen } from "./components/AuthScreen";
import { CommentDrawer } from "./components/CommentDrawer";
import { DeployForm } from "./components/DeployForm";
import { GlobalDecorations } from "./components/GlobalDecorations";
import { Leaderboard } from "./components/Leaderboard";
import { MissionBoard } from "./components/MissionBoard";
import { PlayerProfileModal } from "./components/PlayerProfileModal";
import { RoomScreen } from "./components/RoomScreen";
import { ThemeSwitcher } from "./components/ThemeSwitcher";
import { UserCard } from "./components/UserCard";
import { useAuth } from "./hooks/useAuth";
import { useQuests } from "./hooks/useQuests";
import { signOut } from "./api/auth";
import { logToDiscord } from "./api/discord";
import { getScores } from "./domain/scores";
import { useNotification } from "./hooks/useNotification";
import { useTheme } from "./hooks/useTheme";
import { Toast } from "./components/Toast";
import type { Quest } from "./types";

const VaultPage = () => {
  const { user, step, setStep } = useAuth();
  const [roomKey, setRoomKey] = useState("");
  const { theme, changeTheme } = useTheme();
  const { notification, notify } = useNotification();
  const [commentTarget, setCommentTarget] = useState<Quest | null>(null);
  const [profileTarget, setProfileTarget] = useState<string | null>(null);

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
    onNotify: notify,
  });

  const scores = getScores(quests);

  const handleLogout = async () => {
    await logToDiscord(theme, "DISCONNECT", "Agent initiated logout.");
    await signOut();
    setStep("auth");
  };

  return (
    <div
      className={`min-h-screen ${theme.bg} relative flex flex-col items-center overflow-x-hidden p-4 text-slate-200 transition-colors duration-1000`}
    >
      <GlobalDecorations theme={theme} />

      <Toast message={notification} />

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
              <DeployForm theme={theme} roomKey={roomKey} onNotify={notify} />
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

export default VaultPage;
