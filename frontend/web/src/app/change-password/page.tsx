"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { postJson } from "@/lib/api";
import { LogoLoader, MixeLogo } from "@/components/auth-loading";
import { AuthFeedback, FieldError } from "@/components/auth-feedback";
import { extractFieldErrors, failureNotice, networkFailureNotice, type AuthNotice, type FieldErrors, type FieldName } from "@/lib/auth-feedback";

const MIN_PASSWORD_LENGTH = 8;

export default function ChangePasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [linkChecked, setLinkChecked] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [busy, setBusy] = useState(false);

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    if (notice?.tone === "error") setNotice(null);
  }

  const showSuccess = notice?.tone === "success";
  const hasValidLink = email.length > 0 && token.length > 0;

  useEffect(() => {
    queueMicrotask(() => {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      setEmail(hash.get("email") ?? "");
      setToken(hash.get("token") ?? "");
      setLinkChecked(true);
      window.history.replaceState({}, "", window.location.pathname);
    });
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasValidLink) {
      setNotice({ tone: "error", title: "Reset link is invalid", detail: "Request a new reset link to continue." });
      return;
    }
    const errors: FieldErrors = {};
    if (!newPassword) errors.password = "Enter your new password.";
    else if (newPassword.length < MIN_PASSWORD_LENGTH) errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    if (!confirmNewPassword) errors.confirmPassword = "Confirm your new password.";
    else if (newPassword && newPassword !== confirmNewPassword) errors.confirmPassword = "Passwords don't match. Make sure both entries are the same.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setNotice(null);
      return;
    }

    setBusy(true);
    setNotice({ tone: "info", title: "Updating your password…" });
    try {
      const result = await postJson("/api/v1/auth/reset-password", {
        email,
        token,
        newPassword,
      });
      if (result.ok) {
        setNotice({ tone: "success", title: "Password changed", detail: "Your password has been updated successfully." });
        setNewPassword("");
        setConfirmNewPassword("");
        setFieldErrors({});
      } else {
        const serverFieldErrors = extractFieldErrors(result.data);
        setFieldErrors(serverFieldErrors);
        setNotice(Object.keys(serverFieldErrors).length === 0 ? failureNotice(result.status, "reset-password", result.data) : null);
      }
    } catch (err) {
      setNotice(networkFailureNotice(err));
    } finally {
      setBusy(false);
    }
  }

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
                className="ux-press flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full border-[0.5px] border-[#76787C] transition-colors hover:border-[#17181B] hover:shadow-[0_2px_10px_rgba(0,0,0,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:h-[48px] sm:w-[48px]"
              >
                <img src="/assets/icons/auth/close-button.svg" alt="" className="h-[24px] w-[24px] sm:h-[32px] sm:w-[32px]" />
              </Link>
            </div>

            {showSuccess ? (
              <div className="ux-mode mt-[34px] flex flex-col items-center sm:mt-[49px]">
                <div className="ux-scale-in flex h-[88px] w-[88px] items-center justify-center rounded-full bg-[#F2F1EF] sm:h-[118px] sm:w-[118px]">
                  <svg width="46" height="46" viewBox="0 0 61 61" fill="none" aria-hidden="true" className="ux-check sm:h-[61px] sm:w-[61px]">
                    <path d="M20.3333 31.7708L27.9583 39.3958L40.6667 24.1458" stroke="black" strokeWidth="2.66667" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M30.5 55.9167C44.5377 55.9167 55.9167 44.5377 55.9167 30.5C55.9167 16.4623 44.5377 5.08334 30.5 5.08334C16.4623 5.08334 5.08334 16.4623 5.08334 30.5C5.08334 44.5377 16.4623 55.9167 30.5 55.9167Z" stroke="black" strokeWidth="2.66667" />
                  </svg>
                </div>

                <div className="ux-enter mt-[34px] flex w-full max-w-[539px] flex-col gap-[10px] text-center sm:mt-[48px] sm:gap-[14px]" style={{ animationDelay: "90ms" }}>
                  <h1 className="font-[family-name:var(--font-instrument-serif)] text-[28px] font-normal leading-[1.1] tracking-[0] text-black sm:text-[48px] sm:leading-[51px]">
                    Password Changed!
                  </h1>
                  <p className="font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#76787C] sm:text-[16px] sm:leading-[26px]">
                    Your password has been updated successfully
                  </p>
                </div>

                <div className="ux-enter mt-[34px] w-full max-w-[539px] sm:mt-[48px]" style={{ animationDelay: "180ms" }}>
                  <Link
                    href="/auth"
                    className="ux-press group flex h-[58px] w-full items-center justify-between rounded-[8px] bg-[#2B2C31] px-[14px] font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[22px] tracking-[0] text-white transition-colors hover:bg-[#17181B] hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 hover:-translate-y-px sm:h-[80px] sm:rounded-[10px] sm:px-[20px] sm:text-[16px] sm:leading-[30px]"
                  >
                    <span>Continue</span>
                    <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[24px] w-[24px] shrink-0 transition-transform duration-200 group-hover:translate-x-[3px] sm:h-[32px] sm:w-[32px]" />
                  </Link>
                </div>

                <Link
                  href="/auth"
                  className="ux-enter mt-[22px] font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] tracking-[0] text-[#17181B] transition-colors hover:text-[#5F6368] sm:mt-[31px] sm:text-[14px] sm:leading-[30px]"
                  style={{ animationDelay: "225ms" }}
                >
                  Back to sign in
                </Link>
              </div>
            ) : linkChecked && !hasValidLink ? (
              <div className="ux-mode mt-[34px] flex flex-col items-center sm:mt-[49px]">
                <AuthFeedback
                  notice={{
                    tone: "error",
                    title: "Reset link is invalid",
                    detail: "This link is missing details or has expired. Request a new one to change your password.",
                  }}
                />
                <Link
                  href="/reset-password"
                  className="ux-press group mt-[24px] flex h-[58px] w-full max-w-[539px] items-center justify-between rounded-[8px] bg-[#2B2C31] px-[14px] font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[22px] tracking-[0] text-white transition-colors hover:bg-[#17181B] hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 hover:-translate-y-px sm:h-[80px] sm:rounded-[10px] sm:px-[20px] sm:text-[16px] sm:leading-[30px]"
                >
                  <span>Request a new link</span>
                  <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[24px] w-[24px] shrink-0 transition-transform duration-200 group-hover:translate-x-[3px] sm:h-[32px] sm:w-[32px]" />
                </Link>
                <Link
                  href="/auth"
                  className="ux-enter mt-[22px] font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] tracking-[0] text-[#17181B] transition-colors hover:text-[#5F6368] sm:mt-[31px] sm:text-[14px] sm:leading-[30px]"
                  style={{ animationDelay: "180ms" }}
                >
                  Back to sign in
                </Link>
              </div>
            ) : (
              <>
                <div className="ux-enter mt-[22px] max-w-[460px] sm:mt-[32px]" style={{ animationDelay: "45ms" }}>
                  <h1 className="font-[family-name:var(--font-instrument-serif)] text-[28px] font-normal leading-[1.06] tracking-[-0.02em] text-[#000000] sm:text-[48px] sm:leading-[0.98]">
                    Create New Password
                  </h1>
                  <p className="mt-[12px] font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#76787C] sm:mt-[16px] sm:text-[16px] sm:leading-[26px]">
                    Your new password must be secure and easy to remember
                  </p>
                </div>

                <form className="ux-enter mt-[20px] sm:mt-[28px]" style={{ animationDelay: "90ms" }} onSubmit={handleSubmit} noValidate>
                  <div className="flex flex-col gap-[14px] sm:gap-[22px]">
                    <div className="group/field flex flex-col gap-[4px]">
                      <div className={`ux-field flex h-[46px] w-full items-center gap-[10px] rounded-[8px] border-[0.5px] border-[#76787C] bg-white px-[13px] sm:h-[63px] sm:rounded-[10px] sm:px-[17px] ${fieldErrors.password ? "ux-field-error" : ""}`}>
                        <img src="/assets/icons/auth/lock-on.svg" alt="" className="h-[18px] w-[18px] shrink-0 sm:h-[22px] sm:w-[22px]" />
                        <input
                          id="newPassword"
                          type={showNewPassword ? "text" : "password"}
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(event) => {
                            setNewPassword(event.target.value);
                            clearFieldError("password");
                            setFieldErrors((current) => (current.confirmPassword ? { ...current, confirmPassword: undefined } : current));
                          }}
                          placeholder="New password"
                          aria-label="New password"
                          aria-invalid={Boolean(fieldErrors.password)}
                          aria-describedby={fieldErrors.password ? "new-password-error" : "change-password-status"}
                          className="h-[22px] w-full bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#17181B] outline-none placeholder:text-[#76787C] sm:h-[30px] sm:text-[14px] sm:leading-[30px]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword((visible) => !visible)}
                          aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                          aria-pressed={showNewPassword}
                          className="ux-press flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:h-[32px] sm:w-[32px]"
                        >
                          <img src={showNewPassword ? "/assets/icons/auth/visible-off.svg" : "/assets/icons/auth/visible.svg"} alt="" className="h-[16px] w-[16px] sm:h-[19px] sm:w-[19px]" />
                        </button>
                      </div>
                      <FieldError id="new-password-error" message={fieldErrors.password} />
                    </div>

                    <div className="group/field flex flex-col gap-[4px]">
                      <div className={`ux-field flex h-[46px] w-full items-center gap-[10px] rounded-[8px] border-[0.5px] border-[#76787C] bg-white px-[13px] sm:h-[63px] sm:rounded-[10px] sm:px-[17px] ${fieldErrors.confirmPassword ? "ux-field-error" : ""}`}>
                        <img src="/assets/icons/auth/lock-on.svg" alt="" className="h-[18px] w-[18px] shrink-0 sm:h-[22px] sm:w-[22px]" />
                        <input
                          id="confirmNewPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          autoComplete="new-password"
                          value={confirmNewPassword}
                          onChange={(event) => {
                            setConfirmNewPassword(event.target.value);
                            clearFieldError("confirmPassword");
                          }}
                          placeholder="Confirm new password"
                          aria-label="Confirm new password"
                          aria-invalid={Boolean(fieldErrors.confirmPassword)}
                          aria-describedby={fieldErrors.confirmPassword ? "confirm-password-error" : "change-password-status"}
                          className="h-[22px] w-full bg-transparent font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] text-[#17181B] outline-none placeholder:text-[#76787C] sm:h-[30px] sm:text-[14px] sm:leading-[30px]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((visible) => !visible)}
                          aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                          aria-pressed={showConfirmPassword}
                          className="ux-press flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:h-[32px] sm:w-[32px]"
                        >
                          <img src={showConfirmPassword ? "/assets/icons/auth/visible-off.svg" : "/assets/icons/auth/visible.svg"} alt="" className="h-[16px] w-[16px] sm:h-[19px] sm:w-[19px]" />
                        </button>
                      </div>
                      <FieldError id="confirm-password-error" message={fieldErrors.confirmPassword} />
                    </div>
                  </div>

                  <div id="change-password-status" className="mt-[14px] sm:mt-[18px]">
                    {busy && notice ? (
                      <LogoLoader label={notice.title} />
                    ) : notice ? (
                      <AuthFeedback notice={notice} />
                    ) : null}
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="ux-press group mt-[16px] flex h-[58px] w-full items-center justify-between rounded-[8px] bg-[#2B2C31] px-[14px] font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[22px] tracking-[0] text-white transition-colors hover:bg-[#17181B] hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 hover:-translate-y-px sm:mt-[22px] sm:h-[80px] sm:rounded-[10px] sm:px-[20px] sm:text-[16px] sm:leading-[30px]"
                  >
                    <span key={busy ? "busy" : "idle"} className="ux-fade">{busy ? "Please wait..." : "Reset Password"}</span>
                    <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[24px] w-[24px] shrink-0 transition-transform duration-200 group-hover:translate-x-[3px] sm:h-[32px] sm:w-[32px]" />
                  </button>
                </form>

                <div className="ux-enter mt-[20px] flex justify-center sm:mt-[28px]" style={{ animationDelay: "135ms" }}>
                  <Link
                    href="/auth"
                    className="font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] tracking-[0] text-[#17181B] transition-colors hover:text-[#5F6368] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B2C31] focus-visible:ring-offset-2 sm:text-[14px] sm:leading-[30px]"
                  >
                    Back to sign in
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
