"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { API_BASE_URL, getJson, postJson } from "@/lib/api";
import { AuthFormSkeleton, LogoLoader, MixeLogo } from "@/components/auth-loading";
import { AuthFeedback, FieldError } from "@/components/auth-feedback";
import { failureNotice, extractFieldErrors, invalidEmailNotice, isValidEmail, networkFailureNotice, passwordRuleError, type AuthNotice, type FieldErrors, type FieldName } from "@/lib/auth-feedback";

type AuthUser = { id: string; email: string; displayName: string; role: string; avatarUrl?: string | null };

type AuthSession = {
  accessToken: string;
  accessTokenExpiresAtUtc: string;
  refreshTokenExpiresAtUtc: string;
  user?: AuthUser;
};

const FORGOT_COOLDOWN_SECONDS = 60;
const FORGOT_KEY_PREFIX = "mixe:forgot:resendUntil:";

function forgotKey(email: string) {
  return `${FORGOT_KEY_PREFIX}${email.trim().toLowerCase()}`;
}

function remainingForgotSeconds(email: string) {
  if (typeof window === "undefined") return 0;
  try {
    const until = Number(window.localStorage.getItem(forgotKey(email)) ?? "0");
    return Math.max(0, Math.ceil((until - Date.now()) / 1000));
  } catch {
    return 0;
  }
}

function toUser(data: unknown): AuthUser | null {
  if (!data || typeof data !== "object") return null;
  const v = data as Record<string, unknown>;
  const id = String(v.id ?? v.Id ?? "");
  const email = String(v.email ?? v.Email ?? "");
  const displayName = String(v.displayName ?? v.name ?? v.Name ?? "");
  const role = String(v.role ?? v.Role ?? "");
  const rawAvatar = v.avatarUrl ?? v.AvatarUrl;
  const avatarUrl = typeof rawAvatar === "string" && rawAvatar.trim() ? rawAvatar.trim() : null;
  return id || email ? { id, email, displayName, role, avatarUrl } : null;
}

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [switched, setSwitched] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [exchangingCode, setExchangingCode] = useState(false);
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [forgotSeconds, setForgotSeconds] = useState(0);

  useEffect(() => {
    if (!isValidEmail(email)) return;
    const sync = () => setForgotSeconds(remainingForgotSeconds(email));
    const timeout = window.setTimeout(sync, 0);
    const id = window.setInterval(sync, 1000);
    return () => { window.clearTimeout(timeout); window.clearInterval(id); };
  }, [email]);

  const activeForgotSeconds = isValidEmail(email) ? forgotSeconds : 0;

  useEffect(() => {
    queueMicrotask(() => {
      const search = new URLSearchParams(window.location.search);
      const queryMode = search.get("mode");
      if (queryMode === "register" || queryMode === "login") setMode(queryMode);
      const queryEmail = search.get("email");
      if (queryEmail) setEmail(queryEmail);
      const verified = search.get("verified");
      if (verified === "1") {
        setMode("login");
        setNotice({
          tone: "success",
          title: "Email verified",
          detail: "Your account is ready. Log in to continue.",
        });
      }
      if (queryMode || queryEmail || verified) {
        window.history.replaceState({}, "", window.location.pathname);
      }
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const code = hash.get("code");
      const error = hash.get("error");
      if (error) {
        setNotice({
          tone: "error",
          title: "Google sign-in failed",
          detail: "We couldn't complete sign-in with Google. Please try again.",
        });
        window.history.replaceState({}, "", window.location.pathname);
        return;
      }
      if (!code) return;
      void (async () => {
        setBusy(true);
        setExchangingCode(true);
        setNotice({ tone: "info", title: "Exchanging Google sign-in code…" });
        try {
          const result = await postJson<AuthSession>("/api/v1/auth/google/exchange", { code });
          if (result.ok) {
            setSession(result.data as AuthSession);
            setNotice({ tone: "success", title: "Signed in with Google" });
          } else {
            setNotice(failureNotice(result.status, "google-exchange", result.data));
          }
        } catch (err) {
          setNotice(networkFailureNotice(err));
        } finally {
          setBusy(false);
          setExchangingCode(false);
          window.history.replaceState({}, "", window.location.pathname);
        }
      })();
    });
  }, []);

  async function run(title: string, fn: () => Promise<void>) {
    setBusy(true);
    setNotice({ tone: "info", title });
    try {
      await fn();
    } catch (err) {
      setNotice(networkFailureNotice(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateFields();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setNotice(null);
      return;
    }
    await run(mode === "login" ? "Logging in…" : "Creating account…", async () => {
      const path = mode === "login" ? "/api/v1/auth/login" : "/api/v1/auth/register";
      const body = mode === "login"
        ? { email: email.trim(), password, rememberMe }
        : { firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim(), password };
      const result = await postJson<AuthSession>(path, body);
      if (result.ok && mode === "login") {
        const next = result.data as AuthSession;
        let user = next.user;
        if (!user) {
          const me = await getJson("/api/v1/auth/me", next.accessToken);
          user = toUser(me.data) ?? undefined;
        }
        setSession({ ...next, user });
        setNotice({ tone: "success", title: "Logged in", detail: "Welcome back to Mixe." });
        return;
      }
      if (result.ok) {
        router.push(`/verify-email?email=${encodeURIComponent(email.trim())}`);
        return;
      }
      const serverFieldErrors = extractFieldErrors(result.data);
      setFieldErrors(serverFieldErrors);
      if (Object.keys(serverFieldErrors).length === 0) {
        setNotice(failureNotice(result.status, mode, result.data));
      } else {
        setNotice(null);
      }
    });
  }

  async function handleForgotPassword() {
    if (!isValidEmail(email)) {
      setFieldErrors({ email: invalidEmailNotice().detail });
      setNotice(null);
      return;
    }
    if (activeForgotSeconds > 0) return;
    setFieldErrors({});
    await run("Sending reset link…", async () => {
      const result = await postJson("/api/v1/auth/forgot-password", { email: email.trim() });
      if (result.ok) {
        const until = new Date().getTime() + FORGOT_COOLDOWN_SECONDS * 1000;
        try { window.localStorage.setItem(forgotKey(email), String(until)); } catch {}
        setForgotSeconds(FORGOT_COOLDOWN_SECONDS);
        setNotice({ tone: "success", title: "Reset link sent", detail: "Check your email for the password reset link." });
      } else {
        const serverFieldErrors = extractFieldErrors(result.data);
        setFieldErrors(serverFieldErrors);
        if (Object.keys(serverFieldErrors).length === 0) {
          setNotice(failureNotice(result.status, "forgot-password", result.data));
        } else {
          setNotice(null);
        }
      }
    });
  }

  const isRegister = mode === "register";

  function changeMode(next: "login" | "register") {
    setMode(next);
    setSwitched(true);
    setNotice(null);
    setFieldErrors({});
  }

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function validateFields(): FieldErrors {
    const errors: FieldErrors = {};
    if (isRegister) {
      if (!firstName.trim()) errors.firstName = "Enter your first name.";
      if (!lastName.trim()) errors.lastName = "Enter your last name.";
    }
    if (!isValidEmail(email)) errors.email = invalidEmailNotice().detail;
    if (!password) errors.password = "Enter your password.";
    else if (isRegister) {
      const passwordError = passwordRuleError(password);
      if (passwordError) errors.password = passwordError;
    }
    return errors;
  }

  return (
    <main className="min-h-screen overflow-x-clip bg-white sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-screen w-full items-start justify-center sm:min-h-[calc(100vh-3rem)] sm:items-center">
        <div className="w-full bg-white sm:w-[624px] sm:max-w-full sm:overflow-hidden sm:rounded-[16px] sm:[box-shadow:-1px_1px_16.9px_1px_rgba(0,0,0,0.03)]">
          <div className="mx-auto w-full max-w-[390px] px-[14px] pb-[28px] pt-[14px] sm:w-auto sm:max-w-none sm:px-0 sm:pb-0 sm:pt-0">
            <div className="ux-enter flex w-full items-center justify-between sm:ml-[44px] sm:mt-[49px] sm:w-[536px]">
              <div className="origin-top-left scale-[0.75] sm:scale-100"><MixeLogo /></div>
              <Link href="/" aria-label="Close" className="ux-press flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full border-[0.5px] border-[#76787C] hover:border-[#17181B] hover:shadow-[0_2px_10px_rgba(0,0,0,0.06)] sm:h-[48px] sm:w-[48px]">
                <img src="/assets/icons/auth/close-button.svg" alt="" className="h-[24px] w-[24px] sm:h-[32px] sm:w-[32px]" />
              </Link>
            </div>

            <div className="ux-enter flex w-full flex-col sm:ml-[44px] sm:mt-[29px] sm:w-[536px]" style={{ animationDelay: "45ms" }}>
              <span className="font-[family-name:var(--font-onest)] text-[10px] font-extralight uppercase leading-[26px] tracking-[1px] text-[#000000] sm:text-[12px] sm:leading-[36px]">Start Free</span>
              <div className="mt-0 flex w-full flex-col gap-[18px] sm:gap-[26px]">
                <div key={mode} className={`${switched ? "ux-mode" : "ux-enter"} flex w-full flex-col gap-[10px] sm:gap-[14px]`}>
                  <h1 className="w-full font-[family-name:var(--font-instrument-serif)] text-[24px] font-normal leading-[1.15] tracking-[0] text-[#000000] sm:h-[51px] sm:whitespace-nowrap sm:text-[48px] sm:leading-[51px]">
                    {isRegister ? "Good style is just a good mix." : "Step back into your wardrobe."}
                  </h1>
                  <p className={`w-full font-[family-name:var(--font-onest)] text-[12px] font-normal tracking-[0] text-[#76787C] sm:text-[16px] ${isRegister ? "leading-[20px] sm:h-[52px] sm:leading-[26px]" : "leading-[20px] sm:h-[26px] sm:leading-[26px]"}`}>
                    {isRegister
                      ? "Mix colours for your undertone, preview the fit on you, and walk out knowing it works."
                      : "Log in to pick up your saved looks, client previews and colour notes."}
                  </p>
                </div>

                <div className="ux-enter flex w-full flex-col gap-[11px] sm:h-[63px] sm:flex-row sm:items-center sm:gap-[28px]" style={{ animationDelay: "90ms" }}>
                  <a href={`${API_BASE_URL}/api/v1/auth/google/login`} className="ux-press flex h-[46px] w-full items-center justify-center rounded-[8px] border-[0.5px] border-[#76787C] hover:border-[#17181B] hover:shadow-[0_2px_10px_rgba(0,0,0,0.06)] sm:h-[63px] sm:w-[254px] sm:rounded-[10px]">
                    <div className="flex items-center gap-[7px] sm:gap-[9px]">
                      <img src="/assets/icons/auth/google.svg" alt="" className="h-[18px] w-[18px] sm:h-[24px] sm:w-[24px]" />
                      <span className="font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#2B2C31] sm:text-[16px] sm:leading-[30px]">Continue with Google</span>
                    </div>
                  </a>
                  <button type="button" onClick={() => setNotice({ tone: "info", title: "Apple sign-in isn't available yet", detail: "Use email or Google to continue." })} className="ux-press flex h-[46px] w-full cursor-pointer items-center justify-center rounded-[8px] border-[0.5px] border-[#76787C] bg-transparent hover:border-[#17181B] hover:shadow-[0_2px_10px_rgba(0,0,0,0.06)] sm:h-[63px] sm:w-[254px] sm:rounded-[10px]">
                    <div className="flex items-center gap-[7px] sm:gap-[9px]">
                      <img src="/assets/icons/auth/apple.svg" alt="" className="h-[18px] w-[18px] sm:h-[24px] sm:w-[24px]" />
                      <span className="font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#2B2C31] sm:text-[16px] sm:leading-[30px]">Continue with Apple</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div className={`ux-enter flex w-full items-center gap-[11px] sm:ml-[46px] sm:w-[532.014px] sm:gap-[15px] ${isRegister ? "mt-[9px] sm:mt-[13px]" : "mt-[27px] sm:mt-[39px]"}`} style={{ animationDelay: "135ms" }}>
              <div className="h-px w-[246.014px] max-w-full flex-1 bg-[#C3C8CB]" />
              <span className="font-[family-name:var(--font-onest)] text-[9px] font-normal leading-[18px] text-[#76787C] sm:text-[10px] sm:leading-[26px]">or</span>
              <div className="h-px w-[246.014px] max-w-full flex-1 bg-[#C3C8CB]" />
            </div>

            {exchangingCode ? (
              <div className="ux-fade w-full sm:ml-[46px] sm:w-[539px]">
                <AuthFormSkeleton fields={2} />
              </div>
            ) : (
            <form key={mode} noValidate className={`${switched ? "ux-mode" : "ux-enter"} w-full`} style={switched ? undefined : { animationDelay: "180ms" }} onSubmit={handleSubmit}>
              {isRegister ? (
                <div className="sm:mt-0">
                  <div className="mt-0 flex w-full flex-col gap-[15px] sm:ml-[48px] sm:w-[537px] sm:flex-row sm:gap-[16px]">
                    <div className="group/field flex flex-1 flex-col gap-[4px] sm:gap-[6px]">
                      <label htmlFor="firstName" className="ux-field-label font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] text-[#000000] sm:text-[14px] sm:leading-[30px]">First Name</label>
                      <div className={`ux-field flex h-[46px] w-full items-center rounded-[8px] border-[0.5px] border-[#76787C] px-[13px] sm:h-[63px] sm:rounded-[10px] sm:px-[17px] ${fieldErrors.firstName ? "ux-field-error" : ""}`}>
                        <input id="firstName" aria-invalid={Boolean(fieldErrors.firstName)} aria-describedby={fieldErrors.firstName ? "firstName-error" : undefined} className="h-full w-full min-w-0 bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#17181B] outline-none placeholder:text-[#76787C] sm:text-[14px] sm:leading-[30px]" placeholder="Amara" value={firstName} onChange={(e) => { setFirstName(e.target.value); clearFieldError("firstName"); }} required={isRegister} autoComplete="given-name" maxLength={100} />
                      </div>
                      <FieldError id="firstName-error" message={fieldErrors.firstName} />
                    </div>
                    <div className="group/field flex flex-1 flex-col gap-[4px] sm:gap-[6px]">
                      <label htmlFor="lastName" className="ux-field-label font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] text-[#000000] sm:text-[14px] sm:leading-[30px]">Last Name</label>
                      <div className={`ux-field flex h-[46px] w-full items-center rounded-[8px] border-[0.5px] border-[#76787C] px-[13px] sm:h-[63px] sm:rounded-[10px] sm:px-[17px] ${fieldErrors.lastName ? "ux-field-error" : ""}`}>
                        <input id="lastName" aria-invalid={Boolean(fieldErrors.lastName)} aria-describedby={fieldErrors.lastName ? "lastName-error" : undefined} className="h-full w-full min-w-0 bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#17181B] outline-none placeholder:text-[#76787C] sm:text-[14px] sm:leading-[30px]" placeholder="John" value={lastName} onChange={(e) => { setLastName(e.target.value); clearFieldError("lastName"); }} required={isRegister} autoComplete="family-name" maxLength={100} />
                      </div>
                      <FieldError id="lastName-error" message={fieldErrors.lastName} />
                    </div>
                  </div>
                  <div className="group/field mt-[15px] flex w-full flex-col gap-[4px] sm:mt-[21px] sm:gap-[6px] sm:ml-[46px] sm:w-[537px]">
                    <label htmlFor="email" className="ux-field-label font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] text-[#000000] sm:text-[14px] sm:leading-[30px]">Email Address</label>
                    <div className={`ux-field flex h-[46px] w-full items-center rounded-[8px] border-[0.5px] border-[#76787C] px-[13px] sm:h-[63px] sm:rounded-[10px] sm:px-[17px] ${fieldErrors.email ? "ux-field-error" : ""}`}>
                      <input id="email" type="email" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "email-error" : undefined} className="h-full w-full min-w-0 bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#17181B] outline-none placeholder:text-[#76787C] sm:text-[14px] sm:leading-[30px]" placeholder="amarajohn@gmail.com" value={email} onChange={(e) => { setEmail(e.target.value); clearFieldError("email"); }} required autoComplete="email" />
                    </div>
                    <FieldError id="email-error" message={fieldErrors.email} />
                  </div>
                  <div className="group/field mt-[15px] flex w-full flex-col gap-[4px] sm:mt-[21px] sm:gap-[6px] sm:ml-[48px] sm:w-[537px]">
                    <label htmlFor="password" className="ux-field-label font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] text-[#000000] sm:text-[14px] sm:leading-[30px]">Password</label>
                    <div className={`ux-field flex h-[46px] w-full items-center rounded-[8px] border-[0.5px] border-[#76787C] px-[13px] sm:h-[63px] sm:rounded-[10px] sm:px-[17px] ${fieldErrors.password ? "ux-field-error" : ""}`}>
                      <input id="password" type={showPassword ? "text" : "password"} aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? "password-error" : undefined} className="h-full w-full min-w-0 bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#17181B] outline-none placeholder:text-[#76787C] sm:text-[14px] sm:leading-[30px]" placeholder="At least 8 characters" value={password} onChange={(e) => { setPassword(e.target.value); clearFieldError("password"); }} required autoComplete={isRegister ? "new-password" : "current-password"} />
                      <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="ux-press ml-auto flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:h-[32px] sm:w-[32px]">
                        <img src={showPassword ? "/assets/icons/auth/visible-off.svg" : "/assets/icons/auth/visible.svg"} alt="" className="h-[16px] w-[16px] sm:h-[19px] sm:w-[19px]" />
                      </button>
                    </div>
                    <FieldError id="password-error" message={fieldErrors.password} />
                  </div>
                  <div className="mt-[26px] sm:ml-[48px] sm:mt-[39px] sm:w-[539px]">
                    <button type="submit" disabled={busy} className="ux-press group flex h-[58px] w-full cursor-pointer items-center rounded-[8px] bg-[#2B2C31] px-[14px] hover:bg-[#17181B] hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] disabled:opacity-60 hover:-translate-y-px sm:h-[80px] sm:items-start sm:rounded-[10px] sm:pb-[23px] sm:pl-[20px] sm:pr-[29px] sm:pt-[25px]">
                      <div className="flex h-[24px] w-full max-w-[490px] items-center justify-between sm:h-[32px]">
                        <span key={busy ? "busy" : "idle"} className="ux-fade font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[22px] text-[#FFFFFF] sm:text-[16px] sm:leading-[30px]">{busy ? "Please wait..." : "Create my account"}</span>
                        <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[24px] w-[24px] transition-transform duration-200 group-hover:translate-x-[3px] sm:h-[32px] sm:w-[32px]" />
                      </div>
                    </button>
                    <p className="mt-[20px] w-full font-[family-name:var(--font-onest)] text-[12px] leading-[20px] text-[#17181B] sm:ml-[157px] sm:mt-[30px] sm:w-[214px] sm:text-[14px] sm:leading-[30px]">
                      <span className="font-normal">Already have an account? </span>
                      <button type="button" onClick={() => changeMode("login")} className="cursor-pointer bg-transparent font-medium underline transition-colors hover:text-[#5F6368]">Log in</button>
                    </p>
                    <p className="mt-[9px] w-full font-[family-name:var(--font-onest)] text-[12px] font-light leading-[20px] text-[#76787C] sm:-ml-[2px] sm:mt-[13px] sm:w-[537px] sm:text-[14px] sm:leading-[30px]">
                      By continuing you agree to our considered approach to your data. We never sell it.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="sm:ml-[46px] sm:mt-[13px] sm:w-[539px]">
                  <div className="flex w-full flex-col gap-[15px] sm:gap-[21px]">
                    <div className="group/field flex w-full flex-col gap-[4px] sm:gap-[6px]">
                      <label htmlFor="email" className="ux-field-label font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] text-[#000000] sm:text-[14px] sm:leading-[30px]">Email Address</label>
                      <div className={`ux-field flex h-[46px] w-full items-center rounded-[8px] border-[0.5px] border-[#76787C] px-[13px] sm:h-[63px] sm:rounded-[10px] sm:px-[17px] ${fieldErrors.email ? "ux-field-error" : ""}`}>
                        <input id="email" type="email" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "email-error" : undefined} className="h-full w-full min-w-0 bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#17181B] outline-none placeholder:text-[#76787C] sm:text-[14px] sm:leading-[30px]" placeholder="amarajohn@gmail.com" value={email} onChange={(e) => { setEmail(e.target.value); clearFieldError("email"); }} required autoComplete="email" />
                      </div>
                      <FieldError id="email-error" message={fieldErrors.email} />
                    </div>
                    <div className="group/field flex w-full flex-col gap-[4px] sm:gap-[6px]">
                      <label htmlFor="password" className="ux-field-label font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] text-[#000000] sm:text-[14px] sm:leading-[30px]">Password</label>
                      <div className={`ux-field flex h-[46px] w-full items-center rounded-[8px] border-[0.5px] border-[#76787C] px-[13px] sm:h-[63px] sm:rounded-[10px] sm:px-[17px] ${fieldErrors.password ? "ux-field-error" : ""}`}>
                        <input id="password" type={showPassword ? "text" : "password"} aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? "password-error" : undefined} className="h-full w-full min-w-0 bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#17181B] outline-none placeholder:text-[#76787C] sm:text-[14px] sm:leading-[30px]" placeholder="At least 8 characters" value={password} onChange={(e) => { setPassword(e.target.value); clearFieldError("password"); }} required autoComplete="current-password" />
                        <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="ux-press ml-auto flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:h-[32px] sm:w-[32px]">
                          <img src={showPassword ? "/assets/icons/auth/visible-off.svg" : "/assets/icons/auth/visible.svg"} alt="" className="h-[16px] w-[16px] sm:h-[19px] sm:w-[19px]" />
                        </button>
                      </div>
                      <FieldError id="password-error" message={fieldErrors.password} />
                      <div className="flex w-full items-center justify-between gap-4">
                        <label className="flex cursor-pointer items-center gap-[8px] font-[family-name:var(--font-onest)] text-[11px] font-normal leading-[22px] text-[#76787C] sm:text-[12px] sm:leading-[30px]">
                          <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="h-[14px] w-[14px] cursor-pointer accent-[#2B2C31] sm:h-[16px] sm:w-[16px]" />
                          <span>Remember me</span>
                        </label>
                        <button type="button" onClick={handleForgotPassword} disabled={busy || activeForgotSeconds > 0} className="cursor-pointer bg-transparent font-[family-name:var(--font-onest)] text-[11px] font-normal leading-[22px] text-[#76787C] underline transition-colors hover:text-[#17181B] disabled:cursor-not-allowed disabled:opacity-60 sm:text-[12px] sm:leading-[30px]">{activeForgotSeconds > 0 ? `Resend in ${String(Math.floor(activeForgotSeconds / 60)).padStart(2, "0")}:${String(activeForgotSeconds % 60).padStart(2, "0")}` : "Forgot password?"}</button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-[20px] flex w-full flex-col gap-[20px] sm:mt-[30px] sm:gap-[30px]">
                    <button type="submit" disabled={busy} className="ux-press group flex h-[58px] w-full cursor-pointer items-center rounded-[8px] bg-[#2B2C31] px-[14px] hover:bg-[#17181B] hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] disabled:opacity-60 hover:-translate-y-px sm:h-[80px] sm:items-start sm:rounded-[10px] sm:pb-[23px] sm:pl-[20px] sm:pr-[29px] sm:pt-[25px]">
                      <div className="flex h-[24px] w-full max-w-[490px] items-center justify-between sm:h-[32px]">
                        <span key={busy ? "busy" : "idle"} className="ux-fade font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[22px] text-[#FFFFFF] sm:text-[16px] sm:leading-[30px]">{busy ? "Please wait..." : "Log In"}</span>
                        <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[24px] w-[24px] transition-transform duration-200 group-hover:translate-x-[3px] sm:h-[32px] sm:w-[32px]" />
                      </div>
                    </button>
                    <div className="flex w-full flex-col gap-[9px] sm:gap-[13px]">
                      <p className="w-full text-center font-[family-name:var(--font-onest)] text-[12px] leading-[20px] text-[#17181B] sm:text-[14px] sm:leading-[30px]">
                        <span className="font-normal">Don&apos;t have an account? </span>
                        <button type="button" onClick={() => changeMode("register")} className="cursor-pointer bg-transparent font-medium underline transition-colors hover:text-[#5F6368]">Sign up</button>
                      </p>
                      <p className="w-full font-[family-name:var(--font-onest)] text-[12px] font-light leading-[20px] text-[#76787C] sm:text-[14px] sm:leading-[30px]">
                        By continuing you agree to our considered approach to your data. We never sell it.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </form>
            )}

            {notice && busy && notice.tone === "info" ? (
              <div key={`load-${notice.title}`} className="ux-fade mt-3 w-full rounded-[8px] bg-[#F8F7F5] px-3 py-2 sm:ml-[46px] sm:mt-5 sm:w-[539px] sm:rounded-[10px] sm:px-4 sm:py-3">
                <LogoLoader label={notice.title} />
              </div>
            ) : notice ? (
              <AuthFeedback notice={notice} className="mt-3 w-full sm:ml-[46px] sm:mt-5 sm:w-[539px]" />
            ) : null}

            {session?.user && (
              <div className="ux-mode mt-3 flex items-center gap-[10px] sm:ml-[46px]">
                {session.user.avatarUrl ? (
                  <img
                    src={session.user.avatarUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-[28px] w-[28px] shrink-0 rounded-full border-[0.5px] border-[#C3C8CB] object-cover"
                  />
                ) : null}
                <p className="font-[family-name:var(--font-onest)] text-[12px] leading-[20px] text-[#76787C]">Signed in as {session.user.displayName || session.user.email}</p>
              </div>
            )}

            <div className="hidden sm:block sm:h-[49px]" />
          </div>
        </div>
      </div>
    </main>
  );
}
