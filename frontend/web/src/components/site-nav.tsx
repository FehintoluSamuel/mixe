"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { LogoMark } from "@/components/landing-page";
import { ARTICLES, getArticle, type Article } from "@/lib/articles";

const RECENT_KEY = "mixe:blog:recent";
const SEEN_KEY = "mixe:blog:seen";
const EMPTY_RECENT: string[] = [];
const EMPTY_SEEN: string[] = [];
const NEW_SLUGS = ARTICLES.filter((a) => a.isNew).map((a) => a.slug);

function useStoredState<T>(key: string, initial: T) {
  const subscribe = useCallback((cb: () => void) => {
    window.addEventListener("storage", cb);
    return () => window.removeEventListener("storage", cb);
  }, []);
  const getSnapshot = useCallback(() => {
    try { return window.localStorage.getItem(key); } catch { return null; }
  }, [key]);
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const value = useMemo(() => {
    if (raw === null) return initial;
    try { return JSON.parse(raw) as T; } catch { return initial; }
  }, [raw, initial]);
  const update = useCallback((next: T) => {
    try { window.localStorage.setItem(key, JSON.stringify(next)); } catch {}
    window.dispatchEvent(new StorageEvent("storage", { key }));
  }, [key]);
  return [value, update] as const;
}

function BlogMenuContent({
  currentSlug,
  recent,
  compact = false,
  onNavigate,
}: {
  currentSlug?: string;
  recent: string[];
  compact?: boolean;
  onNavigate: () => void;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = useMemo(
    () =>
      q
        ? ARTICLES.filter((a) =>
            `${a.title} ${a.category} ${a.blurb} ${a.readTime}`.toLowerCase().includes(q)
          )
        : ARTICLES,
    [q]
  );
  const featured = !q ? matches.find((a) => a.isNew) ?? matches[0] : undefined;
  const grouped = useMemo(() => {
    const map = new Map<string, Article[]>();
    for (const a of matches) {
      if (featured && a.slug === featured.slug) continue;
      const list = map.get(a.category) ?? [];
      list.push(a);
      map.set(a.category, list);
    }
    return Array.from(map.entries());
  }, [matches, featured]);

  const readAgain = recent
    .map((slug) => getArticle(slug))
    .filter((a): a is Article => Boolean(a) && a?.slug !== currentSlug)
    .slice(0, 2);

  return (
    <div className={compact ? "w-full" : "w-full"}>
      <div className={compact ? "px-4 pb-2 pt-3" : "px-4 pb-2 pt-4"}>
        <div className="ux-field flex h-[36px] w-full items-center gap-2 rounded-[8px] border border-[#E5DED2] bg-[#F8F7F5] px-3">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
            <circle cx="7" cy="7" r="5" stroke="#76787C" strokeWidth="1.4" />
            <path d="M11 11L14.5 14.5" stroke="#76787C" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles"
            aria-label="Search blog articles"
            className="min-w-0 flex-1 bg-transparent font-[family-name:var(--font-dm-sans)] text-[12.5px] text-[#17181B] outline-none placeholder:text-[#76787C]"
          />
        </div>
      </div>

      {readAgain.length > 0 && !q && (
        <div className="border-b border-[#E5DED2] px-4 pb-3 pt-1">
          <span className="font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase tracking-[1.33px] text-[#76787C]">Continue reading</span>
          <div className="mt-2 flex flex-col gap-1">
            {readAgain.map((a) => (
              <Link key={a.slug} href={`/blog/${a.slug}`} onClick={onNavigate} className="ux-press flex items-center gap-2 rounded-[6px] px-1 py-1.5 hover:bg-[#F8F7F5]">
                <img src={a.img} alt="" className="h-[32px] w-[32px] shrink-0 rounded-[5px] object-cover object-top" />
                <span className="min-w-0 flex-1 truncate font-[family-name:var(--font-onest)] text-[12px] font-medium text-[#17181B]">{a.title}</span>
                <span className="shrink-0 font-[family-name:var(--font-dm-sans)] text-[10px] text-[#76787C]">{a.readTime}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {featured && (
        <div className="border-b border-[#E5DED2] px-4 py-3">
          <span className="font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase tracking-[1.33px] text-[#76787C]">Editor&apos;s pick</span>
          <Link href={`/blog/${featured.slug}`} onClick={onNavigate} className="ux-press group mt-2 flex gap-3 rounded-[8px] p-1 hover:bg-[#F8F7F5]">
            <img src={featured.hero} alt="" className="h-[68px] w-[96px] shrink-0 rounded-[7px] object-cover object-top" />
            <div className="flex min-w-0 flex-col justify-center gap-1">
              <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-medium text-[#76787C]">{featured.category} · {featured.readTime}</span>
              <span className="line-clamp-2 font-[family-name:var(--font-onest)] text-[13px] font-medium leading-[18px] text-[#17181B] group-hover:underline">{featured.title}</span>
            </div>
          </Link>
        </div>
      )}

      <div className={compact ? "max-h-[320px] overflow-y-auto px-4 py-2" : "max-h-[420px] overflow-y-auto px-4 py-2"}>
        {grouped.length === 0 ? (
          <p className="px-1 py-4 font-[family-name:var(--font-dm-sans)] text-[12px] text-[#76787C]">No articles match &ldquo;{query}&rdquo;.</p>
        ) : (
          grouped.map(([category, list]) => (
            <div key={category} className="mb-3 last:mb-0">
              <Link href={`/blog?category=${encodeURIComponent(category)}`} onClick={onNavigate} className="ux-press inline-block pb-1 font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase tracking-[1.33px] text-[#76787C] hover:text-[#17181B] hover:underline">
                {category} →
              </Link>
              <div className="flex flex-col gap-0.5">
                {list.map((a) => (
                  <Link key={a.slug} href={`/blog/${a.slug}`} onClick={onNavigate} className="ux-press flex items-center gap-2.5 rounded-[6px] px-1 py-1.5 hover:bg-[#F8F7F5]">
                    <img src={a.img} alt="" className="h-[36px] w-[36px] shrink-0 rounded-[5px] object-cover object-top" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-[family-name:var(--font-onest)] text-[12px] font-medium leading-[16px] text-[#17181B]">{a.title}</span>
                      <span className="block font-[family-name:var(--font-dm-sans)] text-[10px] leading-[14px] text-[#76787C]">{a.readTime}</span>
                    </span>
                    {a.isNew && <span className="shrink-0 rounded-[9999px] bg-[#E4D7C4] px-1.5 py-[2px] font-[family-name:var(--font-dm-sans)] text-[9px] font-medium uppercase text-[#17181B]">New</span>}
                  </Link>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-[#E5DED2] px-4 py-2.5">
        <Link href="/blog" onClick={onNavigate} className="ux-press inline-flex items-center gap-1 font-[family-name:var(--font-onest)] text-[12px] font-semibold text-[#17181B] hover:underline">
          View all articles <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}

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
