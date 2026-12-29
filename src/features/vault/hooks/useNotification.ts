import { useCallback, useEffect, useRef, useState } from "react";

const DURATION_MS = 3000;

export const useNotification = () => {
  const [notification, setNotification] = useState<string | null>(null);
  const timeout = useRef<number | undefined>(undefined);

  // A new message restarts the timer, so it is never cut short by an old one.
  const notify = useCallback((message: string) => {
    window.clearTimeout(timeout.current);
    setNotification(message.toUpperCase());
    timeout.current = window.setTimeout(
      () => setNotification(null),
      DURATION_MS
    );
  }, []);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  return { notification, notify };
};
