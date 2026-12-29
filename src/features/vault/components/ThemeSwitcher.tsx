import { motion } from "framer-motion";
import { THEMES } from "../constants";
import type { Theme } from "../types";

export const ThemeSwitcher = ({
  theme,
  onChange,
}: {
  theme: Theme;
  onChange: (t: Theme) => void;
}) => {
  return (
    <motion.div
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-6 z-50 flex gap-3 rounded-full border border-white/10 bg-black/60 p-2 shadow-2xl backdrop-blur-xl"
    >
      {Object.values(THEMES).map((t) => (
        <button
          key={t.id}
          aria-label={`Use ${t.id} theme`}
          aria-pressed={theme.id === t.id}
          onClick={() => onChange(t)}
          className={`h-7 w-7 rounded-full border-2 transition-all ${theme.id === t.id ? "scale-110 border-white" : "border-transparent opacity-40 hover:opacity-100"}`}
          style={{ backgroundColor: t.hex }}
        />
      ))}
    </motion.div>
  );
};
