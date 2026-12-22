"use client";

/**
 * Temporary auth test console for the Mixe API.
 *
 * This page exists only to exercise the backend auth flows while product UI is
 * not built yet. It keeps tokens in memory and relies on the refresh cookie.
 */
import { FormEvent, useEffect, useState } from "react";
import { API_BASE_URL, getJson, postEmpty, postJson } from "@/lib/api";

type AuthUser = { id: string; email: string; displayName: string; role: string };

type AuthSession = {
  accessToken: string;
  accessTokenExpiresAtUtc: string;
  refreshTokenExpiresAtUtc: string;
  user?: AuthUser;
};

type Message = { tone: "ok" | "error" | "info"; text: string };

/** Formats unknown API payloads for the debug panel. */
function pretty(value: unknown): string {
  return typeof value === "string" ? value : JSON.stringify(value, null, 2);
}

/** Converts thrown errors into a user-visible message. */
function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unexpected error.";
}

/** Maps common auth failures to clear UI feedback. */
function authFailureMessage(status: number, mode: "login" | "register"): string {
  if (mode === "login" && status === 401) return "Login failed: wrong email/password, or account does not exist.";
  if (mode === "login" && status === 403) return "Login blocked: email is not verified yet.";
  if (status === 400) return "Request rejected. Check the API response details.";
  if (status === 429) return "Too many attempts. Wait a bit and try again.";
  return `Request failed (HTTP ${status}). See API response.`;
}

/** Normalizes /me response to the session user shape. */
function toUser(data: unknown): AuthUser | null {
  if (!data || typeof data !== "object") return null;
  const v = data as Record<string, unknown>;
  const id = String(v.id ?? v.Id ?? "");
  const email = String(v.email ?? v.Email ?? "");
  const displayName = String(v.displayName ?? v.name ?? v.Name ?? "");
  const role = String(v.role ?? v.Role ?? "");
  return id || email ? { id, email, displayName, role } : null;
}

/** Temporary auth screen with register/login/verify/reset/google controls. */
export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [displayName, setDisplayName] = useState("Mixe Tester");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [session, setSession] = useState<AuthSession | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>({
    tone: "info",
    text: "Register first, verify email, then log in. (Google needs configured credentials.)",
  });
  const [output, setOutput] = useState("No API calls yet.");

  useEffect(() => {
    queueMicrotask(() => {
      const queryMode = new URLSearchParams(window.location.search).get("mode");
      if (queryMode === "register" || queryMode === "login") setMode(queryMode);
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const code = hash.get("code");
      const error = hash.get("error");
      if (error) {
        setMessage({ tone: "error", text: `Google sign-in failed: ${error}` });
        window.history.replaceState({}, "", window.location.pathname);
        return;
      }
      if (!code) return;

      void (async () => {
        setBusy(true);
        setMessage({ tone: "info", text: "Exchanging Google sign-in code..." });
        try {
          const result = await postJson<AuthSession>("/api/v1/auth/google/exchange", { code });
          setOutput(pretty({ status: result.status, body: result.data }));
          if (result.ok) {
            setSession(result.data as AuthSession);
            setMessage({ tone: "ok", text: "Google sign-in complete." });
          } else {
            setMessage({ tone: "error", text: "Google code exchange failed." });
          }
        } catch (error) {
          setMessage({ tone: "error", text: `Network error: ${errorMessage(error)}` });
        } finally {
          setBusy(false);
          window.history.replaceState({}, "", window.location.pathname);
        }
      })();
    });
  }, []);

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(true);
    setMessage({ tone: "info", text: `${label}...` });
    try {
      await fn();
    } catch (error) {
      setOutput(pretty({ error: errorMessage(error) }));
      setMessage({
        tone: "error",
        text: `Network/CORS error: ${errorMessage(error)}. Is the API running at ${API_BASE_URL}?`,
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run(mode === "login" ? "Logging in" : "Creating account", async () => {
      const path = mode === "login" ? "/api/v1/auth/login" : "/api/v1/auth/register";
      const body =
        mode === "login" ? { email, password, rememberMe } : { displayName, email, password };
      const result = await postJson<AuthSession>(path, body);
      setOutput(pretty({ status: result.status, body: result.data }));
      if (result.ok && mode === "login") {
        setSession(result.data as AuthSession);
        setMessage({ tone: "ok", text: "Logged in. Access token stored in memory." });
        return;
      }
      if (result.ok) {
        setMessage({ tone: "ok", text: "Registered. Verify your email, then log in." });
        return;
      }
      setMessage({ tone: "error", text: authFailureMessage(result.status, mode) });
    });
  }

  async function handleMe() {
    if (!session?.accessToken) {
      setMessage({ tone: "error", text: "Log in first so there is an access token." });
      return;
    }
    await run("Loading profile", async () => {
      const result = await getJson("/api/v1/auth/me", session.accessToken);
      setOutput(pretty({ status: result.status, body: result.data }));
      setMessage({ tone: result.ok ? "ok" : "error", text: result.ok ? "Loaded /me." : `/me failed (${result.status}).` });
    });
  }

  async function handleRefresh() {
    await run("Refreshing session", async () => {
      const result = await postEmpty<AuthSession>("/api/v1/auth/refresh", true);
      const next = result.data as AuthSession;
      if (result.ok) {
        let user = session?.user ?? next.user;
        if (!user) {
          const me = await getJson("/api/v1/auth/me", next.accessToken);
          user = toUser(me.data) ?? undefined;
        }
        setSession({ ...next, user });
        setOutput(pretty({ status: result.status, body: result.data }));
        setMessage({ tone: "ok", text: "Session refreshed." });
      } else {
        setOutput(pretty({ status: result.status, body: result.data }));
        setMessage({ tone: "error", text: `Refresh failed (${result.status}). Log in again.` });
      }
    });
  }

  async function handleLogout() {
    await run("Logging out", async () => {
      const result = await postEmpty("/api/v1/auth/logout", true);
      setOutput(pretty({ status: result.status, body: result.data }));
      if (result.ok) {
        setSession(null);
        setMessage({ tone: "ok", text: "Logged out." });
      } else {
        setMessage({ tone: "error", text: `Logout failed (${result.status}).` });
      }
    });
  }

  async function handleResendVerification() {
    await run("Requesting verification email", async () => {
      const result = await postJson("/api/v1/auth/resend-verification", { email });
      setOutput(pretty({ status: result.status, body: result.data }));
      setMessage({ tone: result.ok ? "ok" : "error", text: result.ok ? "Verification request accepted (check email/outbox)." : `Request failed (${result.status}).` });
    });
  }

  async function handleForgotPassword() {
    await run("Requesting password reset", async () => {
      const result = await postJson("/api/v1/auth/forgot-password", { email });
      setOutput(pretty({ status: result.status, body: result.data }));
      setMessage({ tone: result.ok ? "ok" : "error", text: result.ok ? "Reset request accepted (check email/outbox)." : `Request failed (${result.status}).` });
    });
  }

  async function handleResetPassword() {
    await run("Resetting password", async () => {
      const result = await postJson("/api/v1/auth/reset-password", { email, token: resetToken, newPassword });
      setOutput(pretty({ status: result.status, body: result.data }));
      setMessage({ tone: result.ok ? "ok" : "error", text: result.ok ? "Password reset complete. Log in with the new password." : `Reset failed (${result.status}).` });
    });
  }

  return (
    <main className="min-h-full px-4 py-8 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <section className="panel overflow-hidden">
          <div className="brand-strip px-6 py-8 text-white sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/70">Huebox / Mixe</p>
            <h1 className="mt-4 max-w-xl font-[family-name:var(--font-display)] text-4xl leading-tight sm:text-5xl">
              Color confidence starts with a secure sign-in.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-7 text-white/78 sm:text-base">
              Temporary auth console for backend testing. Real product screens come later.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="mb-2 flex gap-2">
              {(["login", "register"] as const).map((value) => (
                <button key={value} type="button" onClick={() => setMode(value)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mode === value ? "bg-[var(--ink)] text-white" : "bg-[var(--paper)] text-[var(--ink)] ring-1 ring-[var(--line)]"}`}>
                  {value === "login" ? "Log in" : "Create account"}
                </button>
              ))}
            </div>
            <p className="mb-6 text-sm text-[var(--muted)]">
              {mode === "login" ? "Use your existing account." : "Enter your details to create a new account."}
            </p>

            <form className="grid gap-4" onSubmit={handleAuth}>
              {mode === "register" && (
                <label className="grid gap-2 text-sm font-medium">
                  Display name
                  <input className="field" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
                </label>
              )}
              <label className="grid gap-2 text-sm font-medium">
                Email
                <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Password
                <input className="field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </label>
              {mode === "login" && (
                <label className="flex items-center gap-3 text-sm text-[var(--muted)]">
                  <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                  Remember this device
                </label>
              )}
              <div className="flex flex-wrap gap-3 pt-2">
                <button className="btn-primary disabled:opacity-60" type="submit" disabled={busy}>
                  {busy ? "Please wait..." : mode === "login" ? "Log in" : "Register"}
                </button>
                <a className="btn-secondary" href={`${API_BASE_URL}/api/v1/auth/google/login`}>Continue with Google</a>
              </div>
            </form>

            <div className="mt-8 grid gap-4 border-t border-[var(--line)] pt-6 sm:grid-cols-2">
              <div className="grid gap-3">
                <p className="text-sm font-semibold">Email actions</p>
                <button className="btn-secondary" type="button" onClick={handleResendVerification} disabled={busy}>Resend verification</button>
                <button className="btn-secondary" type="button" onClick={handleForgotPassword} disabled={busy}>Forgot password</button>
              </div>
              <div className="grid gap-3">
                <p className="text-sm font-semibold">Reset password</p>
                <input className="field" placeholder="Reset token from email fragment" value={resetToken} onChange={(e) => setResetToken(e.target.value)} />
                <input className="field" type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                <button className="btn-secondary" type="button" onClick={handleResetPassword} disabled={busy}>Apply reset</button>
              </div>
            </div>
          </div>
        </section>

        <section className="panel p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--muted)]">Session</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="btn-secondary" type="button" onClick={handleMe} disabled={busy}>GET /me</button>
            <button className="btn-secondary" type="button" onClick={handleRefresh} disabled={busy}>Refresh</button>
            <button className="btn-secondary" type="button" onClick={handleLogout} disabled={busy}>Logout</button>
          </div>

          <div className={`mt-6 rounded-2xl px-4 py-3 text-sm ${message.tone === "ok" ? "bg-[#e8f3ee] text-[#1f5a45]" : message.tone === "error" ? "bg-[#fdeceb] text-[#8a2f2a]" : "bg-[var(--paper)] text-[var(--muted)]"}`}>
            {message.text}
          </div>

          <div className="mt-6 grid gap-3 text-sm">
            <div className="rounded-2xl bg-[var(--paper)] p-4 ring-1 ring-[var(--line)]">
              <p className="font-semibold text-[var(--ink)]">Current user</p>
              <p className="mt-2 text-[var(--muted)]">
                {session?.user ? `${session.user.displayName || "User"} (${session.user.role || "—"})` : session ? "Session active (refresh does not return profile)." : "No active session"}
              </p>
              <p className="mt-1 break-all text-xs text-[var(--muted)]">{session?.user?.email ?? "—"}</p>
            </div>
            <div className="rounded-2xl bg-[#111111] p-4 text-[#f4efe8]">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">API response</p>
              <pre className="mt-3 overflow-auto whitespace-pre-wrap text-xs leading-6">{output}</pre>
            </div>
            <p className="text-xs leading-6 text-[var(--muted)]">
              API: <span className="font-mono">{API_BASE_URL}</span>. Access token stays in memory only; refresh uses the HttpOnly cookie.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
