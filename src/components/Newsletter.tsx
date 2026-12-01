"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export function Newsletter({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    const r = await fetch("/api/newsletter", { method: "POST", body: JSON.stringify({ email }), headers: { "Content-Type": "application/json" } });
    const d = await r.json().catch(() => ({}));
    if (r.ok) setState("done");
    else {
      setState("error");
      setMsg(d.error ?? "Something went wrong.");
    }
  }
  if (state === "done")
    return (
      <p className={`flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ${dark ? "bg-ivory/10 text-ivory" : "bg-white text-leaf"}`}>
        <Check className="h-4 w-4" /> You&apos;re on the list. Welcome to the family.
      </p>
    );
  return (
    <form onSubmit={submit} className="w-full">
      <div className={`flex items-center rounded-full p-1.5 ${dark ? "bg-ivory/10 ring-1 ring-ivory/15" : "bg-white shadow-soft ring-1 ring-line"}`}>
        <label htmlFor={dark ? "nl-footer" : "nl-main"} className="sr-only">Email address</label>
        <input
          id={dark ? "nl-footer" : "nl-main"}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          className={`h-11 min-w-0 flex-1 bg-transparent px-4 text-[0.95rem] outline-none ${dark ? "text-ivory placeholder:text-ivory/45" : "text-cocoa placeholder:text-muted"}`}
        />
        <button disabled={state === "loading"} className={`btn btn-saffron min-h-11 ${dark ? "w-11 px-0" : "px-5"}`} aria-label="Subscribe">
          <span className={dark ? "sr-only" : "hidden sm:inline"}>Subscribe</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      {state === "error" && <p className="mt-2 text-xs text-chilli">{msg}</p>}
    </form>
  );
}
