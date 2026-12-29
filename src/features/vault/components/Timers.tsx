import { useEffect, useRef, useState } from "react";

export const MissionTimer = ({ startTime }: { startTime: string }) => {
  const [elapsed, setElapsed] = useState("");
  useEffect(() => {
    const interval = setInterval(() => {
      const diff = Math.floor(
        (Date.now() - new Date(startTime).getTime()) / 1000
      );
      setElapsed(`${Math.floor(diff / 60)}M ${diff % 60}S`);
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);
  return (
    <span className="font-mono text-[10px] tracking-widest opacity-60">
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
        setRemaining("EXPIRED");
        onExpireRef.current();
        clearInterval(interval);
        return;
      }
      const m = Math.floor(diff / 60),
        s = diff % 60;
      setRemaining(`T- ${m}:${s.toString().padStart(2, "0")}`);
      setCritical(diff < 60);
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);
  return (
    <span
      className={`font-mono text-xs font-black tracking-widest ${critical ? "animate-pulse text-red-500" : "text-amber-400"}`}
    >
      {remaining}
    </span>
  );
};
