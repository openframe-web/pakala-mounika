"use server";

import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "./db";
import { createSession, destroySession, getSessionUser, hashPassword, verifyPassword } from "./auth";
import { rateLimit } from "./ratelimit";

export type FormState = { error?: string } | undefined;

const safeNext = (n: FormDataEntryValue | null) => {
  const s = typeof n === "string" ? n : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/account";
};

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  if (!(await rateLimit("login", 10, 10 * 60 * 1000))) return { error: "Too many attempts. Please wait a few minutes." };
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const db = await getDb();
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (!u || !(await verifyPassword(password, u.passwordHash))) return { error: "Incorrect email or password." };
  await createSession({ id: u.id, email: u.email, name: u.name, role: u.role });
  redirect(u.role === "admin" && !fd.get("next") ? "/admin" : safeNext(fd.get("next")));
}

const registerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.email("Enter a valid email").max(200),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number").or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  if (!(await rateLimit("register", 5, 10 * 60 * 1000))) return { error: "Too many attempts. Please wait a few minutes." };
  const p = registerSchema.safeParse({ name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone") ?? "", password: fd.get("password") });
  if (!p.success) return { error: p.error.issues[0].message };
  const db = await getDb();
  const email = p.data.email.toLowerCase();
  const [exists] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, email));
  if (exists) return { error: "An account with this email already exists. Please sign in." };
  const [u] = await db
    .insert(schema.users)
    .values({ name: p.data.name, email, phone: p.data.phone || null, passwordHash: await hashPassword(p.data.password) })
    .returning();
  // Link earlier guest orders placed with this email.
  await db.update(schema.orders).set({ userId: u.id }).where(eq(schema.orders.email, email));
  await createSession({ id: u.id, email: u.email, name: u.name, role: u.role });
  redirect(safeNext(fd.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function deleteAddress(fd: FormData) {
  const u = await getSessionUser();
  if (!u) return;
  const db = await getDb();
  await db.delete(schema.addresses).where(and(eq(schema.addresses.id, Number(fd.get("id"))), eq(schema.addresses.userId, u.id)));
  redirect("/account");
}
