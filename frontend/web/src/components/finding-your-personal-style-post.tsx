"use client";

import Link from "next/link";
import { useState } from "react";
import { LogoMark } from "@/components/landing-page";

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-white">
      <div className="mx-auto flex h-[86px] w-full max-w-[1280px] items-center justify-between px-6 md:h-[106px] md:px-10 lg:px-[54px]">
        <Link href="/" aria-label="Mixe home" className="shrink-0">
          <div className="origin-left scale-[0.78] md:scale-100">
            <LogoMark />
          </div>
        </Link>

        <nav className="hidden items-center justify-center gap-[8px] lg:flex" aria-label="Primary">
          <Link href="/#products" className="ux-press flex h-[40px] items-center justify-center rounded-[9999px] px-[12px] font-[family-name:var(--font-noto-sans)] text-[14px] font-normal leading-[22px] text-[#1A1A1ABF]">Products</Link>
          <Link href="/blog" className="ux-press flex h-[40px] items-center justify-center rounded-[9999px] px-[12px] font-[family-name:var(--font-noto-sans)] text-[14px] font-normal leading-[22px] text-[#1A1A1A]">Blog</Link>
          <Link href="/#pricing" className="ux-press flex h-[40px] items-center justify-center rounded-[9999px] px-[12px] font-[family-name:var(--font-noto-sans)] text-[14px] font-normal leading-[22px] text-[#1A1A1ABF]">Pricing</Link>
        </nav>

        <div className="hidden items-center gap-[14px] lg:flex">
          <Link href="/auth?mode=login" className="ux-press flex h-[48px] w-[150px] items-center justify-center rounded-[10px] border border-[#C3C8CB] font-[family-name:var(--font-onest)] text-[14px] font-semibold text-[#17181B]">Log in</Link>
          <Link href="/auth?mode=register" className="ux-press flex h-[48px] w-[170px] items-center justify-center rounded-[10px] bg-[#2B2C31] font-[family-name:var(--font-onest)] text-[14px] font-semibold text-white">Start Mixing</Link>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className="ux-press flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center lg:hidden"
        >
          <svg width="24" height="18" viewBox="0 0 24 18" fill="none" aria-hidden="true">
            <path d="M1 1H23M1 9H23M1 17H23" stroke="#17181B" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="ux-menu-grow absolute right-6 top-[74px] z-20 w-[180px] overflow-hidden rounded-[11px] bg-white shadow-[-7px_10px_16.8px_0px_rgba(0,0,0,0.1)] md:right-10 lg:hidden">
          <div className="flex flex-col items-start px-[16px] py-[16px]">
            {[
              { label: "Home", href: "/" },
              { label: "Blog", href: "/blog" },
              { label: "Log in", href: "/auth?mode=login" },
              { label: "Start Mixing", href: "/auth?mode=register" },
            ].map(({ label, href }) => (
              <Link key={label} href={href} onClick={() => setMenuOpen(false)} className="ux-press flex h-[40px] w-full items-center rounded-none px-[10px] text-left no-underline">
                <span className="whitespace-nowrap font-[family-name:var(--font-onest)] text-[14px] font-medium leading-[18px] text-black">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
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
    <footer className="w-full bg-white">
      <div className="mx-auto w-full max-w-[1280px] px-6 pb-8 pt-10 md:px-10 lg:px-[90px] lg:pb-[51px] lg:pt-[111px]">
        <div className="border-b border-[#E5DED2] pb-8 lg:pb-10">
          <div className="flex max-w-[278px] flex-col items-start gap-[12px]">
            <div className="origin-left scale-[0.95]">
              <LogoMark />
            </div>
            <p className="font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[162.5%] text-[#76787C]">
              Made for getting dressed, not guessing.
              <br />
              Preview the look before you commit.
            </p>
            <div className="flex items-center gap-[4px]">
              <span className="whitespace-nowrap font-[family-name:var(--font-onest)] text-[11.5px] font-medium leading-[17.83px] text-[#76787C] underline decoration-solid [text-underline-position:from-font]">Discover your style</span>
              <img src="/assets/icons/blog/arrow-discover.svg" alt="" className="h-[12px] w-[12px]" />
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 md:mt-10 lg:mt-10 lg:grid-cols-[0.7fr_0.7fr_1.25fr] lg:gap-8">
            <div className="flex flex-col gap-[10px]">
              <span className="font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase leading-[120%] tracking-[1.33px] text-[#76787C]">Product</span>
              <div className="flex flex-col gap-[8px]">
                {["Look builder", "How it works", "For designers"].map((t) => (
                  <span key={t} className="font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[19px] text-[#76787C]">{t}</span>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-end gap-[10px] text-right lg:items-start lg:text-left">
              <span className="font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase leading-[120%] tracking-[1.33px] text-[#76787C]">Studio</span>
              <div className="flex flex-col items-end gap-[8px] lg:items-start">
                {["Pricing", "Questions", "The journal"].map((t) => (
                  <span key={t} className="font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[19px] text-[#76787C]">{t}</span>
                ))}
              </div>
            </div>

            <div className="col-span-2 flex max-w-[336px] flex-col gap-[9px] lg:col-span-1">
              <span className="font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase leading-[120%] tracking-[1.33px] text-[#76787C]">Style notes, occasionally</span>
              <span className="font-[family-name:var(--font-dm-sans)] text-[11.5px] font-normal leading-[18.69px] text-[#76787C]">One thoughtful email a month. No noise, no urgency.</span>
              <form onSubmit={submit} noValidate className="ux-field flex h-[44px] w-full items-center gap-[4px] rounded-[8px] border border-[#E5E3E0] bg-[#F8F7F5] p-[4px]">
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); if (status) setStatus(null); }} placeholder="you@example.com" aria-label="Email address for style notes" aria-invalid={status ? "true" : undefined} className="min-w-0 flex-1 rounded-[4px] bg-transparent px-[8px] py-[7px] font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[16px] text-[#76787C] outline-none placeholder:text-[#76787C]" />
                <button type="submit" aria-label="Subscribe to style notes" className="ux-press flex h-[28px] w-[28px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] bg-[#22201C]">
                  <img src="/assets/icons/blog/arrow-footer.svg" alt="" className="h-[28px] w-[28px]" />
                </button>
              </form>
              {status && <p className="font-[family-name:var(--font-dm-sans)] text-[11px] leading-[16px] text-[#76787C]" role="status">{status}</p>}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                {["Instagram", "Pinterest", "LinkedIn"].map((t) => (
                  <span key={t} className="font-[family-name:var(--font-dm-sans)] text-[10.5px] font-normal leading-[16.27px] text-[#76787C]">{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-normal leading-[155%] text-[#9B9488]">© 2026 mixe studio. Style, made certain.</span>
            <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-normal leading-[155%] text-[#9B9488]">hello@mixe.studio</span>
          </div>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="ux-press hidden w-max items-center gap-2 sm:flex sm:self-auto">
            <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-normal uppercase leading-[120%] tracking-[1.4px] text-[#716A60]">Back to top</span>
            <img src="/assets/icons/blog/back-to-top.svg" alt="" className="h-[24px] w-[24px]" />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default function FindingYourPersonalStylePost() {
  return (
    <main className="w-full overflow-x-clip bg-[#F8F7F5] text-[#1A1A1A]">
      <Nav />

      <article className="mx-auto w-full max-w-[1280px] px-6 pb-16 pt-8 md:px-10 md:pb-20 lg:px-[80px] lg:pb-[112px] lg:pt-[38px]">
        <Link href="/blog" className="ux-press inline-flex items-center font-[family-name:var(--font-onest)] text-[12px] font-semibold leading-[15px] text-[#17181B]">
          Back to Blog
        </Link>

        <h1 className="mt-[36px] max-w-[911px] font-[family-name:var(--font-onest)] text-[22px] font-medium leading-[1.3] tracking-[0] text-black sm:mt-[52px] sm:text-[28px] sm:leading-[1.35] lg:text-[36px] lg:leading-[159%]">
          Finding Your Personal Style: Where Do You Begin?
        </h1>

        <p className="mt-[7px] max-w-[911px] font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[1.6] tracking-[0] text-black sm:text-[15px] lg:text-[16px] lg:leading-[195%]">
          Style &amp; Trends | 3 min read
        </p>

        <div className="mt-[39px] w-full max-w-[1121px] overflow-hidden">
          <img src="/assets/images/blog/finding-your-personal-style-hero.png" alt="A person in a mustard jacket with stylish accessories" className="h-auto w-full object-cover" />
        </div>

        <div className="mt-[38px] max-w-[1121px] font-[family-name:var(--font-onest)] text-[15px] font-light leading-[1.85] tracking-[0] text-[#17181B] text-justify sm:text-[17px] lg:text-left lg:text-[20px] lg:leading-[214%]">
          <p>Ever stood in front of your wardrobe, surrounded by clothes, and still felt like you had nothing to wear? You&apos;re not alone.</p>
          <p>Finding your personal style isn&apos;t about owning the latest trends or having an overflowing wardrobe. It&apos;s about discovering what you love, what makes you comfortable and what feels like you.</p>
          <p className="mt-[28px] sm:mt-[43px]"><span className="font-bold">1. Start with what you love</span></p>
          <p>Pay attention to the outfits, colours and styles you&apos;re naturally drawn to. Save pictures of looks you admire and look for patterns. You might discover you love minimal outfits, bold colours, relaxed fits or a mix of everything.</p>
          <p className="mt-[28px] sm:mt-[43px]"><span className="font-bold">2. Experiment with different combinations</span></p>
          <p>Don&apos;t be afraid to try something new. Mix colours, explore different pieces and step outside your usual choices. Sometimes, your favourite look is one you never thought you&apos;d try</p>
        </div>

        <div className="mt-[47px] flex max-w-[1121px] flex-col gap-8 lg:flex-row lg:items-start lg:gap-[44px]">
          <div className="max-w-[741px] font-[family-name:var(--font-onest)] text-[15px] font-light leading-[1.85] tracking-[0] text-[#17181B] text-justify sm:text-[17px] lg:text-left lg:text-[20px] lg:leading-[214%]">
            <p><span className="font-bold">3. Dress for yourself</span></p>
            <p>Trends come and go, but your personal style should feel authentic to you. Wear what makes you feel confident, comfortable and expressive. You don&apos;t have to follow every fashion rule to look good.</p>
            <p className="mt-[28px] sm:mt-[43px]"><span className="font-bold">4. Give yourself room to evolve</span></p>
            <p>Your style doesn&apos;t have to remain the same forever. As you discover new things, your preferences will change too. Let your wardrobe grow with you.</p>
            <p className="mt-[28px] sm:mt-[43px] font-bold">Your style, your rules.</p>
            <p>Finding your personal style is a journey of trying, discovering and creating. Enjoy the process, trust your instincts and don&apos;t be afraid to make every outfit your own.</p>
            <p>With Mixe, you can explore colours, experiment with combinations and discover new ways to express your style.</p>
          </div>
          <div className="w-full max-w-[387px] shrink-0 lg:pt-[0px]">
            <img src="/assets/images/blog/finding-your-personal-style-inline.png" alt="Two people standing together in coordinated outfits" className="h-auto w-full object-cover" />
          </div>
        </div>

        <div className="mt-[64px] max-w-[284px] font-[family-name:var(--font-onest)] text-[16px] leading-[1.8] tracking-[0] text-black sm:text-[18px] lg:text-[20px] lg:leading-[214%]">
          <p className="font-bold">Ready to find your mix?</p>
          <p className="font-normal underline decoration-solid [text-underline-position:from-font]">Explore your style with Mixe →</p>
        </div>
      </article>

      <Footer />
    </main>
  );
}
