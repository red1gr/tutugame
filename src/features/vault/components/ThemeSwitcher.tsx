import { THEMES } from "../constants";
import type { Theme } from "../types";

export const ThemeSwitcher = ({
  theme,
  onChange,
}: {
  theme: Theme;
  onChange: (t: Theme) => void;
}) => (
  <div className="flex gap-1.5">
    {Object.values(THEMES).map((t) => (
      <button
        key={t.id}
        onClick={() => onChange(t)}
        aria-label={`Use ${t.id} accent`}
        aria-pressed={theme.id === t.id}
        className="h-5 w-5 rounded-full aria-pressed:ring-2 aria-pressed:ring-ink aria-pressed:ring-offset-2"
        style={{ backgroundColor: t.hex }}
      />
    ))}
  </div>
);
