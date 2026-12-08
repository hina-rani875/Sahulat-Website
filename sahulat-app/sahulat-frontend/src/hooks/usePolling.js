import { useEffect, useRef } from "react";

// Runs fn now and then every `ms` milliseconds (used instead of Socket.IO)
export default function usePolling(fn, ms = 5000, deps = []) {
  const saved = useRef(fn);
  saved.current = fn;

  useEffect(() => {
    saved.current();
    const id = setInterval(() => saved.current(), ms);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
