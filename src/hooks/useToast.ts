"use client";

import { useEffect, useState } from "react";

export function useToast(duration = 2200) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(""), duration);
    return () => window.clearTimeout(timeout);
  }, [duration, message]);

  return [message, setMessage] as const;
}
