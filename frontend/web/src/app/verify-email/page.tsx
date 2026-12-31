"use client";

import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { postJson } from "@/lib/api";
import { AuthFormSkeleton, LogoLoader, MixeLogo } from "@/components/auth-loading";
import { AuthFeedback, FieldError } from "@/components/auth-feedback";
import { extractFieldErrors, failureNotice, invalidEmailNotice, isValidEmail, networkFailureNotice, type AuthNotice, type FieldErrors, type FieldName } from "@/lib/auth-feedback";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;
const RESEND_KEY_PREFIX = "mixe:verify:resendUntil:";

function resendKey(email: string) {
  return `${RESEND_KEY_PREFIX}${email.trim().toLowerCase()}`;
}

function remainingResendSeconds(email: string) {
  if (typeof window === "undefined") return 0;
  try {
    const until = Number(window.localStorage.getItem(resendKey(email)) ?? "0");
    return Math.max(0, Math.ceil((until - Date.now()) / 1000));
  } catch {
    return 0;
  }
}

export default function VerifyEmailPage() {
  const [email, setEmail] = useState("");
  const [emailFromLink, setEmailFromLink] = useState(false);
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [busy, setBusy] = useState(false);
  const [linkMode, setLinkMode] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    queueMicrotask(() => {
      const search = new URLSearchParams(window.location.search);
      const status = search.get("status");
      const queryEmail = search.get("email");
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const hashEmail = hash.get("email");
      const token = hash.get("token");

      const fromEmail = hashEmail || queryEmail;
      if (fromEmail) {
        setEmail(fromEmail);
        setEmailFromLink(true);
      }

      window.history.replaceState({}, "", window.location.pathname);

      if (status === "verified") {
        setNotice({ tone: "success", title: "Email verified", detail: "You can log in now." });
        return;
      }
      if (status === "invalid") {
        setNotice({
          tone: "error",
          title: "Verification link is invalid",
          detail: "The link may have expired or been used already. Enter the 6-digit code below or request a new one.",
        });
        return;
      }

      if (!hashEmail || !token) {
        return;
      }

      setLinkMode(true);
      setNotice({ tone: "info", title: "Verifying your email…" });

      void (async () => {
        try {
          const result = await postJson("/api/v1/auth/verify-email", { email: hashEmail, token });
          setNotice(
            result.ok
              ? { tone: "success", title: "Email verified", detail: "You can log in now." }
              : failureNotice(result.status, "verify-link", result.data),
          );
        } catch (err) {
          setNotice(networkFailureNotice(err));
        } finally {
          setLinkMode(false);
        }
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

  useEffect(() => {
    if (!isValidEmail(email)) return;
    const sync = () => setResendSeconds(remainingResendSeconds(email));
    const timeout = window.setTimeout(sync, 0);
    const id = window.setInterval(sync, 1000);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(id);
    };
  }, [email]);

  const activeResendSeconds = isValidEmail(email) ? resendSeconds : 0;

  useEffect(() => {
    if (emailFromLink && !linkMode) {
      inputsRef.current[0]?.focus();
    }
  }, [emailFromLink, linkMode]);

  const codeValue = code.join("");
  const canSubmit = isValidEmail(email) && /^\d{6}$/.test(codeValue) && !busy && !linkMode;
  const emailDisplay = email.trim() || "your email";
  const ok = notice?.tone === "success";
  const loginHref = `/auth?mode=login${ok ? "&verified=1" : ""}&email=${encodeURIComponent(email.trim())}`;

  function focusIndex(index: number) {
    inputsRef.current[index]?.focus();
  }

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    if (notice?.tone === "error") {
      setNotice(null);
    }
  }

  function handleCodeChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[index] = digit;
    setCode(next);
    if (digit && index < CODE_LENGTH - 1) {
      focusIndex(index + 1);
    }
  }

  function handleCodeKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      focusIndex(index - 1);
    }
    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusIndex(index - 1);
    }
    if (event.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      event.preventDefault();
      focusIndex(index + 1);
    }
  }

  function handleCodePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, CODE_LENGTH);
    if (!pasted) {
      return;
    }
    event.preventDefault();
    const next = Array(CODE_LENGTH).fill("");
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setCode(next);
    focusIndex(Math.min(pasted.length, CODE_LENGTH - 1));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const errors: FieldErrors = {};
    if (!isValidEmail(email)) errors.email = invalidEmailNotice().detail;
    if (!/^\d{6}$/.test(codeValue)) errors.code = "Enter the 6-digit code from your inbox.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setNotice(null);
      return;
    }

    setBusy(true);
    setNotice({ tone: "info", title: "Verifying your code…" });
    try {
      const result = await postJson("/api/v1/auth/verify-email-otp", { email: email.trim(), code: codeValue });
      if (result.ok) {
        setNotice({ tone: "success", title: "Email verified", detail: "You can log in now." });
        setFieldErrors({});
      } else {
        const serverFieldErrors = extractFieldErrors(result.data);
        setFieldErrors(serverFieldErrors);
        setNotice(Object.keys(serverFieldErrors).length === 0 ? failureNotice(result.status, "verify-otp", result.data) : null);
      }
    } catch (err) {
      setNotice(networkFailureNotice(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    if (!isValidEmail(email)) {
      setFieldErrors({ email: invalidEmailNotice().detail });
      setNotice(null);
      return;
    }
    if (busy || activeResendSeconds > 0) {
      return;
    }

    setBusy(true);
    setNotice({ tone: "info", title: "Sending a new code…" });
    try {
      const result = await postJson("/api/v1/auth/resend-verification", { email: email.trim() });
      if (result.ok) {
        const until = new Date().getTime() + RESEND_COOLDOWN_SECONDS * 1000;
        try { window.localStorage.setItem(resendKey(email), String(until)); } catch {}
        setResendSeconds(RESEND_COOLDOWN_SECONDS);
        setNotice({ tone: "success", title: "New code sent", detail: "Check your inbox for the verification code." });
        setFieldErrors({});
        setCode(Array(CODE_LENGTH).fill(""));
        focusIndex(0);
      } else {
        const serverFieldErrors = extractFieldErrors(result.data);
        setFieldErrors(serverFieldErrors);
        setNotice(Object.keys(serverFieldErrors).length === 0 ? failureNotice(result.status, "resend-verification", result.data) : null);
      }
    } catch (err) {
      setNotice(networkFailureNotice(err));
    } finally {
      setBusy(false);
    }
  }

  const resendLabel = activeResendSeconds > 0
    ? `Resend code in ${String(Math.floor(activeResendSeconds / 60)).padStart(2, "0")}:${String(activeResendSeconds % 60).padStart(2, "0")}`
    : "Resend code";

  return (
    <main className="min-h-screen overflow-x-clip bg-white sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-screen w-full items-start justify-center sm:min-h-[calc(100vh-3rem)] sm:items-center">
        <div className="w-full bg-white sm:w-[624px] sm:max-w-full sm:overflow-hidden sm:rounded-[16px] sm:shadow-[-1px_1px_16.9px_1px_rgba(0,0,0,0.03)]">
          <div className="mx-auto w-full max-w-[390px] bg-white px-[14px] pb-[28px] pt-[14px] sm:w-auto sm:max-w-none sm:px-[44px] sm:pb-[49px] sm:pt-[49px]">
            <div className="flex items-center justify-between gap-4">
              <div className="origin-top-left scale-[0.75] sm:scale-100"><MixeLogo /></div>
              <Link
                href={loginHref}
                aria-label="Close and return to sign in"
                className="ux-press flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full border-[0.5px] border-[#76787C] transition-colors hover:border-[#17181B] hover:shadow-[0_2px_10px_rgba(0,0,0,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:h-[48px] sm:w-[48px]"
              >
                <img src="/assets/icons/auth/close-button.svg" alt="" className="h-[24px] w-[24px] sm:h-[32px] sm:w-[32px]" />
              </Link>
            </div>

            <div className="ux-enter mt-[22px] max-w-[460px] sm:mt-[32px]" style={{ animationDelay: "45ms" }}>
              <p className="font-[family-name:var(--font-onest)] text-[10px] font-light uppercase leading-[16px] tracking-[1px] text-[#17181B] sm:text-[12px] sm:leading-[20px]">
                One last step
              </p>
              <h1 className="mt-[8px] font-[family-name:var(--font-instrument-serif)] text-[28px] font-normal leading-[1.06] tracking-[-0.02em] text-[#17181B] sm:mt-[10px] sm:text-[48px] sm:leading-[0.98]">
                Verify your email
              </h1>
              <p className="mt-[12px] font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#5F6368] sm:mt-[16px] sm:text-[16px] sm:leading-[28px]">
                {ok === true ? (
                  <>
                    <span className="font-medium text-[#17181B]">{emailDisplay}</span> is verified. Continue to log in to your Mixe account.
                  </>
                ) : emailFromLink ? (
                  <>
                    We sent a 6-digit code to <span className="font-medium text-[#17181B]">{emailDisplay}</span>. Enter it below to confirm your account.
                  </>
                ) : (
                  "Enter the email you signed up with and the 6-digit code from your verification message."
                )}
              </p>
            </div>

            {linkMode ? (
              <div className="mt-[20px] sm:mt-[28px]">
                <AuthFormSkeleton fields={1} code />
              </div>
            ) : (
            <form className="ux-enter mt-[20px] sm:mt-[28px]" style={{ animationDelay: "90ms" }} onSubmit={handleSubmit} noValidate>
              <div className="flex flex-col gap-[14px] sm:gap-[20px]">
                <div className="group/field flex flex-col gap-[5px] sm:gap-[6px]">
                  <div className="flex items-center justify-between gap-4">
                    <label htmlFor="email" className="ux-field-label font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#17181B] sm:text-[14px] sm:leading-[24px]">
                      Email address
                    </label>
                    {emailFromLink ? (
                      <span className="font-[family-name:var(--font-onest)] text-[10px] leading-[16px] text-[#76787C] sm:text-[12px] sm:leading-[20px]">
                        From your sign-up
                      </span>
                    ) : null}
                  </div>
                  <div className={`ux-field flex h-[46px] w-full items-center rounded-[8px] border-[0.5px] border-[#76787C] bg-white px-[13px] sm:h-[63px] sm:rounded-[10px] sm:px-[17px] ${fieldErrors.email ? "ux-field-error" : ""}`}>
                    <input
                      id="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        clearFieldError("email");
                      }}
                      placeholder="amarajohn@gmail.com"
                      className="h-[22px] w-full bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#17181B] outline-none placeholder:text-[#8A8D91] sm:h-[30px] sm:text-[14px] sm:leading-[30px]"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? "email-error" : "verify-status"}
                    />
                  </div>
                  <FieldError id="email-error" message={fieldErrors.email} />
                </div>

                <div className="group/field">
                  <div className="flex items-end justify-between gap-4">
                    <label className="ux-field-label block font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#17181B] sm:text-[14px] sm:leading-[24px]" htmlFor="verification-code-0">
                      Verification code
                    </label>
                    <span className="font-[family-name:var(--font-onest)] text-[10px] leading-[16px] text-[#76787C] sm:text-[12px] sm:leading-[20px]">
                      6 digits
                    </span>
                  </div>
                  <div className={`mt-[6px] grid grid-cols-6 gap-[6px] sm:mt-[8px] sm:gap-[12px] ${fieldErrors.code ? "ux-code-error" : ""}`}>
                    {code.map((digit, index) => {
                      const isFilled = digit.length > 0;
                      return (
                        <input
                          key={index}
                          ref={(node) => {
                            inputsRef.current[index] = node;
                          }}
                          id={index === 0 ? "verification-code-0" : undefined}
                          inputMode="numeric"
                          autoComplete={index === 0 ? "one-time-code" : "off"}
                          pattern="[0-9]*"
                          maxLength={1}
                          value={digit}
                          onChange={(event) => {
                            handleCodeChange(index, event.target.value);
                            clearFieldError("code");
                          }}
                          onKeyDown={(event) => handleCodeKeyDown(index, event)}
                          onPaste={(event) => {
                            handleCodePaste(event);
                            clearFieldError("code");
                          }}
                          disabled={linkMode || ok === true}
                          className={`h-[44px] w-full rounded-[8px] border bg-white text-center font-[family-name:var(--font-onest)] text-[17px] font-medium leading-none text-[#17181B] outline-none transition-colors duration-150 focus:border-[#17181B] focus-visible:ring-2 focus-visible:ring-[#2B2C31]/10 disabled:cursor-not-allowed disabled:bg-[#FAFAF9] disabled:text-[#76787C] sm:h-[74px] sm:rounded-[10px] sm:text-[24px] ${isFilled ? "ux-pop border-[#17181B]" : "border-[#9A9DA2]"}`}
                          aria-label={`Digit ${index + 1} of 6`}
                          aria-invalid={Boolean(fieldErrors.code)}
                          aria-describedby={fieldErrors.code ? "code-error" : "verify-status"}
                        />
                      );
                    })}
                  </div>
                  <FieldError id="code-error" message={fieldErrors.code} />
                </div>
              </div>

              <div className="mt-[12px] flex items-start justify-between gap-4 sm:mt-[16px]">
                <p className="font-[family-name:var(--font-onest)] text-[12px] font-light leading-[20px] tracking-[0] text-[#5F6368] sm:text-[14px] sm:leading-[24px]">
                  Didn&apos;t receive a code?
                </p>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={busy || linkMode || ok === true || !email.trim() || activeResendSeconds > 0}
                  className="ux-press shrink-0 text-right font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#17181B] underline decoration-[#C8CACC] underline-offset-4 transition-colors hover:decoration-[#17181B] disabled:cursor-not-allowed disabled:text-[#8A8D91] disabled:no-underline disabled:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:text-[14px] sm:leading-[24px]"
                >
                  {resendSeconds > 0 ? (
                    <span aria-live="polite">
                      Resend in <span className="font-semibold tabular-nums">{String(Math.floor(resendSeconds / 60)).padStart(2, "0")}:{String(resendSeconds % 60).padStart(2, "0")}</span>
                    </span>
                  ) : (
                    resendLabel
                  )}
                </button>
              </div>

              <div id="verify-status" className="mt-[14px] sm:mt-[18px]">
                {(linkMode || busy) && notice ? (
                  <LogoLoader label={notice.title} />
                ) : notice ? (
                  <AuthFeedback notice={notice} />
                ) : null}
              </div>

              {ok === true ? (
                <div className="ux-mode mt-[16px] flex flex-col gap-[12px] sm:mt-[22px] sm:gap-[16px]">
                  <Link
                    href={loginHref}
                    className="ux-press group flex h-[58px] w-full items-center justify-between rounded-[8px] bg-black px-[14px] font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[22px] tracking-[0] text-white transition-colors hover:bg-[#17181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:h-[80px] sm:rounded-[10px] sm:px-[20px] sm:text-[16px] sm:leading-[30px]"
                  >
                    <span>Continue to login</span>
                    <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[24px] w-[24px] shrink-0 transition-transform duration-200 group-hover:translate-x-[3px] sm:h-[32px] sm:w-[32px]" />
                  </Link>
                  <p className="font-[family-name:var(--font-onest)] text-[11px] leading-[18px] text-[#5F6368] sm:text-[13px] sm:leading-[22px]">
                    Your account is ready. Sign in with the email and password you created.
                  </p>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="ux-press group mt-[16px] flex h-[58px] w-full items-center justify-between rounded-[8px] bg-black px-[14px] font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[22px] tracking-[0] text-white transition-colors hover:bg-[#17181B] disabled:cursor-not-allowed disabled:bg-black disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:mt-[22px] sm:h-[80px] sm:rounded-[10px] sm:px-[20px] sm:text-[16px] sm:leading-[30px]"
                >
                  <span key={busy || linkMode ? "busy" : "idle"} className="ux-fade">{busy ? "Verifying..." : linkMode ? "Checking link..." : "Verify code"}</span>
                  <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[24px] w-[24px] shrink-0 transition-transform duration-200 group-hover:translate-x-[3px] sm:h-[32px] sm:w-[32px]" />
                </button>
              )}
            </form>
            )}

            <p className="ux-enter mt-[20px] font-[family-name:var(--font-onest)] text-[12px] leading-[20px] text-[#5F6368] sm:mt-[28px] sm:text-[14px] sm:leading-[24px]" style={{ animationDelay: "135ms" }}>
              Wrong account?{" "}
              <Link
                href={loginHref}
                className="font-medium text-[#17181B] underline decoration-[#C8CACC] underline-offset-4 transition-colors hover:decoration-[#17181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2"
              >
                Back to sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
