"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { postJson } from "@/lib/api";

export default function VerifyEmailPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState("");
  const [ok, setOk] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [linkMode, setLinkMode] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  useEffect(() => {
    queueMicrotask(() => {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const hashEmail = hash.get("email");
      const token = hash.get("token");

      if (hashEmail) {
        setEmail(hashEmail);
      }

      window.history.replaceState({}, "", window.location.pathname);

      if (!hashEmail || !token) {
        setStatus(
          hashEmail
            ? "Enter the six-digit code from your email."
            : "Enter your email and the six-digit code from your verification email.",
        );
        return;
      }

      setLinkMode(true);
      setStatus("Verifying your email…");

      void (async () => {
        const result = await postJson("/api/v1/auth/verify-email", { email: hashEmail, token });
        setOk(result.ok);
        setLinkMode(false);
        setStatus(
          result.ok
            ? "Email verified. You can log in now."
            : "That link is invalid or expired. Enter the code from your email instead.",
        );
      })();
    });
  }, []);

  useEffect(() => {
    if (resendSeconds <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setResendSeconds((seconds) => seconds - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email || !/^\d{6}$/.test(code)) {
      setOk(false);
      setStatus("Enter a valid six-digit code.");
      return;
    }

    setBusy(true);
    const result = await postJson("/api/v1/auth/verify-email-otp", { email, code });
    setBusy(false);
    setOk(result.ok);
    setStatus(
      result.ok
        ? "Email verified. You can log in now."
        : "Verification failed. Check the code or request a new one.",
    );
  }

  async function handleResend() {
    if (!email || busy || resendSeconds > 0) {
      return;
    }

    setBusy(true);
    const result = await postJson("/api/v1/auth/resend-verification", { email });
    setBusy(false);
    setOk(null);
    setStatus(
      result.ok
        ? "A new verification code has been sent."
        : "Could not send a new code. Try again later.",
    );

    if (result.ok) {
      setResendSeconds(60);
    }
  }

  return (
    <main className="flex min-h-full items-center justify-center px-6 py-16">
      <div className="panel max-w-lg p-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[var(--muted)]">
          Huebox / Mixe
        </p>
        <h1 className="mt-5 font-[family-name:var(--font-display)] text-4xl text-[var(--ink)]">
          Email verification
        </h1>
        <p className={`mt-5 text-sm leading-7 ${ok === false ? "text-[#8a2f2a]" : "text-[var(--muted)]"}`}>
          {status}
        </p>

        <form className="mt-8 space-y-4 text-left" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              Email
            </span>
            <input
              className="field mt-2"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              Verification code
            </span>
            <input
              className="field mt-2 tracking-[0.35em]"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="one-time-code"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              required
            />
          </label>

          <div className="flex flex-wrap gap-3 pt-2">
            <button className="btn-primary" type="submit" disabled={busy || linkMode}>
              Verify code
            </button>
            <button
              className="btn-secondary"
              type="button"
              onClick={handleResend}
              disabled={busy || linkMode || !email || resendSeconds > 0}
            >
              {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : "Resend code"}
            </button>
          </div>
        </form>

        <Link className="btn-secondary mt-8 inline-block" href="/auth">
          Go to auth console
        </Link>
      </div>
    </main>
  );
}
