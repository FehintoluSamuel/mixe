"use client";

import Link from "next/link";
import { useState } from "react";
import { LogoMark } from "@/components/landing-page";

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export default function SiteFooter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) { setStatus("Add your email to get the Mixe posts."); return; }
    if (!isValidEmail(email)) { setStatus("Enter a valid email address to subscribe."); return; }
    setStatus("You're on the list. Watch your inbox for the Mixe posts.");
    setEmail("");
  }

  return (
    <footer className="w-full overflow-x-clip bg-[#F8F7F5]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-start px-6 pb-10 pt-14 md:px-10 lg:px-[53px] lg:pb-10 lg:pt-[72px]">
        <div className="grid w-full grid-cols-1 gap-10 lg:grid-cols-[300px_140px_140px_minmax(0,364px)] lg:gap-x-[40px]">
          <div className="flex flex-col gap-5">
            <div className="origin-left scale-[0.78] md:scale-100">
              <LogoMark />
            </div>
            <p className="max-w-[306px] font-[family-name:var(--font-dm-sans)] text-[14px] font-normal leading-[22px] tracking-[0] text-[#76787C]">
              {"Clothes that actually match you.\nThat's the mix."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:contents">
            <div className="flex flex-col gap-5">
              <span className="font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase leading-[13.3px] tracking-[1.33px] text-[#76787C]">Product</span>
              <div className="flex flex-col gap-3">
                <Link href="/" className="font-[family-name:var(--font-dm-sans)] text-[12.5px] font-normal leading-[17.5px] text-[#2B2C31]">Home</Link>
                <Link href="/#how-it-works" className="font-[family-name:var(--font-dm-sans)] text-[12.5px] font-normal leading-[17.5px] text-[#2B2C31]">How it works</Link>
                <Link href="/#pricing" className="font-[family-name:var(--font-dm-sans)] text-[12.5px] font-normal leading-[17.5px] text-[#2B2C31]">Pricing</Link>
              </div>
            </div>

            <div className="flex flex-col items-end gap-5 text-right lg:items-start lg:text-left">
              <span className="font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase leading-[13.3px] tracking-[1.33px] text-[#76787C]">Studio</span>
              <div className="flex flex-col gap-3">
                <Link href="/#about" className="font-[family-name:var(--font-dm-sans)] text-[12.5px] font-normal leading-[17.5px] text-[#2B2C31]">About</Link>
                <Link href="/blog" className="font-[family-name:var(--font-dm-sans)] text-[12.5px] font-normal leading-[17.5px] text-[#2B2C31]">Blog</Link>
                <a href="mailto:hello@mixe.com" className="font-[family-name:var(--font-dm-sans)] text-[12.5px] font-normal leading-[17.5px] text-[#2B2C31]">Contact</a>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col gap-4">
            <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-medium uppercase leading-[14px] tracking-[1.4px] text-[#76787C]">Style notes</span>
            <p className="max-w-[320px] font-[family-name:var(--font-dm-sans)] text-[13px] font-normal leading-[20.8px] text-[#76787C]">
              {"Notes on color, getting dressed, and\nfinding what works for you."}
            </p>
            <form onSubmit={submit} noValidate className="ux-field flex h-[44px] w-full items-center gap-[4px] rounded-[8px] border border-[#E5E3E0] bg-[#F8F7F5] p-[4px]">
              <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); if (status) setStatus(null); }} placeholder="Email Address" aria-label="Email Address" className="h-full min-w-0 flex-1 bg-transparent px-[16px] font-[family-name:var(--font-dm-sans)] text-[11.5px] font-normal leading-[16.1px] tracking-[0] text-[#2B2C31] placeholder:text-[#ADAAA6] focus:outline-none" />
              <button type="submit" aria-label="Subscribe to style notes" className="ux-press flex h-[28px] w-[28px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] bg-[#22201C]">
                <svg width="12" height="10" viewBox="0 0 12 10" fill="none" aria-hidden="true">
                  <path d="M1 5H10.5M10.5 5L6.5 1M10.5 5L6.5 9" stroke="#F8F7F5" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </form>
            {status ? <p role="status" className="font-[family-name:var(--font-dm-sans)] text-[11px] leading-[16px] text-[#76787C]">{status}</p> : null}
          </div>
        </div>

        <div className="mt-14 h-px w-full bg-[#D4D0CB] lg:mt-[93px]" />

        <div className="mt-4 flex w-full flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-normal leading-[14px] text-[#76787C]">© 2026 Mixe. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            {["Privacy", "Terms", "Cookies"].map((label) => (
              <span key={label} className="font-[family-name:var(--font-dm-sans)] text-[10px] font-normal leading-[14px] text-[#76787C]">{label}</span>
            ))}
          </div>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="ux-press hidden w-max items-center gap-2 sm:flex sm:self-auto">
            <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-medium leading-[14px] tracking-[0.8px] text-[#76787C]">Back to top</span>
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
              <path d="M5.5 10V1M5.5 1L1 5.5M5.5 1L10 5.5" stroke="#76787C" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}
