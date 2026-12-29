import { useEffect, useRef, useState } from "react";

export const MissionTimer = ({ startTime }: { startTime: string }) => {
  const [elapsed, setElapsed] = useState("");
  useEffect(() => {
    const interval = setInterval(() => {
      const diff = Math.floor(
        (Date.now() - new Date(startTime).getTime()) / 1000
      );
      setElapsed(`Added ${Math.floor(diff / 60)} min ago`);
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);
  return (
    <span className="tabular-nums">
      {elapsed}
    </span>
  );
};

export const CountdownTimer = ({
  expiresAt,
  onExpire,
}: {
  expiresAt: string;
  onExpire: () => void;
}) => {
  const [remaining, setRemaining] = useState("");
  const [critical, setCritical] = useState(false);
  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);
  useEffect(() => {
    const interval = setInterval(() => {
      const diff = Math.floor(
        (new Date(expiresAt).getTime() - Date.now()) / 1000
      );
      if (diff <= 0) {
        setRemaining("Expired");
        onExpireRef.current();
        clearInterval(interval);
        return;
      }
      const m = Math.floor(diff / 60),
        s = diff % 60;
      setRemaining(`${m}:${s.toString().padStart(2, "0")} left`);
      setCritical(diff < 60);
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);
  return (
    <span
      className={`font-semibold tabular-nums ${critical ? "text-accent" : "text-ink"}`}
    >
      {remaining}
    </span>
  );
};
