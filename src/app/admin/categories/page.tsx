import { asc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { deleteCategory, saveCategory } from "@/lib/admin-actions";
import type { Category } from "@/lib/db/schema";
import { PageTitle, Panel } from "../ui";

export const metadata = { title: "Categories" };

function Form({ c }: { c?: Category }) {
  return (
    <form action={saveCategory} className="grid gap-2 sm:grid-cols-[1.2fr_1fr_1fr_5rem_auto] sm:items-end">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div><label className="label">Name</label><input name="name" required defaultValue={c?.name} className="input h-10 min-h-10" /></div>
      <div><label className="label">Telugu name</label><input name="teluguName" defaultValue={c?.teluguName ?? ""} className="input h-10 min-h-10 font-telugu" /></div>
      <div><label className="label">Slug</label><input name="slug" defaultValue={c?.slug} placeholder="auto" className="input h-10 min-h-10" /></div>
      <div><label className="label">Order</label><input name="sort" type="number" defaultValue={c?.sort ?? 0} className="input h-10 min-h-10" /></div>
      <button className="btn btn-primary min-h-10">{c ? "Save" : "Add"}</button>
      <div className="sm:col-span-5"><label className="label">Description</label><input name="description" defaultValue={c?.description ?? ""} className="input h-10 min-h-10" /></div>
    </form>
  );
}


export default async function CategoriesAdmin() {
  const db = await getDb();
  const cats = await db
    .select({ c: schema.categories, n: sql<number>`count(${schema.products.id})::int` })
    .from(schema.categories)
    .leftJoin(schema.products, eq(schema.products.categoryId, schema.categories.id))
    .groupBy(schema.categories.id)
    .orderBy(asc(schema.categories.sort));
  return (
    <>
      <PageTitle title="Categories" />
      <div className="space-y-4">
        {cats.map(({ c, n }) => (
          <Panel key={c.id} title={`${c.name} · ${n} products`} action={
            <form action={deleteCategory}><input type="hidden" name="id" value={c.id} /><button className="text-sm font-semibold text-chilli" disabled={n > 0} title={n > 0 ? "Move products out first" : undefined}>Delete</button></form>
          }>
            <Form c={c} />
          </Panel>
        ))}
        <Panel title="New category"><Form /></Panel>
      </div>
    </>
  );
}
