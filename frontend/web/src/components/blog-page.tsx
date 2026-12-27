"use client";

import Link from "next/link";
import { useState } from "react";
import SiteNav from "@/components/site-nav";
import SiteFooter from "@/components/site-footer";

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
      <SiteNav />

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

      <SiteFooter />
    </main>
  );
}
