"use client";

import Link from "next/link";
import { useState } from "react";
import { LogoMark } from "@/components/landing-page";

const POSTS = [
  {
    slug: "finding-your-personal-style",
    img: "/assets/images/blog/blog-card-01.webp",
    title: "Finding Your Personal Style: Where Do You Begin?",
    body: "Discover how to explore your preferences, experiment with different looks and build a wardrobe that feels like you.",
  },
  {
    slug: "rethinking-traditional-fashion",
    img: "/assets/images/blog/blog-card-02.webp",
    title: "Rethinking Traditional Fashion: Old Styles, New Expressions",
    body: "Explore how traditional fabrics, colours and silhouettes can inspire fresh and contemporary looks.",
  },
  {
    slug: "the-art-of-colour-coordination",
    img: "/assets/images/blog/blog-card-03.webp",
    title: "The Art of Colour Coordination: Making Every Shade Count",
    body: "Learn how to combine colours, create visual balance and bring your outfits together effortlessly",
  },
  {
    slug: "its-all-in-the-details",
    img: "/assets/images/blog/blog-card-04.webp",
    title: "It's All in the Details: How Accessories Complete an Outfit",
    body: "From shoes to bags and jewellery, discover how the little details can transform your overall look.",
  },
  {
    slug: "from-inspiration-to-outfit",
    img: "/assets/images/blog/blog-card-05.webp",
    title: "From Inspiration to Outfit: Bringing Your Ideas to Life",
    body: "Turn the outfits you imagine into something tangible through thoughtful styling and creative combinations.",
  },
  {
    slug: "beyond-black-and-white",
    img: "/assets/images/blog/blog-card-06.webp",
    title: "Beyond Black and White: Getting Creative with Colours",
    body: "Step outside your usual colour choices and discover unexpected combinations worth experimenting with.",
  },
];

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

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function NewsletterForm({ compact = false }: { compact?: boolean }) {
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
    <div className={compact ? "w-full" : "w-full max-w-[352px]"}>
      <form onSubmit={submit} noValidate className="ux-field flex h-[56px] w-full items-center gap-[4px] rounded-[8px] border border-[#E5E3E0] bg-white p-[4px] pt-[7px]">
        <input
          type="email"
          name="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); if (status) setStatus(null); }}
          placeholder="you@example.com"
          aria-label="Email address for Mixe posts"
          aria-invalid={status ? "true" : undefined}
          className="min-w-0 flex-1 rounded-[4px] bg-transparent px-[8px] py-[7px] font-[family-name:var(--font-dm-sans)] text-[14px] font-normal leading-[18px] text-[#76787C] outline-none placeholder:text-[#76787C]"
        />
        <button type="submit" aria-label="Subscribe to Mixe posts" className="ux-press flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] bg-[#22201C]">
          <img src="/assets/icons/blog/arrow-newsletter.svg" alt="" className="h-[40px] w-[40px]" />
        </button>
      </form>
      {status && <p className="mt-2 font-[family-name:var(--font-dm-sans)] text-[11px] leading-[16px] text-[#76787C]" role="status">{status}</p>}
    </div>
  );
}

export default function BlogPage() {
  return (
    <main className="w-full overflow-x-clip bg-[#F8F7F5] text-[#1A1A1A]">
      <Nav />

      <section className="relative w-full overflow-hidden bg-[#140606]">
        <div className="relative mx-auto h-[420px] w-full max-w-[1280px] sm:h-[480px] md:h-[560px] lg:h-[618px]">
          <img src="/assets/images/blog/blog-hero.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-[center_20%]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,6,6,0.08)_0%,rgba(20,6,6,0.18)_45%,rgba(20,6,6,0.42)_100%)] lg:bg-none" />
          <div className="absolute inset-x-0 bottom-0 flex justify-end px-6 pb-10 sm:px-10 md:px-12 lg:px-[68px] lg:pb-[122px]">
            <div className="ux-enter flex w-full max-w-[328px] flex-col items-end gap-[7px]" style={{ animationDelay: "80ms" }}>
              <h1 className="w-full text-right font-[family-name:var(--font-onest)] text-[34px] font-normal leading-[1.15] text-white sm:text-[40px] sm:leading-[53px]">
                Explore <span className="font-[family-name:var(--font-playfair-display)] italic">Our</span> Blog
              </h1>
              <p className="w-full text-right font-[family-name:var(--font-onest)] text-[15px] font-normal leading-[103.98%] text-[#C3C8CB]">Explore our blog for insights, ideas, and expert perspectives on fashion, styling and mixing</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1280px] px-6 py-14 md:px-10 md:py-16 lg:px-[69px] lg:pb-[101px] lg:pt-[87px]">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
          <div className="ux-enter flex max-w-[366px] flex-col items-start gap-[9px]" style={{ animationDelay: "140ms" }}>
            <h2 className="font-[family-name:var(--font-onest)] text-[32px] font-bold leading-[131%] tracking-[-1%] text-[#2B2C31]">
              The <span className="font-[family-name:var(--font-playfair-display)] font-semibold italic">Mixe</span> posts
            </h2>
            <p className="font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[141%] tracking-[-1%] text-[#76787C]">Stay in the loop with the latest updates, insights, and trends delivered straight to you.</p>
          </div>
          <div className="ux-enter w-full max-w-[352px] lg:pt-[20px]" style={{ animationDelay: "200ms" }}>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-10 lg:mt-[87px] lg:grid-cols-3 lg:gap-x-[36px] lg:gap-y-[38px]">
          {POSTS.map((post, index) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="ux-enter ux-press group flex min-w-0 flex-col rounded-[12px] bg-white p-5 sm:p-6 lg:min-h-[342px]" style={{ animationDelay: `${260 + index * 60}ms` }}>
              <img src={post.img} alt="" className="h-[220px] w-full rounded-[8px] object-cover object-top sm:h-[240px] lg:h-[100px] lg:w-[100px]" />
              <div className="mt-5 flex flex-col gap-[11px] lg:mt-[37px] lg:max-w-[307px]">
                <h3 className="font-[family-name:var(--font-onest)] text-[20px] font-medium leading-[139%] tracking-[-1%] text-black">{post.title}</h3>
                <p className="font-[family-name:var(--font-onest)] text-[14px] font-light leading-[164%] tracking-[-1%] text-[#2B2C31]">{post.body}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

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
                <form onSubmit={(e) => e.preventDefault()} noValidate className="ux-field flex h-[44px] w-full items-center gap-[4px] rounded-[8px] border border-[#E5E3E0] bg-[#F8F7F5] p-[4px]">
                  <input type="email" placeholder="you@example.com" aria-label="Email address for style notes" className="min-w-0 flex-1 rounded-[4px] bg-transparent px-[8px] py-[7px] font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[16px] text-[#76787C] outline-none placeholder:text-[#76787C]" />
                  <button type="submit" aria-label="Subscribe to style notes" className="ux-press flex h-[28px] w-[28px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] bg-[#22201C]">
                    <img src="/assets/icons/blog/arrow-footer.svg" alt="" className="h-[28px] w-[28px]" />
                  </button>
                </form>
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
    </main>
  );
}
