import { useState } from "react";
import { CATEGORY_CONFIG, DIFFICULTY_CONFIG } from "../constants";
import { logToDiscord } from "../api/discord";
import { createQuest } from "../api/quests";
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
    if (!goal.trim() || !penalty.trim()) return;
    const pts = DIFFICULTY_CONFIG[difficulty].points;
    const expiresAt = timed
      ? new Date(Date.now() + timedMins * 60000).toISOString()
      : null;
    const { error } = await createQuest({
      goal: goal.trim(),
      penalty: penalty.trim(),
      room_code: roomKey,
      difficulty,
      category,
      points: pts,
      expires_at: expiresAt,
    });
    if (error) {
      onNotify("Could not add the mission. Try again.");
    } else {
      setGoal("");
      setPenalty("");
      onNotify("Mission added");
      void logToDiscord(
        theme,
        "MISSION DEPLOYED",
        `${goal} [${difficulty} / ${category}]${timed ? ` — ${timedMins}MIN LIMIT` : ""}`
      );
    }
  };

  return (
    <form
      id="new-mission"
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void deploy();
      }}
    >
      <h2 className="border-b-2 border-ink pb-2 font-semibold">New mission</h2>
      <input
        className="field"
        aria-label="Goal"
        placeholder="Goal, like run 5 km"
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
      />
      <input
        className="field"
        aria-label="Penalty"
        placeholder="Penalty if you miss it"
        value={penalty}
        onChange={(e) => setPenalty(e.target.value)}
      />
      <div className="flex flex-wrap gap-1">
        {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((d) => (
          <button
            type="button"
            key={d}
            onClick={() => setDifficulty(d)}
            aria-pressed={difficulty === d}
            className="chip"
          >
            {DIFFICULTY_CONFIG[d].label} +{DIFFICULTY_CONFIG[d].points}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1">
        {(Object.keys(CATEGORY_CONFIG) as Category[]).map((c) => (
          <button
            type="button"
            key={c}
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className="chip"
          >
            {CATEGORY_CONFIG[c].label}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={timed}
          onChange={(e) => setTimed(e.target.checked)}
          className="h-4 w-4 accent-[var(--accent)]"
        />
        Add a time limit
      </label>
      {timed && (
        <select
          className="field"
          aria-label="Time limit"
          value={timedMins}
          onChange={(e) => setTimedMins(Number(e.target.value))}
        >
          {[2, 5, 10, 15, 30, 60, 90, 120, 240].map((m) => (
            <option key={m} value={m}>
              {m} minutes
            </option>
          ))}
        </select>
      )}
      <button type="submit" className="btn-primary w-full py-3">
        Add mission
      </button>
    </form>
  );
};
