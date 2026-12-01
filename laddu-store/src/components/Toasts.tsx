"use client";

import { X } from "lucide-react";
import { useStore } from "./store/StoreProvider";

export function Toasts() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4 sm:bottom-8" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex w-full max-w-md animate-fade-up items-center gap-3 rounded-2xl bg-cocoa px-4 py-3 text-sm text-ivory shadow-lift">
          <span className="flex-1">{t.message}</span>
          {t.action && (
            <button
              className="font-bold text-turmeric underline-offset-4 hover:underline"
              onClick={() => {
                t.action!.onClick();
                dismissToast(t.id);
              }}
            >
              {t.action.label}
            </button>
          )}
          <button onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="text-ivory/60 hover:text-ivory">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
