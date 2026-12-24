"use client";

import type { AuthNotice } from "@/lib/auth-feedback";

export function AuthFeedback({ notice, className = "" }: { notice: AuthNotice; className?: string }) {
  const styles =
    notice.tone === "success"
      ? "border-[#C7E2D6] bg-[#E8F3EE] text-[#1F5A45]"
      : notice.tone === "error"
        ? "border-[#F4CAC6] bg-[#FDECEB] text-[#8A2F2A]"
        : "border-[#E5E2DC] bg-[#F8F7F5] text-[#5F6368]";

  return (
    <div
      key={`${notice.tone}-${notice.title}-${notice.detail ?? ""}`}
      role={notice.tone === "error" ? "alert" : "status"}
      aria-live={notice.tone === "error" ? "assertive" : "polite"}
      aria-atomic="true"
      className={`ux-fade flex items-start gap-[10px] rounded-[8px] border px-[13px] py-[11px] font-[family-name:var(--font-onest)] sm:rounded-[10px] sm:px-[16px] sm:py-[14px] ${styles} ${className}`}
    >
      <span
        aria-hidden="true"
        className="mt-[1px] inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border border-current text-[11px] leading-none"
      >
        {notice.tone === "success" ? "✓" : notice.tone === "error" ? "!" : "i"}
      </span>
      <div className="flex flex-col gap-[2px]">
        <p className="text-[12px] font-semibold leading-[18px] sm:text-[14px] sm:leading-[22px]">{notice.title}</p>
        {notice.detail ? (
          <p className="text-[11px] font-normal leading-[17px] opacity-90 sm:text-[13px] sm:leading-[20px]">{notice.detail}</p>
        ) : null}
      </div>
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="ux-fade mt-[4px] flex items-center gap-[5px] font-[family-name:var(--font-onest)] text-[11px] font-normal leading-[16px] text-[#B3261E] sm:text-[12px] sm:leading-[18px]">
      <span aria-hidden="true" className="inline-flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-full border border-current text-[9px] leading-none">!</span>
      <span>{message}</span>
    </p>
  );
}

export function AuthPending({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div
      className={`ux-fade inline-flex items-center gap-[8px] font-[family-name:var(--font-onest)] text-[11px] leading-[18px] text-[#5F6368] sm:gap-[10px] sm:text-[13px] sm:leading-[22px] ${className}`}
      role="status"
      aria-live="polite"
    >
      <span
        aria-hidden="true"
        className="inline-block h-[13px] w-[13px] shrink-0 rounded-full border-[1.5px] border-current border-t-transparent animate-spin"
      />
      <span>{label}</span>
    </div>
  );
}
