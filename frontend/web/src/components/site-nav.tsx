"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/landing-page";
import { getArticle } from "@/lib/articles";
import {
  BlogMenuContent,
  EMPTY_RECENT,
  EMPTY_SEEN,
  NEW_SLUGS,
  RECENT_KEY,
  SEEN_KEY,
  useStoredState,
} from "@/components/blog-nav-menu";

export default function SiteNav({ progress }: { progress?: number }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [blogOpen, setBlogOpen] = useState(false);
  const [blogAccordion, setBlogAccordion] = useState(false);
  const [recent, setRecent] = useStoredState<string[]>(RECENT_KEY, EMPTY_RECENT);
  const [seen, setSeen] = useStoredState<string[]>(SEEN_KEY, EMPTY_SEEN);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const blogRef = useRef<HTMLDivElement | null>(null);
  const closeTimer = useRef<number | null>(null);

  const inBlog = pathname === "/blog" || pathname?.startsWith("/blog/");
  const currentArticle = pathname?.startsWith("/blog/") ? getArticle(pathname.split("/")[2] ?? "") : undefined;
  const hasNew = NEW_SLUGS.some((slug) => !seen.includes(slug));

  useEffect(() => {
    if (!currentArticle) return;
    const slug = currentArticle.slug;
    const frame = window.requestAnimationFrame(() => {
      setRecent([slug, ...recent.filter((s) => s !== slug)].slice(0, 3));
    });
    return () => window.cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentArticle?.slug]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setMenuOpen(false);
      setBlogOpen(false);
      setBlogAccordion(false);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen && !blogOpen) return;
    const closeOnOutside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target) || blogRef.current?.contains(target)) return;
      setMenuOpen(false);
      setBlogOpen(false);
    };
    const closeOnKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenuOpen(false); setBlogOpen(false); }
    };
    const closeOnResize = () => { setMenuOpen(false); setBlogOpen(false); };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnKey);
    window.addEventListener("resize", closeOnResize);
    window.addEventListener("orientationchange", closeOnResize);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnKey);
      window.removeEventListener("resize", closeOnResize);
      window.removeEventListener("orientationchange", closeOnResize);
    };
  }, [menuOpen, blogOpen]);

  const openBlog = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setBlogOpen(true);
    setSeen(NEW_SLUGS);
  };
  const scheduleCloseBlog = () => {
    closeTimer.current = window.setTimeout(() => setBlogOpen(false), 140);
  };
  const closeAll = () => { setMenuOpen(false); setBlogOpen(false); setBlogAccordion(false); };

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
          <div
            ref={blogRef}
            className="relative"
            onMouseEnter={openBlog}
            onMouseLeave={scheduleCloseBlog}
          >
            <Link
              href="/blog"
              aria-expanded={blogOpen}
              aria-haspopup="true"
              onClick={() => { setBlogOpen((v) => !v); setSeen(NEW_SLUGS); }}
              className={`ux-press flex h-[40px] items-center gap-1.5 rounded-[9999px] px-[12px] font-[family-name:var(--font-noto-sans)] text-[14px] leading-[22px] ${inBlog ? "bg-[#F8F7F5] font-medium text-[#17181B]" : "font-normal text-[#1A1A1A]"}`}
            >
              Blog
              {hasNew && <span aria-label="New articles" className="h-[6px] w-[6px] rounded-full bg-[#B94B45]" />}
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true" className={`transition-transform ${blogOpen ? "rotate-180" : ""}`}>
                <path d="M1 1L5 5L9 1" stroke="#1A1A1A" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            {blogOpen && (
              <div onMouseEnter={openBlog} onMouseLeave={scheduleCloseBlog} className="ux-menu-grow absolute left-1/2 top-[48px] z-30 w-[380px] -translate-x-1/2 overflow-hidden rounded-[12px] border border-[#E5DED2] bg-white shadow-[0_14px_40px_rgba(0,0,0,0.12)]">
                <BlogMenuContent currentSlug={currentArticle?.slug} recent={recent} onNavigate={closeAll} />
              </div>
            )}
          </div>
          <Link href="/#pricing" className="ux-press flex h-[40px] items-center justify-center rounded-[9999px] px-[12px] font-[family-name:var(--font-noto-sans)] text-[14px] font-normal leading-[22px] text-[#1A1A1ABF]">Pricing</Link>
        </nav>

        <div className="hidden items-center gap-[14px] lg:flex">
          <Link href="/auth?mode=login" className="ux-press flex h-[48px] w-[150px] items-center justify-center rounded-[10px] border border-[#C3C8CB] font-[family-name:var(--font-onest)] text-[14px] font-semibold text-[#17181B]">Log in</Link>
          <Link href="/auth?mode=register" className="ux-press flex h-[48px] w-[170px] items-center justify-center rounded-[10px] bg-[#2B2C31] font-[family-name:var(--font-onest)] text-[14px] font-semibold text-white">Start Mixing</Link>
        </div>

        <button
          ref={triggerRef}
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

      {currentArticle && (
        <div className="border-t border-[#E5DED2] bg-[#F8F7F5]">
          <nav aria-label="Breadcrumb" className="mx-auto flex h-[34px] w-full max-w-[1280px] items-center gap-2 overflow-hidden px-6 font-[family-name:var(--font-dm-sans)] text-[11px] text-[#76787C] md:px-10 lg:px-[54px]">
            <Link href="/blog" className="ux-press shrink-0 hover:text-[#17181B] hover:underline">Blog</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/blog?category=${encodeURIComponent(currentArticle.category)}`} className="ux-press shrink-0 hover:text-[#17181B] hover:underline">{currentArticle.category}</Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-[#17181B]">{currentArticle.title}</span>
          </nav>
        </div>
      )}

      {menuOpen && (
        <div ref={menuRef} className="ux-menu-grow absolute right-6 top-[74px] z-20 w-[min(340px,calc(100vw-48px))] overflow-hidden rounded-[11px] bg-white shadow-[-7px_10px_16.8px_0px_rgba(0,0,0,0.1)] md:right-10 lg:hidden">
          <div className="flex flex-col px-4 py-3">
            <button type="button" aria-expanded={blogAccordion} onClick={() => { setBlogAccordion((v) => !v); setSeen(NEW_SLUGS); }} className="ux-press flex h-[40px] w-full items-center justify-between rounded-[6px] px-2 text-left">
              <span className={`flex items-center gap-1.5 font-[family-name:var(--font-onest)] text-[14px] font-medium leading-[18px] ${inBlog ? "text-[#17181B]" : "text-black"}`}>
                Blog
                {hasNew && <span aria-label="New articles" className="h-[6px] w-[6px] rounded-full bg-[#B94B45]" />}
              </span>
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true" className={`transition-transform ${blogAccordion ? "rotate-180" : ""}`}>
                <path d="M1 1L5 5L9 1" stroke="#1A1A1A" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {blogAccordion && (
              <div className="-mx-4 border-y border-[#E5DED2] bg-[#FCFBF9]">
                <BlogMenuContent currentSlug={currentArticle?.slug} recent={recent} compact onNavigate={closeAll} />
              </div>
            )}
            {[
              { label: "Products", href: "/#products" },
              { label: "Pricing", href: "/#pricing" },
              { label: "Log in", href: "/auth?mode=login" },
              { label: "Start Mixing", href: "/auth?mode=register" },
            ].map(({ label, href }) => (
              <Link key={label} href={href} onClick={closeAll} className="ux-press flex h-[40px] w-full items-center rounded-[6px] px-2 text-left no-underline">
                <span className="whitespace-nowrap font-[family-name:var(--font-onest)] text-[14px] font-medium leading-[18px] text-black">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {progress !== undefined && (
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-transparent" role="progressbar" aria-label="Reading progress" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full origin-left bg-[#2B2C31] ease-out" style={{ width: `${progress}%`, transition: "width 120ms ease-out" }} />
        </div>
      )}
    </header>
  );
}
