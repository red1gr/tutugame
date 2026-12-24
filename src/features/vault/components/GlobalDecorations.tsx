import { motion } from "framer-motion";
import type { Theme } from "../types";

const particles = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  size: Math.random() * 3 + 1,
  left: `${Math.random() * 100}%`,
  top: `${Math.random() * 100}%`,
  duration: Math.random() * 10 + 10,
}));

export const GlobalDecorations = ({ theme }: { theme: Theme }) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <motion.div
        initial={{ top: "-10%" }}
        animate={{ top: "110%" }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        className="absolute left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-50"
      />
      {particles.map((p) => (
        <motion.div
          key={p.id}
          animate={{ y: [0, -100, 0], opacity: [0, 0.5, 0] }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute rounded-full bg-white/20"
          style={{ width: p.size, height: p.size, left: p.left, top: p.top }}
        />
      ))}
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 25, repeat: Infinity }}
        className="absolute -left-[10%] -top-[20%] h-[70%] w-[70%] rounded-full blur-[140px]"
        style={{ backgroundColor: theme.nebula }}
      />
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: `linear-gradient(${theme.hex} 1px, transparent 1px), linear-gradient(90deg, ${theme.hex} 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />
    </div>
  );
};
