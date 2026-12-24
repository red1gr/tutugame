import { useState } from "react";
import { CATEGORY_CONFIG, DIFFICULTY_CONFIG } from "../constants";
import { logToDiscord } from "../lib/discord";
import { supabase } from "../lib/supabase";
import type { Category, Difficulty, Theme } from "../types";

interface Props {
  theme: Theme;
  roomKey: string;
  onNotify: (message: string) => void;
}

export const DeployForm = ({ theme, roomKey, onNotify }: Props) => {
  const [goal, setGoal] = useState("");
  const [penalty, setPenalty] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("EASY");
  const [category, setCategory] = useState<Category>("FITNESS");
  const [timed, setTimed] = useState(false);
  const [timedMins, setTimedMins] = useState(5);

  const deploy = async () => {
    if (!goal || !penalty) return;
    const pts = DIFFICULTY_CONFIG[difficulty].points;
    const expiresAt = timed
      ? new Date(Date.now() + timedMins * 60000).toISOString()
      : null;
    const { error } = await supabase.from("quests").insert([
      {
        goal: goal.toUpperCase(),
        penalty: penalty.toUpperCase(),
        room_code: roomKey,
        is_claimed: false,
        difficulty,
        category,
        points: pts,
        expires_at: expiresAt,
        reactions: {},
        comments: [],
        is_archived: false,
      },
    ]);
    if (!error) {
      setGoal("");
      setPenalty("");
      onNotify("NEW MISSION DEPLOYED");
      void logToDiscord(
        theme,
        "MISSION DEPLOYED",
        `${goal} [${difficulty} / ${category}]${timed ? ` — ${timedMins}MIN LIMIT` : ""}`
      );
    }
  };

  return (
    <div className="space-y-4 rounded-[8px] border border-white/10 bg-black/40 p-6">
      <h3 className="text-xs font-black uppercase opacity-40">
        DEPLOY MISSION
      </h3>
      <input
        className="w-full rounded-[8px] border border-white/10 bg-white/5 p-4 text-sm font-black uppercase outline-none focus:border-white/40"
        placeholder="OBJECTIVE..."
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
      />
      <input
        className="w-full rounded-[8px] border border-white/10 bg-white/5 p-4 text-sm font-black uppercase text-red-400 outline-none focus:border-red-500"
        placeholder="PENALTY..."
        value={penalty}
        onChange={(e) => setPenalty(e.target.value)}
      />

      {/* Difficulty */}
      <div>
        <p className="mb-2 text-[10px] font-black uppercase opacity-30">
          DIFFICULTY
        </p>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`rounded border px-3 py-2 text-[10px] font-black uppercase transition-all ${difficulty === d ? DIFFICULTY_CONFIG[d].color : "border-white/10 opacity-30 hover:opacity-60"}`}
            >
              {d} (+{DIFFICULTY_CONFIG[d].points})
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <p className="mb-2 text-[10px] font-black uppercase opacity-30">
          CATEGORY
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {(Object.keys(CATEGORY_CONFIG) as Category[]).map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded border py-2 text-[10px] font-black uppercase transition-all ${category === c ? `${CATEGORY_CONFIG[c].color} bg-current/10 border-current` : "border-white/10 opacity-30 hover:opacity-60"}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Time limit */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => setTimed((v) => !v)}
          className={`flex items-center gap-2 text-[10px] font-black uppercase transition-all ${timed ? "text-amber-400" : "opacity-30 hover:opacity-60"}`}
        >
          <div
            className={`flex h-4 w-4 items-center justify-center rounded border-2 ${timed ? "border-amber-400 bg-amber-400/20" : "border-white/20"}`}
          >
            {timed && <div className="h-2 w-2 rounded-sm bg-amber-400" />}
          </div>
          TIME LIMIT
        </button>
        {timed && (
          <div className="flex items-center gap-2">
            {[2, 5, 10, 15, 30, 60, 90, 120, 240].map((m) => (
              <button
                key={m}
                onClick={() => setTimedMins(m)}
                className={`rounded px-2 py-1 text-[10px] font-black transition-all ${timedMins === m ? "bg-amber-400 text-black" : "opacity-40 hover:opacity-80"}`}
              >
                {m}M
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={() => void deploy()}
        className={`w-full ${theme.btn} rounded-[8px] py-4 text-sm font-black uppercase tracking-widest text-black`}
      >
        DEPLOY
      </button>
    </div>
  );
};
