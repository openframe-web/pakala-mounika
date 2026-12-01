"use client";

import { useEffect, useState } from "react";

export function AnnouncementBar({ messages }: { messages: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (messages.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % messages.length), 4500);
    return () => clearInterval(t);
  }, [messages.length]);
  if (!messages.length) return null;
  return (
    <div className="relative bg-cocoa text-ivory">
      <div className="container-x flex h-10 items-center justify-center overflow-hidden text-center text-[0.78rem] font-semibold tracking-wide">
        <span className="mr-2 hidden h-1 w-1 rounded-full bg-turmeric sm:inline-block" aria-hidden />
        <p key={i} className="animate-fade-up truncate" aria-live="polite">
          {messages[i]}
        </p>
        <span className="ml-2 hidden h-1 w-1 rounded-full bg-turmeric sm:inline-block" aria-hidden />
      </div>
    </div>
  );
}
