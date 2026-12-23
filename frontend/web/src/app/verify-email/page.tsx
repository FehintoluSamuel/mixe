"use client";

import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { postJson } from "@/lib/api";

const CODE_LENGTH = 6;

export default function VerifyEmailPage() {
  const [email, setEmail] = useState("");
  const [emailFromLink, setEmailFromLink] = useState(false);
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const [status, setStatus] = useState("");
  const [ok, setOk] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [linkMode, setLinkMode] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    queueMicrotask(() => {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const hashEmail = hash.get("email");
      const token = hash.get("token");

      if (hashEmail) {
        setEmail(hashEmail);
        setEmailFromLink(true);
      }

      window.history.replaceState({}, "", window.location.pathname);

      if (!hashEmail || !token) {
        setStatus(
          hashEmail
            ? "Enter the six-digit code we sent to your email."
            : "Enter your email and the six-digit code from your verification message.",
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
            ? "Your email is verified. You can log in now."
            : "This verification link is invalid or has expired. Enter the code from your email instead.",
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

  useEffect(() => {
    if (emailFromLink && !linkMode) {
      inputsRef.current[0]?.focus();
    }
  }, [emailFromLink, linkMode]);

  const codeValue = code.join("");
  const canSubmit = email.trim().length > 0 && /^\d{6}$/.test(codeValue) && !busy && !linkMode;
  const emailDisplay = email.trim() || "your email";

  function focusIndex(index: number) {
    inputsRef.current[index]?.focus();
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

    if (!email.trim() || !/^\d{6}$/.test(codeValue)) {
      setOk(false);
      setStatus("Enter your email and the six-digit code to continue.");
      return;
    }

    setBusy(true);
    const result = await postJson("/api/v1/auth/verify-email-otp", { email: email.trim(), code: codeValue });
    setBusy(false);
    setOk(result.ok);
    setStatus(
      result.ok
        ? "Your email is verified. You can log in now."
        : "We couldn’t verify that code. Check the digits or request a new one.",
    );
  }

  async function handleResend() {
    if (!email.trim() || busy || resendSeconds > 0) {
      return;
    }

    setBusy(true);
    const result = await postJson("/api/v1/auth/resend-verification", { email: email.trim() });
    setBusy(false);
    setOk(null);
    setStatus(
      result.ok
        ? "A new verification code is on its way."
        : "We couldn’t send a new code right now. Please try again shortly.",
    );

    if (result.ok) {
      setResendSeconds(60);
      setCode(Array(CODE_LENGTH).fill(""));
      focusIndex(0);
    }
  }

  const resendLabel = resendSeconds > 0
    ? `Resend code in ${String(Math.floor(resendSeconds / 60)).padStart(2, "0")}:${String(resendSeconds % 60).padStart(2, "0")}`
    : "Resend code";

  return (
    <main className="min-h-screen overflow-x-clip bg-white sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-screen w-full items-start justify-center sm:min-h-[calc(100vh-3rem)] sm:items-center">
        <div className="w-full bg-white sm:w-[624px] sm:max-w-full sm:overflow-hidden sm:rounded-[16px] sm:shadow-[-1px_1px_16.9px_1px_rgba(0,0,0,0.03)]">
          <div className="mx-auto w-full max-w-[390px] bg-white px-[14px] pb-[28px] pt-[14px] sm:w-auto sm:max-w-none sm:px-[44px] sm:pb-[49px] sm:pt-[49px]">
            <div className="flex items-center justify-between gap-4">
              <div className="origin-top-left scale-[0.75] sm:scale-100">
                <div className="relative h-[34.83px] w-[111px] shrink-0" aria-label="Mixe">
                  <div className="absolute left-0 top-[2.84px] h-[22.66px] w-[24.34px] rounded-[2.595px] border-[1.526px] border-[#040404]" />
                  <div className="absolute left-[6.5px] top-[9.34px] h-[22.66px] w-[24.34px] rounded-[2.595px] border-[1.526px] border-[#040404]" />
                  <span className="absolute left-[35.88px] top-0 flex h-[34.83px] items-center whitespace-nowrap font-[family-name:var(--font-playfair-display)] text-[30.529px] font-normal italic leading-none tracking-[0] text-[#000000]">
                    mixe
                    <span className="font-[family-name:var(--font-noto-sans)] font-medium not-italic">.</span>
                  </span>
                </div>
              </div>
              <Link
                href="/auth"
                aria-label="Close and return to sign in"
                className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full border-[0.5px] border-[#76787C] transition-colors hover:border-[#17181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:h-[48px] sm:w-[48px]"
              >
                <img src="/assets/icons/auth/close-button.svg" alt="" className="h-[24px] w-[24px] sm:h-[32px] sm:w-[32px]" />
              </Link>
            </div>

            <div className="mt-[22px] max-w-[460px] sm:mt-[32px]">
              <p className="font-[family-name:var(--font-onest)] text-[10px] font-light uppercase leading-[16px] tracking-[1px] text-[#17181B] sm:text-[12px] sm:leading-[20px]">
                One last step
              </p>
              <h1 className="mt-[8px] font-[family-name:var(--font-instrument-serif)] text-[28px] font-normal leading-[1.06] tracking-[-0.02em] text-[#17181B] sm:mt-[10px] sm:text-[48px] sm:leading-[0.98]">
                Verify your email
              </h1>
              <p className="mt-[12px] font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#5F6368] sm:mt-[16px] sm:text-[16px] sm:leading-[28px]">
                {emailFromLink ? (
                  <>
                    We sent a 6-digit code to <span className="font-medium text-[#17181B]">{emailDisplay}</span>. Enter it below to confirm your account.
                  </>
                ) : (
                  "Enter the email you signed up with and the 6-digit code from your verification message."
                )}
              </p>
            </div>

            <form className="mt-[20px] sm:mt-[28px]" onSubmit={handleSubmit} noValidate>
              <div className="flex flex-col gap-[14px] sm:gap-[20px]">
                <div className="flex flex-col gap-[5px] sm:gap-[6px]">
                  <div className="flex items-center justify-between gap-4">
                    <label htmlFor="email" className="font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#17181B] sm:text-[14px] sm:leading-[24px]">
                      Email address
                    </label>
                    {emailFromLink ? (
                      <span className="font-[family-name:var(--font-onest)] text-[10px] leading-[16px] text-[#76787C] sm:text-[12px] sm:leading-[20px]">
                        From your sign-up
                      </span>
                    ) : null}
                  </div>
                  <div className="flex h-[46px] w-full items-center rounded-[8px] border-[0.5px] border-[#76787C] bg-white px-[13px] transition-colors focus-within:border-[#17181B] sm:h-[63px] sm:rounded-[10px] sm:px-[17px]">
                    <input
                      id="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (ok === false) {
                          setOk(null);
                        }
                      }}
                      placeholder="amarajohn@gmail.com"
                      className="h-[22px] w-full bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#17181B] outline-none placeholder:text-[#8A8D91] sm:h-[30px] sm:text-[14px] sm:leading-[30px]"
                      aria-describedby="verify-status"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-end justify-between gap-4">
                    <label className="block font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#17181B] sm:text-[14px] sm:leading-[24px]" htmlFor="verification-code-0">
                      Verification code
                    </label>
                    <span className="font-[family-name:var(--font-onest)] text-[10px] leading-[16px] text-[#76787C] sm:text-[12px] sm:leading-[20px]">
                      6 digits
                    </span>
                  </div>
                  <div className="mt-[6px] grid grid-cols-6 gap-[6px] sm:mt-[8px] sm:gap-[12px]">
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
                          onChange={(event) => handleCodeChange(index, event.target.value)}
                          onKeyDown={(event) => handleCodeKeyDown(index, event)}
                          onPaste={handleCodePaste}
                          disabled={linkMode || ok === true}
                          className={`h-[44px] w-full rounded-[8px] border bg-white text-center font-[family-name:var(--font-onest)] text-[17px] font-medium leading-none text-[#17181B] outline-none transition-colors duration-150 focus:border-[#17181B] focus-visible:ring-2 focus-visible:ring-[#2B2C31]/10 disabled:cursor-not-allowed disabled:bg-[#FAFAF9] disabled:text-[#76787C] sm:h-[74px] sm:rounded-[10px] sm:text-[24px] ${isFilled ? "border-[#17181B]" : "border-[#9A9DA2]"}`}
                          aria-label={`Digit ${index + 1} of 6`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-[12px] flex items-start justify-between gap-4 sm:mt-[16px]">
                <p className="font-[family-name:var(--font-onest)] text-[12px] font-light leading-[20px] tracking-[0] text-[#5F6368] sm:text-[14px] sm:leading-[24px]">
                  Didn&apos;t receive a code?
                </p>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={busy || linkMode || ok === true || !email.trim() || resendSeconds > 0}
                  className="shrink-0 text-right font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#17181B] underline decoration-[#C8CACC] underline-offset-4 transition-colors hover:decoration-[#17181B] disabled:cursor-not-allowed disabled:text-[#8A8D91] disabled:no-underline disabled:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:text-[14px] sm:leading-[24px]"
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

              <div
                id="verify-status"
                className={`mt-[14px] min-h-[18px] font-[family-name:var(--font-onest)] text-[11px] leading-[18px] sm:mt-[18px] sm:min-h-[24px] sm:text-[13px] sm:leading-[22px] ${
                  ok === false ? "text-[#8A2F2A]" : ok === true ? "text-[#2F6A4F]" : "text-[#5F6368]"
                }`}
                aria-live="polite"
                role="status"
              >
                {status ? (
                  <span className="inline-flex items-start gap-[8px] sm:gap-[10px]">
                    {ok === true ? (
                      <span aria-hidden="true" className="mt-[3px] inline-flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border border-[#2F6A4F] text-[10px] leading-none text-[#2F6A4F]">
                        ✓
                      </span>
                    ) : ok === false ? (
                      <span aria-hidden="true" className="mt-[3px] inline-flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border border-[#8A2F2A] text-[10px] leading-none text-[#8A2F2A]">
                        !
                      </span>
                    ) : null}
                    <span>{status}</span>
                  </span>
                ) : null}
              </div>

              {ok === true ? (
                <div className="mt-[16px] flex flex-col gap-[12px] sm:mt-[22px] sm:gap-[16px]">
                  <Link
                    href="/auth"
                    className="flex h-[58px] w-full items-center justify-between rounded-[8px] bg-black px-[14px] font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[22px] tracking-[0] text-white transition-colors hover:bg-[#17181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:h-[80px] sm:rounded-[10px] sm:px-[20px] sm:text-[16px] sm:leading-[30px]"
                  >
                    <span>Continue to login</span>
                    <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[24px] w-[24px] shrink-0 sm:h-[32px] sm:w-[32px]" />
                  </Link>
                  <p className="font-[family-name:var(--font-onest)] text-[11px] leading-[18px] text-[#5F6368] sm:text-[13px] sm:leading-[22px]">
                    Your account is ready. Sign in with the email and password you created.
                  </p>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="mt-[16px] flex h-[58px] w-full items-center justify-between rounded-[8px] bg-black px-[14px] font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[22px] tracking-[0] text-white transition-colors hover:bg-[#17181B] disabled:cursor-not-allowed disabled:bg-black disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:mt-[22px] sm:h-[80px] sm:rounded-[10px] sm:px-[20px] sm:text-[16px] sm:leading-[30px]"
                >
                  <span>{busy ? "Verifying..." : linkMode ? "Checking link..." : "Verify code"}</span>
                  <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[24px] w-[24px] shrink-0 sm:h-[32px] sm:w-[32px]" />
                </button>
              )}
            </form>

            <p className="mt-[20px] font-[family-name:var(--font-onest)] text-[12px] leading-[20px] text-[#5F6368] sm:mt-[28px] sm:text-[14px] sm:leading-[24px]">
              Wrong account?{" "}
              <Link
                href="/auth"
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
