import { AnimatePresence, motion } from "framer-motion";

export const Toast = ({ message }: { message: string | null }) => (
  <AnimatePresence>
    {message && (
      <motion.div
        role="status"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        className="fixed bottom-10 z-[100] rounded-[8px] bg-white px-6 py-3 text-xs font-black tracking-[0.3em] text-black shadow-[0_0_50px_rgba(255,255,255,0.2)]"
      >
        {message}
      </motion.div>
    )}
  </AnimatePresence>
);
