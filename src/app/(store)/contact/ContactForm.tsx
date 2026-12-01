"use client";

import { brand } from "@/lib/brand";

export function ContactForm() {
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const subject = `${f.get("topic")}: message from ${f.get("name")}`;
    const body = `${f.get("message")}\n\n${f.get("name")}\n${f.get("email")}${f.get("order") ? `\nOrder: ${f.get("order")}` : ""}`;
    window.location.href = `mailto:${brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  return (
    <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
      <h2 className="font-display text-2xl sm:col-span-2">Send us a message</h2>
      <div>
        <label className="label" htmlFor="c-name">Name</label>
        <input id="c-name" name="name" required className="input" autoComplete="name" />
      </div>
      <div>
        <label className="label" htmlFor="c-email">Email</label>
        <input id="c-email" name="email" type="email" required className="input" autoComplete="email" />
      </div>
      <div>
        <label className="label" htmlFor="c-topic">Topic</label>
        <select id="c-topic" name="topic" className="input">
          <option>Order question</option>
          <option>Gifting or bulk order</option>
          <option>Feedback</option>
          <option>Something else</option>
        </select>
      </div>
      <div>
        <label className="label" htmlFor="c-order">Order number (optional)</label>
        <input id="c-order" name="order" className="input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="c-msg">Message</label>
        <textarea id="c-msg" name="message" required rows={5} className="input" />
      </div>
      <button className="btn btn-primary sm:col-span-2">Send message</button>
    </form>
  );
}
