"use client";

import { useState } from "react";
import { Star } from "lucide-react";

export function ReviewForm({ productId }: { productId: number }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!rating) {
      setError("Please choose a star rating.");
      setState("error");
      return;
    }
    setState("sending");
    const r = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        rating,
        name: f.get("name"),
        city: f.get("city") || undefined,
        title: f.get("title") || undefined,
        body: f.get("body"),
      }),
    });
    const d = await r.json().catch(() => ({}));
    if (r.ok) setState("done");
    else {
      setError(d.error ?? "Couldn't send your review.");
      setState("error");
    }
  }

  if (state === "done")
    return <p className="rounded-2xl bg-leaf/10 p-5 text-leaf">Thank you! Your review has been received and will appear once it&apos;s checked by our team.</p>;
  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="btn btn-outline">
        Write a review
      </button>
    );
  return (
    <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <span className="label">Your rating</span>
        <div className="flex gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)} className="p-1">
              <Star className={`h-7 w-7 ${n <= rating ? "fill-turmeric text-turmeric" : "text-parchment"}`} />
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="rv-name">Name</label>
        <input id="rv-name" name="name" required minLength={2} maxLength={60} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="rv-city">City (optional)</label>
        <input id="rv-city" name="city" maxLength={60} className="input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="rv-title">Headline (optional)</label>
        <input id="rv-title" name="title" maxLength={100} className="input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="rv-body">Your review</label>
        <textarea id="rv-body" name="body" required minLength={10} maxLength={2000} rows={4} className="input" />
      </div>
      {state === "error" && <p className="text-sm text-chilli sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2">
        <button disabled={state === "sending"} className="btn btn-primary">
          {state === "sending" ? "Sending…" : "Submit review"}
        </button>
      </div>
    </form>
  );
}
