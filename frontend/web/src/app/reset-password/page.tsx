"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { postJson } from "@/lib/api";

function MixeLogo() {
  return (
    <div className="relative h-[34.83px] w-[111px] shrink-0" aria-label="Mixe">
      <div className="absolute left-0 top-[2.84px] h-[22.66px] w-[24.34px] rounded-[2.595px] border-[1.526px] border-[#040404]" />
      <div className="absolute left-[6.5px] top-[9.34px] h-[22.66px] w-[24.34px] rounded-[2.595px] border-[1.526px] border-[#040404]" />
      <span className="absolute left-[35.88px] top-0 flex h-[34.83px] items-center whitespace-nowrap font-[family-name:var(--font-playfair-display)] text-[30.529px] font-normal italic leading-none tracking-[0] text-[#000000]">
        mixe
        <span className="font-[family-name:var(--font-noto-sans)] font-medium not-italic">.</span>
      </span>
    </div>
  );
}

export default function ResetPasswordPage() {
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
    <main className="min-h-screen overflow-x-clip bg-white sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-screen w-full items-start justify-center sm:min-h-[calc(100vh-3rem)] sm:items-center">
        <div className="w-full bg-white sm:w-[624px] sm:max-w-full sm:overflow-hidden sm:rounded-[16px] sm:shadow-[-1px_1px_16.9px_1px_rgba(0,0,0,0.03)]">
          <div className="mx-auto w-full max-w-[390px] bg-white px-[14px] pb-[28px] pt-[14px] sm:w-auto sm:max-w-none sm:px-[44px] sm:pb-[49px] sm:pt-[49px]">
            <div className="flex items-center justify-between gap-4">
              <div className="origin-top-left scale-[0.75] sm:scale-100"><MixeLogo /></div>
              <Link
                href="/auth"
                aria-label="Close and return to sign in"
                className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full border-[0.5px] border-[#76787C] transition-colors hover:border-[#17181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:h-[48px] sm:w-[48px]"
              >
                <img src="/assets/icons/auth/close-button.svg" alt="" className="h-[24px] w-[24px] sm:h-[32px] sm:w-[32px]" />
              </Link>
            </div>

            {showSuccess ? (
              <div className="mt-[34px] flex flex-col items-center sm:mt-[49px]">
                <div className="flex h-[88px] w-[88px] items-center justify-center rounded-full bg-[#F2F1EF] sm:h-[118px] sm:w-[118px]">
                  <svg width="46" height="46" viewBox="0 0 61 61" fill="none" aria-hidden="true" className="sm:h-[61px] sm:w-[61px]">
                    <path d="M20.3333 31.7708L27.9583 39.3958L40.6667 24.1458" stroke="black" strokeWidth="2.66667" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M30.5 55.9167C44.5377 55.9167 55.9167 44.5377 55.9167 30.5C55.9167 16.4623 44.5377 5.08334 30.5 5.08334C16.4623 5.08334 5.08334 16.4623 5.08334 30.5C5.08334 44.5377 16.4623 55.9167 30.5 55.9167Z" stroke="black" strokeWidth="2.66667" />
                  </svg>
                </div>

                <div className="mt-[34px] flex w-full max-w-[539px] flex-col gap-[10px] text-center sm:mt-[48px] sm:gap-[14px]">
                  <h1 className="font-[family-name:var(--font-instrument-serif)] text-[28px] font-normal leading-[1.1] tracking-[0] text-black sm:text-[48px] sm:leading-[51px]">
                    Password Changed!
                  </h1>
                  <p className="font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#76787C] sm:text-[16px] sm:leading-[26px]">
                    Your password has been updated successfully
                  </p>
                </div>

                <Link
                  href="/auth"
                  className="mt-[34px] flex h-[58px] w-full max-w-[539px] items-center justify-between rounded-[8px] bg-[#2B2C31] px-[14px] font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[22px] tracking-[0] text-white transition-colors hover:bg-[#17181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:mt-[48px] sm:h-[80px] sm:rounded-[10px] sm:px-[20px] sm:text-[16px] sm:leading-[30px]"
                >
                  <span>Continue</span>
                  <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[24px] w-[24px] shrink-0 sm:h-[32px] sm:w-[32px]" />
                </Link>

                <Link
                  href="/auth"
                  className="mt-[22px] font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] tracking-[0] text-[#17181B] sm:mt-[31px] sm:text-[14px] sm:leading-[30px]"
                >
                  Back to sign in
                </Link>
              </div>
            ) : (
              <>
                <div className="mt-[22px] max-w-[460px] sm:mt-[32px]">
                  <p className="font-[family-name:var(--font-onest)] text-[10px] font-light uppercase leading-[16px] tracking-[1px] text-[#17181B] sm:text-[12px] sm:leading-[20px]">
                    Account access
                  </p>
                  <h1 className="mt-[8px] font-[family-name:var(--font-instrument-serif)] text-[28px] font-normal leading-[1.06] tracking-[-0.02em] text-[#17181B] sm:mt-[10px] sm:text-[48px] sm:leading-[0.98]">
                    Reset your password
                  </h1>
                  <p className="mt-[12px] font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#5F6368] sm:mt-[16px] sm:text-[16px] sm:leading-[28px]">
                    {hasToken
                      ? "Choose a new password for your Mixe account."
                      : "Enter the email you use for Mixe and we’ll send you a link to reset your password."}
                  </p>
                </div>

                <form className="mt-[20px] sm:mt-[28px]" onSubmit={handleSubmit} noValidate>
                  <div className="flex flex-col gap-[14px] sm:gap-[20px]">
                    <div className="flex flex-col gap-[5px] sm:gap-[6px]">
                      <label htmlFor="email" className="font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#17181B] sm:text-[14px] sm:leading-[24px]">
                        Email address
                      </label>
                      <div className="flex h-[46px] w-full items-center rounded-[8px] border-[0.5px] border-[#76787C] bg-white px-[13px] transition-colors focus-within:border-[#17181B] sm:h-[63px] sm:rounded-[10px] sm:px-[17px]">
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
                          className="h-[22px] w-full bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#17181B] outline-none placeholder:text-[#8A8D91] sm:h-[30px] sm:text-[14px] sm:leading-[30px]"
                          aria-describedby="reset-status"
                        />
                      </div>
                    </div>

                    {hasToken ? (
                      <div className="flex flex-col gap-[5px] sm:gap-[6px]">
                        <label htmlFor="newPassword" className="font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#17181B] sm:text-[14px] sm:leading-[24px]">
                          New password
                        </label>
                        <div className="flex h-[46px] w-full items-center rounded-[8px] border-[0.5px] border-[#76787C] bg-white px-[13px] transition-colors focus-within:border-[#17181B] sm:h-[63px] sm:rounded-[10px] sm:px-[17px]">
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
                            className="h-[22px] w-full bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#17181B] outline-none placeholder:text-[#8A8D91] sm:h-[30px] sm:text-[14px] sm:leading-[30px]"
                            aria-describedby="reset-status"
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <div
                    id="reset-status"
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

                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className="mt-[16px] flex h-[58px] w-full items-center justify-between rounded-[8px] bg-black px-[14px] font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[22px] tracking-[0] text-white transition-colors hover:bg-[#17181B] disabled:cursor-not-allowed disabled:bg-black disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:mt-[22px] sm:h-[80px] sm:rounded-[10px] sm:px-[20px] sm:text-[16px] sm:leading-[30px]"
                  >
                    <span>{busy ? "Please wait..." : hasToken ? "Reset password" : "Send reset link"}</span>
                    <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[24px] w-[24px] shrink-0 sm:h-[32px] sm:w-[32px]" />
                  </button>
                </form>

                <p className="mt-[20px] font-[family-name:var(--font-onest)] text-[12px] leading-[20px] text-[#5F6368] sm:mt-[28px] sm:text-[14px] sm:leading-[24px]">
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
