import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { moderateReview } from "@/lib/admin-actions";
import { Stars } from "@/components/ui/bits";
import { PageTitle } from "../ui";

export const metadata = { title: "Reviews" };

export default async function ReviewsAdmin() {
  const db = await getDb();
  const rows = await db
    .select({ r: schema.reviews, product: schema.products.name })
    .from(schema.reviews)
    .innerJoin(schema.products, eq(schema.reviews.productId, schema.products.id))
    .orderBy(schema.reviews.approved, desc(schema.reviews.createdAt));
  return (
    <>
      <PageTitle title="Reviews" sub="Reviews appear on the store only after you approve them. Never edit or invent reviews." />
      {rows.length === 0 && <p className="rounded-2xl border border-line bg-white p-8 text-center text-muted">No reviews yet.</p>}
      <ul className="space-y-3">
        {rows.map(({ r, product }) => (
          <li key={r.id} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-center gap-3">
              <Stars value={r.rating} />
              <b>{r.name}</b>
              {r.city && <span className="text-sm text-muted">{r.city}</span>}
              <span className="text-sm text-muted">on {product}</span>
              {r.verified && <span className="rounded-full bg-leaf/10 px-2 py-0.5 text-xs font-bold text-leaf">Verified buyer</span>}
              <span className={`ml-auto rounded-full px-2.5 py-1 text-xs font-bold ${r.approved ? "bg-leaf/10 text-leaf" : "bg-turmeric/25"}`}>{r.approved ? "Published" : "Pending"}</span>
            </div>
            {r.title && <p className="mt-3 font-display text-lg">{r.title}</p>}
            <p className="mt-1 text-sm text-brown-soft">{r.body}</p>
            <form action={moderateReview} className="mt-4 flex gap-2">
              <input type="hidden" name="id" value={r.id} />
              {r.approved ? <button name="action" value="hide" className="btn btn-outline min-h-9 px-4 text-sm">Unpublish</button> : <button name="action" value="approve" className="btn btn-primary min-h-9 px-4 text-sm">Approve</button>}
              <button name="action" value="delete" className="min-h-9 px-3 text-sm font-semibold text-chilli">Delete</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
