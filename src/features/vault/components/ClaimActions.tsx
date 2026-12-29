import { useState } from "react";

interface Props {
  claimable: boolean;
  onSecure: (isDuo: boolean, partner: string) => void;
  onTerminate: () => void;
}

export const ClaimActions = ({ claimable, onSecure, onTerminate }: Props) => {
  const [duoPartner, setDuoPartner] = useState("");
  const [showDuoInput, setShowDuoInput] = useState(false);

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {claimable && (
        <>
          <button onClick={() => onSecure(false, "")} className="btn-primary">
            I did it
          </button>
          {!showDuoInput ? (
            <button onClick={() => setShowDuoInput(true)} className="btn">
              We did it together
            </button>
          ) : (
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!duoPartner.trim()) return;
                onSecure(true, duoPartner);
                setShowDuoInput(false);
              }}
            >
              <input
                autoFocus
                aria-label="Partner name"
                placeholder="Partner's full name"
                value={duoPartner}
                onChange={(e) => setDuoPartner(e.target.value)}
                className="field w-48 text-sm"
              />
              <button type="submit" className="btn">
                Send
              </button>
            </form>
          )}
        </>
      )}
      <button onClick={onTerminate} className="link ml-auto">
        Delete
      </button>
    </div>
  );
};
