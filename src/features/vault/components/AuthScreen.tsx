import { motion } from "framer-motion";
import { supabase } from "../lib/supabase";
import type { Theme } from "../types";

export const AuthScreen = ({ theme }: { theme: Theme }) => {
  return (
    <motion.div
      key="auth"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-4"
    >
      <motion.h1
        initial={{ letterSpacing: "-0.05em", filter: "blur(10px)" }}
        animate={{ letterSpacing: "-0.02em", filter: "blur(0px)" }}
        className="bg-gradient-to-b from-white via-white/80 to-transparent bg-clip-text text-center text-[100px] font-[1000] italic leading-[0.8] tracking-tighter text-transparent sm:text-[160px]"
      >
        TUTU
        <br />
        <span className={theme.text}>GAME</span>
      </motion.h1>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-12 flex flex-col items-center space-y-6"
      >
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
          WELCOME TO TUTU GAME BY RED1 DEV
        </p>
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: `0 0 40px ${theme.hex}66` }}
          whileTap={{ scale: 0.95 }}
          onClick={() =>
            void supabase.auth.signInWithOAuth({ provider: "google" })
          }
          className="flex items-center gap-4 rounded-full bg-white px-16 py-7 text-xl font-[900] uppercase tracking-widest text-black"
        >
          <span>LOGIN</span>
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3"
              d="M13 7l5 5m0 0l-5 5m5-5H6"
            />
          </svg>
        </motion.button>
      </motion.div>
    </motion.div>
  );
};
