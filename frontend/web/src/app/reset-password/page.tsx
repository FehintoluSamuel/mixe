"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { postJson } from "@/lib/api";

function MixeLogo() {
  return (
    <div className="relative h-[34.83px] w-[111px] shrink-0" aria-label="Mixe">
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

export default function ResetPasswordPage() {
  const viewportWidth = useViewportWidth();
  const mobileScale = Math.min(viewportWidth / 390, 1);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState("");
  const [ok, setOk] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const hashEmail = hash.get("email") ?? "";
      const hashToken = hash.get("token") ?? "";
      setEmail(hashEmail);
      setToken(hashToken);
      window.history.replaceState({}, "", window.location.pathname);
      setStatus(
        hashToken
          ? "Enter a new password to finish resetting your account."
          : "Enter your email address and we’ll send you a reset link.",
      );
    });
  }, []);

  const hasToken = token.length > 0;
  const canSubmit = email.trim().length > 0 && (!hasToken || newPassword.length > 0) && !busy;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) {
      setOk(false);
      setStatus("Enter your email address to continue.");
      return;
    }
    if (hasToken && !newPassword) {
      setOk(false);
      setStatus("Enter a new password to continue.");
      return;
    }

    setBusy(true);
    if (hasToken) {
      const result = await postJson("/api/v1/auth/reset-password", {
        email: email.trim(),
        token,
        newPassword,
      });
      setBusy(false);
      setOk(result.ok);
      setStatus(
        result.ok
          ? "Your password has been reset. You can log in now."
          : "We couldn’t reset your password. The link may be invalid or expired.",
      );
      return;
    }

    const result = await postJson("/api/v1/auth/forgot-password", { email: email.trim() });
    setBusy(false);
    setOk(result.ok);
    setStatus(
      result.ok
        ? "A reset link is on its way. Check your email."
        : "We couldn’t send a reset link right now. Please try again shortly.",
    );
  }

  const showSuccess = hasToken && ok === true;

  return (
    <main className="min-h-screen overflow-x-clip bg-white sm:bg-[#F2F1EF] sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-screen w-full items-start justify-center sm:min-h-[calc(100vh-3rem)] sm:items-center">
        <div className="w-full bg-white sm:w-[624px] sm:max-w-full sm:overflow-hidden sm:rounded-[16px] sm:shadow-[-1px_1px_16.9px_1px_rgba(0,0,0,0.03)]">
          <div className="mx-auto w-[390px] bg-white px-[20px] pb-[40px] pt-[17.6px] max-sm:origin-top sm:w-auto sm:px-[44px] sm:pb-[49px] sm:pt-[49px]" style={viewportWidth < 640 ? { zoom: mobileScale } : undefined}>
            <div className="flex items-center justify-between gap-4">
              <MixeLogo />
              <Link
                href="/auth"
                aria-label="Close and return to sign in"
                className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full border-[0.5px] border-[#76787C] transition-colors hover:border-[#17181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2"
              >
                <img src="/assets/icons/auth/close-button.svg" alt="" className="h-[32px] w-[32px]" />
              </Link>
            </div>

            {showSuccess ? (
              <div className="mt-[49px] flex flex-col items-center">
                <div className="flex h-[118px] w-[118px] items-center justify-center rounded-full bg-[#F2F1EF]">
                  <svg width="61" height="61" viewBox="0 0 61 61" fill="none" aria-hidden="true">
                    <path d="M20.3333 31.7708L27.9583 39.3958L40.6667 24.1458" stroke="black" strokeWidth="2.66667" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M30.5 55.9167C44.5377 55.9167 55.9167 44.5377 55.9167 30.5C55.9167 16.4623 44.5377 5.08334 30.5 5.08334C16.4623 5.08334 5.08334 16.4623 5.08334 30.5C5.08334 44.5377 16.4623 55.9167 30.5 55.9167Z" stroke="black" strokeWidth="2.66667" />
                  </svg>
                </div>

                <div className="mt-[48px] flex w-full max-w-[539px] flex-col gap-[14px] text-center">
                  <h1 className="font-[family-name:var(--font-instrument-serif)] text-[40px] font-normal leading-[1.1] tracking-[0] text-black sm:text-[48px] sm:leading-[51px]">
                    Password Changed!
                  </h1>
                  <p className="font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[26px] tracking-[0] text-[#76787C]">
                    Your password has been updated successfully
                  </p>
                </div>

                <Link
                  href="/auth"
                  className="mt-[48px] flex h-[72px] w-full max-w-[539px] items-center justify-between rounded-[10px] bg-[#2B2C31] px-[20px] font-[family-name:var(--font-onest)] text-[16px] font-semibold leading-[30px] tracking-[0] text-white transition-colors hover:bg-[#17181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:h-[80px]"
                >
                  <span>Continue</span>
                  <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[32px] w-[32px] shrink-0" />
                </Link>

                <Link
                  href="/auth"
                  className="mt-[31px] font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] tracking-[0] text-[#17181B]"
                >
                  Back to sign in
                </Link>
              </div>
            ) : (
              <>
                <div className="mt-[32px] max-w-[460px]">
                  <p className="font-[family-name:var(--font-onest)] text-[12px] font-light uppercase leading-[20px] tracking-[1px] text-[#17181B]">
                    Account access
                  </p>
                  <h1 className="mt-[10px] font-[family-name:var(--font-instrument-serif)] text-[40px] font-normal leading-[1.06] tracking-[-0.02em] text-[#17181B] sm:text-[48px] sm:leading-[0.98]">
                    Reset your password
                  </h1>
                  <p className="mt-[16px] font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[28px] tracking-[0] text-[#5F6368]">
                    {hasToken
                      ? "Choose a new password for your Mixe account."
                      : "Enter the email you use for Mixe and we’ll send you a link to reset your password."}
                  </p>
                </div>

                <form className="mt-[28px]" onSubmit={handleSubmit} noValidate>
                  <div className="flex flex-col gap-[20px]">
                    <div className="flex flex-col gap-[6px]">
                      <label htmlFor="email" className="font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[24px] tracking-[0] text-[#17181B]">
                        Email address
                      </label>
                      <div className="flex h-[63px] w-full items-center rounded-[10px] border-[0.5px] border-[#76787C] bg-white px-[17px] transition-colors focus-within:border-[#17181B]">
                        <input
                          id="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          value={email}
                          onChange={(event) => {
                            setEmail(event.target.value);
                            if (ok === false) setOk(null);
                          }}
                          placeholder="amarajohn@gmail.com"
                          className="h-[30px] w-full bg-transparent font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#17181B] outline-none placeholder:text-[#8A8D91]"
                          aria-describedby="reset-status"
                        />
                      </div>
                    </div>

                    {hasToken ? (
                      <div className="flex flex-col gap-[6px]">
                        <label htmlFor="newPassword" className="font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[24px] tracking-[0] text-[#17181B]">
                          New password
                        </label>
                        <div className="flex h-[63px] w-full items-center rounded-[10px] border-[0.5px] border-[#76787C] bg-white px-[17px] transition-colors focus-within:border-[#17181B]">
                          <input
                            id="newPassword"
                            type="password"
                            autoComplete="new-password"
                            value={newPassword}
                            onChange={(event) => {
                              setNewPassword(event.target.value);
                              if (ok === false) setOk(null);
                            }}
                            placeholder="Enter a new password"
                            className="h-[30px] w-full bg-transparent font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#17181B] outline-none placeholder:text-[#8A8D91]"
                            aria-describedby="reset-status"
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <div
                    id="reset-status"
                    className={`mt-[18px] min-h-[24px] font-[family-name:var(--font-onest)] text-[13px] leading-[22px] ${
                      ok === false ? "text-[#8A2F2A]" : ok === true ? "text-[#2F6A4F]" : "text-[#5F6368]"
                    }`}
                    aria-live="polite"
                    role="status"
                  >
                    {status ? (
                      <span className="inline-flex items-start gap-[10px]">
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

                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className="mt-[22px] flex h-[72px] w-full items-center justify-between rounded-[10px] bg-black px-[20px] font-[family-name:var(--font-onest)] text-[16px] font-semibold leading-[30px] tracking-[0] text-white transition-colors hover:bg-[#17181B] disabled:cursor-not-allowed disabled:bg-black disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:h-[80px]"
                  >
                    <span>{busy ? "Please wait..." : hasToken ? "Reset password" : "Send reset link"}</span>
                    <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[32px] w-[32px] shrink-0" />
                  </button>
                </form>

                <p className="mt-[28px] font-[family-name:var(--font-onest)] text-[14px] leading-[24px] text-[#5F6368]">
                  Remembered your password?{" "}
                  <Link
                    href="/auth"
                    className="font-medium text-[#17181B] underline decoration-[#C8CACC] underline-offset-4 transition-colors hover:decoration-[#17181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2"
                  >
                    Back to sign in
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
