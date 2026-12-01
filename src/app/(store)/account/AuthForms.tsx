"use client";

import { useActionState, useState } from "react";
import { login, register } from "@/lib/account-actions";

export function AuthForms({ next }: { next?: string }) {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [loginState, loginAction, loginPending] = useActionState(login, undefined);
  const [regState, regAction, regPending] = useActionState(register, undefined);
  return (
    <div className="card mx-auto w-full max-w-md p-6 sm:p-8">
      <div className="grid grid-cols-2 rounded-full bg-sand/70 p-1" role="tablist">
        {(["login", "register"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full py-2.5 text-sm font-bold transition ${tab === t ? "bg-white shadow-soft" : "text-brown-soft"}`}>
            {t === "login" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>
      {tab === "login" ? (
        <form action={loginAction} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={next ?? ""} />
          <div>
            <label className="label" htmlFor="l-email">Email</label>
            <input id="l-email" name="email" type="email" required autoComplete="email" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="l-pass">Password</label>
            <input id="l-pass" name="password" type="password" required autoComplete="current-password" className="input" />
          </div>
          {loginState?.error && <p role="alert" className="text-sm text-chilli">{loginState.error}</p>}
          <button disabled={loginPending} className="btn btn-primary w-full">{loginPending ? "Signing in…" : "Sign in"}</button>
        </form>
      ) : (
        <form action={regAction} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={next ?? ""} />
          <div>
            <label className="label" htmlFor="r-name">Full name</label>
            <input id="r-name" name="name" required autoComplete="name" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="r-email">Email</label>
            <input id="r-email" name="email" type="email" required autoComplete="email" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="r-phone">Mobile (optional)</label>
            <input id="r-phone" name="phone" inputMode="numeric" maxLength={10} autoComplete="tel-national" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="r-pass">Password</label>
            <input id="r-pass" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" />
            <p className="mt-1 text-xs text-muted">At least 8 characters.</p>
          </div>
          {regState?.error && <p role="alert" className="text-sm text-chilli">{regState.error}</p>}
          <button disabled={regPending} className="btn btn-primary w-full">{regPending ? "Creating…" : "Create account"}</button>
        </form>
      )}
    </div>
  );
}
