import { useEffect, useState } from "react";
import { AuthScreen } from "./components/AuthScreen";
import { CommentDrawer } from "./components/CommentDrawer";
import { DeployForm } from "./components/DeployForm";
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

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", theme.hex);
  }, [theme]);

  const handleLogout = async () => {
    await logToDiscord(theme, "DISCONNECT", "Agent initiated logout.");
    await signOut();
    setStep("auth");
  };

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 pb-24 sm:px-8">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-3 py-5">
        <p className="display text-2xl">Tutugame</p>
        {step === "game" && (
          <>
            <p className="text-sm">
              Room <span className="font-semibold">{roomKey}</span>
            </p>
            <button onClick={() => setStep("room")} className="link">
              Change room
            </button>
            <a href="#new-mission" className="link lg:hidden">
              New mission
            </a>
          </>
        )}
        <div className="ml-auto">
          <ThemeSwitcher theme={theme} onChange={changeTheme} />
        </div>
      </header>

      <Toast message={notification} />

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
      {profileTarget && (
        <PlayerProfileModal
          name={profileTarget}
          quests={quests}
          onClose={() => setProfileTarget(null)}
        />
      )}

      {step === "auth" && <AuthScreen />}

      {step === "room" && (
        <RoomScreen
          user={user}
          roomKey={roomKey}
          onRoomKeyChange={setRoomKey}
          onEnter={() => setStep("game")}
          onLogout={() => void handleLogout()}
        />
      )}

      {step === "game" && (
        <div className="grid gap-12 pt-6 lg:grid-cols-[1fr_20rem]">
          <MissionBoard
            quests={quests}
            currentUserName={currentUserName}
            onSecure={(...args) => void secureBounty(...args)}
            onTerminate={(id) => void terminateBounty(id)}
            onReact={(id, label) => void reactToQuest(id, label)}
            onComment={setCommentTarget}
            onExpire={(id) => void expireQuest(id)}
            onConfirmDuo={(id) => void confirmDuo(id)}
          />
          <aside className="space-y-10">
            <UserCard
              user={user}
              points={scores[currentUserName] ?? 0}
              onView={() => setProfileTarget(currentUserName)}
            />
            <Leaderboard scores={scores} onSelect={setProfileTarget} />
            <DeployForm theme={theme} roomKey={roomKey} onNotify={notify} />
          </aside>
        </div>
      )}
    </div>
  );
};

export default VaultPage;
