"use client";

import { whatsappLink } from "@/lib/brand";
import { WhatsAppIcon } from "@/components/WhatsAppFab";

export function GiftQuoteForm() {
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const lines = [
      "Hi! I'd like a quote for gift boxes.",
      `Occasion: ${f.get("occasion")}`,
      `Number of boxes: ${f.get("boxes")}`,
      f.get("budget") && `Budget per box: ₹${f.get("budget")}`,
      f.get("date") && `Needed by: ${f.get("date")}`,
      f.get("city") && `Deliver to: ${f.get("city")}`,
      `Name: ${f.get("name")}`,
      f.get("company") && `Company: ${f.get("company")}`,
      f.get("notes") && `Notes: ${f.get("notes")}`,
    ].filter(Boolean);
    window.open(whatsappLink(lines.join("\n")), "_blank", "noopener");
  }
  return (
    <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
      <h3 className="font-display text-2xl sm:col-span-2">Ask for a quote</h3>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="occasion">Occasion</label>
        <select id="occasion" name="occasion" className="input" required>
          {["Sankranti", "Diwali", "Other festival", "Wedding", "Housewarming", "Office or corporate", "Something else"].map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="boxes">How many boxes?</label>
        <input id="boxes" name="boxes" type="number" min={1} required className="input" />
      </div>
      <div>
        <label className="label" htmlFor="budget">Budget per box, ₹ (optional)</label>
        <input id="budget" name="budget" type="number" min={0} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="date">Needed by (optional)</label>
        <input id="date" name="date" type="date" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="city">Deliver to (optional)</label>
        <input id="city" name="city" placeholder="City" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="gname">Your name</label>
        <input id="gname" name="name" required className="input" />
      </div>
      <div>
        <label className="label" htmlFor="company">Company (optional)</label>
        <input id="company" name="company" className="input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="notes">Anything else? (optional)</label>
        <textarea id="notes" name="notes" rows={3} className="input" />
      </div>
      <button className="btn h-13 bg-[#25d366] text-white hover:brightness-95 sm:col-span-2">
        <WhatsAppIcon className="h-5 w-5" /> Send request on WhatsApp
      </button>
    </form>
  );
}
