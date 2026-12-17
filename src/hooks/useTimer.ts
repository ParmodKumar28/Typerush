import { useEffect } from "react";
import { useTypingStore } from "@/store/typingStore";

export function useTimer() {
  const status = useTypingStore((state) => state.status);
  const tickTimer = useTypingStore((state) => state.tickTimer);

  useEffect(() => {
    if (status !== "running") return;

    const id = setInterval(tickTimer, 1000);
    return () => clearInterval(id);
  }, [status, tickTimer]);
}
