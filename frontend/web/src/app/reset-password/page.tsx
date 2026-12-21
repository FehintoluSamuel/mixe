"use client";

/**
 * Temporary password-reset handoff page.
 *
 * The API email links here with email/token in the URL fragment. The user can
 * set a new password, which is submitted to the reset-password API endpoint.
 */
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { postJson } from "@/lib/api";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState("Enter a new password.");
  const [ok, setOk] = useState<boolean | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      setEmail(hash.get("email") ?? "");
      setToken(hash.get("token") ?? "");
      if (!hash.get("token")) {
        setStatus("Missing reset token. Open the link from your email.");
        setOk(false);
      }
    });
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await postJson("/api/v1/auth/reset-password", { email, token, newPassword });
    setOk(result.ok);
    setStatus(result.ok ? "Password reset complete. You can log in now." : "Reset failed. The token may be invalid or expired.");
    window.history.replaceState({}, "", `${window.location.pathname}${window.location.search}`);
  }

  return (
    <main className="flex min-h-full items-center justify-center px-6 py-16">
      <div className="panel w-full max-w-lg p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[var(--muted)]">Huebox / Mixe</p>
        <h1 className="mt-5 font-[family-name:var(--font-display)] text-4xl text-[var(--ink)]">Reset password</h1>
        <p className={`mt-4 text-sm leading-7 ${ok === false ? "text-[#8a2f2a]" : "text-[var(--muted)]"}`}>{status}</p>
        <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
          <label className="grid gap-2 text-sm font-medium">
            Email
            <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            New password
            <input className="field" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          </label>
          <button className="btn-primary" type="submit">Reset password</button>
        </form>
        <Link className="mt-6 inline-block text-sm font-semibold text-[var(--brand)]" href="/auth">Back to auth console</Link>
      </div>
    </main>
  );
}
