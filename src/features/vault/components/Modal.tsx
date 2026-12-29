import { useEffect, useRef, type ReactNode } from "react";

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Native dialog: traps focus and closes on Escape. */
export const Modal = ({ title, onClose, children }: Props) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="w-[min(32rem,calc(100%-2rem))] border border-ink bg-white p-0 text-ink backdrop:bg-ink/50"
    >
      <div className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="display break-words text-3xl">{title}</h2>
          <button onClick={onClose} className="link">
            Close
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
};
