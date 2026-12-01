import { desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { PageTitle } from "../ui";

export const metadata = { title: "Emails" };

export default async function EmailsAdmin() {
  const db = await getDb();
  const rows = await db.select().from(schema.emails).orderBy(desc(schema.emails.createdAt)).limit(100);
  return (
    <>
      <PageTitle title="Email outbox" sub={process.env.RESEND_API_KEY ? "Sent through Resend" : "Email sending isn't configured yet: messages are logged here only."} />
      <ul className="space-y-3">
        {rows.map((e) => (
          <li key={e.id}>
            <details className="rounded-2xl border border-line bg-white p-4">
              <summary className="flex cursor-pointer flex-wrap items-center gap-3 text-sm">
                <b>{e.subject}</b><span className="text-muted">to {e.to}</span>
                <span className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-bold ${e.status === "sent" ? "bg-leaf/10 text-leaf" : e.status === "logged" ? "bg-sand" : "bg-chilli/10 text-chilli"}`}>{e.status}</span>
                <span className="text-xs text-muted">{e.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</span>
              </summary>
              <iframe srcDoc={e.html} sandbox="" title={e.subject} className="mt-4 h-[28rem] w-full rounded-xl border border-line" />
            </details>
          </li>
        ))}
        {rows.length === 0 && <li className="rounded-2xl border border-line bg-white p-8 text-center text-muted">No emails yet.</li>}
      </ul>
    </>
  );
}
