import { useState } from "react";
import type { Theme } from "../types";

interface Props {
  theme: Theme;
  claimable: boolean;
  onSecure: (isDuo: boolean, partner: string) => void;
  onTerminate: () => void;
}

export const ClaimActions = ({
  theme,
  claimable,
  onSecure,
  onTerminate,
}: Props) => {
  const [duoPartner, setDuoPartner] = useState("");
  const [showDuoInput, setShowDuoInput] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3 px-6 pb-5">
      {claimable && (
        <>
          <button
            onClick={() => onSecure(false, "")}
            className={`${theme.btn} rounded-[8px] px-8 py-4 text-xs font-black uppercase tracking-widest text-black`}
          >
            SECURE SOLO
          </button>
          {!showDuoInput ? (
            <button
              onClick={() => setShowDuoInput(true)}
              className="rounded-[8px] border border-pink-500/30 bg-pink-600/20 px-8 py-4 text-xs font-black uppercase tracking-widest text-pink-400 transition-all hover:bg-pink-600/40"
            >
              DUO
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <input
                value={duoPartner}
                onChange={(e) => setDuoPartner(e.target.value.toUpperCase())}
                className="w-36 rounded border border-pink-500/40 bg-white/5 px-3 py-2 text-xs font-black uppercase outline-none"
                placeholder="PARTNER NAME..."
              />
              <button
                onClick={() => {
                  if (duoPartner) {
                    onSecure(true, duoPartner);
                    setShowDuoInput(false);
                  }
                }}
                className="rounded bg-pink-600 px-4 py-2 text-xs font-black uppercase text-white"
              >
                GO
              </button>
            </div>
          )}
        </>
      )}
      <button
        onClick={onTerminate}
        aria-label="Delete mission"
        className="ml-auto rounded-[8px] bg-white/5 px-5 py-4 text-xs font-black uppercase transition-all hover:bg-red-600"
      >
        X
      </button>
    </div>
  );
};
