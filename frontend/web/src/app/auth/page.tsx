"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { API_BASE_URL, getJson, postJson } from "@/lib/api";

type AuthUser = { id: string; email: string; displayName: string; role: string };

type AuthSession = {
  accessToken: string;
  accessTokenExpiresAtUtc: string;
  refreshTokenExpiresAtUtc: string;
  user?: AuthUser;
};

type Message = { tone: "ok" | "error" | "info"; text: string };

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unexpected error.";
}

function authFailureMessage(status: number, mode: "login" | "register"): string {
  if (mode === "login" && status === 401) return "Login failed: wrong email/password, or account does not exist.";
  if (mode === "login" && status === 403) return "Login blocked: email is not verified yet.";
  if (status === 400) return "Request rejected. Check the details and try again.";
  if (status === 429) return "Too many attempts. Wait a bit and try again.";
  return `Request failed (HTTP ${status}).`;
}

function toUser(data: unknown): AuthUser | null {
  if (!data || typeof data !== "object") return null;
  const v = data as Record<string, unknown>;
  const id = String(v.id ?? v.Id ?? "");
  const email = String(v.email ?? v.Email ?? "");
  const displayName = String(v.displayName ?? v.name ?? v.Name ?? "");
  const role = String(v.role ?? v.Role ?? "");
  return id || email ? { id, email, displayName, role } : null;
}

function MixeLogo() {
  return (
    <div className="relative h-[34.83px] w-[111px] shrink-0">
      <div className="absolute left-0 top-[6.58px] h-[22.66px] w-[24.34px] rounded-[2.595px] border-[1.526px] border-[#040404]" />
      <div className="absolute left-[6.29px] top-[13.3px] h-[22.66px] w-[24.34px] rounded-[2.595px] border-[1.526px] border-[#040404]" />
      <span className="absolute left-[35.88px] top-[6.58px] whitespace-nowrap font-[family-name:var(--font-playfair-display)] text-[30.529px] font-normal italic leading-[normal] tracking-[0] text-[#000000]">
        mixe
        <span className="font-[family-name:var(--font-noto-sans)] font-medium not-italic">.</span>
      </span>
    </div>
  );
}

function useViewportWidth(fallback = 390) {
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const update = () => setWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return width;
}

export default function AuthPage() {
  const viewportWidth = useViewportWidth();
  const mobileScale = Math.min(viewportWidth / 390, 1);
  const [mode, setMode] = useState<"login" | "register">("register");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);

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
          if (result.ok) {
            setSession(result.data as AuthSession);
            setMessage({ tone: "ok", text: "Google sign-in complete." });
          } else {
            setMessage({ tone: "error", text: "Google code exchange failed." });
          }
        } catch (err) {
          setMessage({ tone: "error", text: `Network error: ${errorMessage(err)}` });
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
    } catch (err) {
      setMessage({ tone: "error", text: `Network/CORS error: ${errorMessage(err)}. Is the API running at ${API_BASE_URL}?` });
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run(mode === "login" ? "Logging in" : "Creating account", async () => {
      const path = mode === "login" ? "/api/v1/auth/login" : "/api/v1/auth/register";
      const body = mode === "login" ? { email, password, rememberMe: false } : { displayName, email, password };
      const result = await postJson<AuthSession>(path, body);
      if (result.ok && mode === "login") {
        const next = result.data as AuthSession;
        let user = next.user;
        if (!user) {
          const me = await getJson("/api/v1/auth/me", next.accessToken);
          user = toUser(me.data) ?? undefined;
        }
        setSession({ ...next, user });
        setMessage({ tone: "ok", text: "Logged in." });
        return;
      }
      if (result.ok) {
        setMessage({ tone: "ok", text: "Account created. Check your email to verify, then log in." });
        setMode("login");
        return;
      }
      setMessage({ tone: "error", text: authFailureMessage(result.status, mode) });
    });
  }

  async function handleForgotPassword() {
    if (!email) {
      setMessage({ tone: "error", text: "Enter your email address first." });
      return;
    }
    await run("Requesting password reset", async () => {
      const result = await postJson("/api/v1/auth/forgot-password", { email });
      setMessage({ tone: result.ok ? "ok" : "error", text: result.ok ? "Reset request accepted. Check your email." : `Request failed (${result.status}).` });
    });
  }

  const isRegister = mode === "register";

  return (
    <main className="min-h-full overflow-x-clip bg-white sm:bg-[#F8F7F5] sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-full w-full items-start justify-center sm:min-h-[calc(100vh-3rem)] sm:items-center">
        <div className="w-full bg-white sm:w-[624px] sm:max-w-full sm:overflow-hidden sm:rounded-[16px] sm:[box-shadow:-1px_1px_16.9px_1px_rgba(0,0,0,0.03)]">
          <div className="mx-auto w-[390px] px-[20px] pb-[40px] pt-[17.6px] max-sm:origin-top sm:w-auto sm:px-0 sm:pb-0 sm:pt-0" style={viewportWidth < 640 ? { zoom: mobileScale } : undefined}>
            <div className="flex w-full items-center justify-between sm:ml-[44px] sm:mt-[49px] sm:w-[536px]">
              <MixeLogo />
              <Link href="/" aria-label="Close" className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full border-[0.5px] border-[#76787C]">
                <img src="/assets/icons/auth/close-button.svg" alt="" className="h-[32px] w-[32px]" />
              </Link>
            </div>

            <div className="mt-[29px] flex w-full flex-col sm:ml-[44px] sm:w-[536px]">
              <span className="font-[family-name:var(--font-onest)] text-[12px] font-extralight uppercase leading-[36px] tracking-[1px] text-[#000000]">Start Free</span>
              <div className="mt-0 flex w-full flex-col gap-[26px]">
                <div className="flex w-full flex-col gap-[14px]">
                  <h1 className="w-full whitespace-nowrap font-[family-name:var(--font-instrument-serif)] text-[32px] font-normal leading-[1.1] tracking-[0] text-[#000000] sm:h-[51px] sm:text-[48px] sm:leading-[51px]">
                    {isRegister ? "Good style is just a good mix." : "Step back into your wardrobe."}
                  </h1>
                  <p className={`w-full font-[family-name:var(--font-onest)] text-[16px] font-normal tracking-[0] text-[#76787C] ${isRegister ? "leading-[26px] sm:h-[52px]" : "leading-[26px] sm:h-[26px]"}`}>
                    {isRegister
                      ? "Mix colours for your undertone, preview the fit on you, and walk out knowing it works."
                      : "Log in to pick up your saved looks, client previews and colour notes."}
                  </p>
                </div>

                <div className="flex w-full flex-col gap-[16px] sm:h-[63px] sm:flex-row sm:items-center sm:gap-[28px]">
                  <a href={`${API_BASE_URL}/api/v1/auth/google/login`} className="flex h-[63px] w-full items-center justify-center rounded-[10px] border-[0.5px] border-[#76787C] sm:w-[254px]">
                    <div className="flex items-center gap-[9px]">
                      <img src="/assets/icons/auth/google.svg" alt="" className="h-[24px] w-[24px]" />
                      <span className="font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[30px] text-[#2B2C31]">Continue with Google</span>
                    </div>
                  </a>
                  <button type="button" onClick={() => setMessage({ tone: "info", text: "Apple sign-in is not available yet." })} className="flex h-[63px] w-full cursor-pointer items-center justify-center rounded-[10px] border-[0.5px] border-[#76787C] bg-transparent sm:w-[254px]">
                    <div className="flex items-center gap-[9px]">
                      <img src="/assets/icons/auth/apple.svg" alt="" className="h-[24px] w-[24px]" />
                      <span className="font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[30px] text-[#2B2C31]">Continue with Apple</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div className={`flex w-full items-center gap-[15px] sm:ml-[46px] sm:w-[532.014px] ${isRegister ? "mt-[13px]" : "mt-[39px]"}`}>
              <div className="h-px w-[246.014px] max-w-full flex-1 bg-[#C3C8CB]" />
              <span className="font-[family-name:var(--font-onest)] text-[10px] font-normal leading-[26px] text-[#76787C]">or</span>
              <div className="h-px w-[246.014px] max-w-full flex-1 bg-[#C3C8CB]" />
            </div>

            <form className="w-full" onSubmit={handleSubmit}>
              {isRegister ? (
                <div className="sm:mt-0">
                  <div className="mt-0 flex w-full flex-col gap-[6px] sm:ml-[48px] sm:w-[537px]">
                    <label htmlFor="displayName" className="font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#000000]">Full Name</label>
                    <div className="flex h-[63px] w-full items-start rounded-[10px] border-[0.5px] border-[#76787C] px-[17px] pt-[17px]">
                      <input id="displayName" className="h-[30px] w-full max-w-[235px] bg-transparent font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#17181B] outline-none placeholder:text-[#76787C]" placeholder="Amara John" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required={isRegister} autoComplete="name" />
                    </div>
                  </div>
                  <div className="mt-[21px] flex w-full flex-col gap-[6px] sm:ml-[46px] sm:w-[537px]">
                    <label htmlFor="email" className="font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#000000]">Email Address</label>
                    <div className="flex h-[63px] w-full items-start rounded-[10px] border-[0.5px] border-[#76787C] px-[17px] pt-[17px]">
                      <input id="email" type="email" className="h-[30px] w-full max-w-[235px] bg-transparent font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#17181B] outline-none placeholder:text-[#76787C]" placeholder="amarajohn@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
                    </div>
                  </div>
                  <div className="mt-[21px] flex w-full flex-col gap-[6px] sm:ml-[48px] sm:w-[537px]">
                    <label htmlFor="password" className="font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#000000]">Password</label>
                    <div className="flex h-[63px] w-full items-start rounded-[10px] border-[0.5px] border-[#76787C] px-[17px] pt-[17px]">
                      <input id="password" type="password" className="h-[30px] w-full max-w-[235px] bg-transparent font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#17181B] outline-none placeholder:text-[#76787C]" placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete={isRegister ? "new-password" : "current-password"} />
                    </div>
                  </div>
                  <div className="mt-[39px] sm:ml-[48px] sm:w-[539px]">
                    <button type="submit" disabled={busy} className="flex h-[80px] w-full cursor-pointer items-start rounded-[10px] bg-[#2B2C31] pb-[23px] pl-[20px] pr-[29px] pt-[25px] disabled:opacity-60">
                      <div className="flex h-[32px] w-full max-w-[490px] items-center justify-between">
                        <span className="font-[family-name:var(--font-onest)] text-[16px] font-semibold leading-[30px] text-[#FFFFFF]">{busy ? "Please wait..." : "Create my account"}</span>
                        <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[32px] w-[32px]" />
                      </div>
                    </button>
                    <p className="mt-[30px] w-full font-[family-name:var(--font-onest)] text-[14px] leading-[30px] text-[#17181B] sm:ml-[157px] sm:w-[214px]">
                      <span className="font-normal">Already have an account? </span>
                      <button type="button" onClick={() => { setMode("login"); setMessage(null); }} className="cursor-pointer bg-transparent font-medium underline">Log in</button>
                    </p>
                    <p className="mt-[13px] w-full font-[family-name:var(--font-onest)] text-[14px] font-light leading-[30px] text-[#76787C] sm:-ml-[2px] sm:w-[537px]">
                      By continuing you agree to our considered approach to your data. We never sell it.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="sm:ml-[46px] sm:mt-[13px] sm:w-[539px]">
                  <div className="flex w-full flex-col gap-[21px]">
                    <div className="flex w-full flex-col gap-[6px]">
                      <label htmlFor="email" className="font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#000000]">Email Address</label>
                      <div className="flex h-[63px] w-full items-start rounded-[10px] border-[0.5px] border-[#76787C] px-[17px] pt-[17px]">
                        <input id="email" type="email" className="h-[30px] w-full max-w-[235px] bg-transparent font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#17181B] outline-none placeholder:text-[#76787C]" placeholder="amarajohn@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
                      </div>
                    </div>
                    <div className="flex w-full flex-col gap-[6px]">
                      <label htmlFor="password" className="font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#000000]">Password</label>
                      <div className="flex h-[63px] w-full items-start rounded-[10px] border-[0.5px] border-[#76787C] px-[17px] pt-[17px]">
                        <input id="password" type="password" className="h-[30px] w-full max-w-[235px] bg-transparent font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#17181B] outline-none placeholder:text-[#76787C]" placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
                      </div>
                      <div className="flex w-full justify-end">
                        <button type="button" onClick={handleForgotPassword} className="cursor-pointer bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[30px] text-[#76787C] underline">Forgot password?</button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-[30px] flex w-full flex-col gap-[30px]">
                    <button type="submit" disabled={busy} className="flex h-[80px] w-full cursor-pointer items-start rounded-[10px] bg-[#2B2C31] pb-[23px] pl-[20px] pr-[29px] pt-[25px] disabled:opacity-60">
                      <div className="flex h-[32px] w-full max-w-[490px] items-center justify-between">
                        <span className="font-[family-name:var(--font-onest)] text-[16px] font-semibold leading-[30px] text-[#FFFFFF]">{busy ? "Please wait..." : "Log In"}</span>
                        <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[32px] w-[32px]" />
                      </div>
                    </button>
                    <div className="flex w-full flex-col gap-[13px]">
                      <p className="w-full text-center font-[family-name:var(--font-onest)] text-[14px] leading-[30px] text-[#17181B]">
                        <span className="font-normal">Don&apos;t have an account? </span>
                        <button type="button" onClick={() => { setMode("register"); setMessage(null); }} className="cursor-pointer bg-transparent font-medium underline">Sign up</button>
                      </p>
                      <p className="w-full font-[family-name:var(--font-onest)] text-[14px] font-light leading-[30px] text-[#76787C]">
                        By continuing you agree to our considered approach to your data. We never sell it.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </form>

            {message && (
              <div className={`mt-5 w-full rounded-[10px] px-4 py-3 font-[family-name:var(--font-onest)] text-[13px] leading-[20px] sm:ml-[46px] sm:w-[539px] ${message.tone === "ok" ? "bg-[#E8F3EE] text-[#1F5A45]" : message.tone === "error" ? "bg-[#FDECEB] text-[#8A2F2A]" : "bg-[#F8F7F5] text-[#76787C]"}`}>
                {message.text}
              </div>
            )}

            {session?.user && (
              <p className="mt-3 font-[family-name:var(--font-onest)] text-[12px] leading-[20px] text-[#76787C] sm:ml-[46px]">Signed in as {session.user.displayName || session.user.email}</p>
            )}

            <div className="hidden sm:block sm:h-[49px]" />
          </div>
        </div>
      </div>
    </main>
  );
}
