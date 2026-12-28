"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { ARTICLES, getArticle, type Article } from "@/lib/articles";

export const RECENT_KEY = "mixe:blog:recent";
export const SEEN_KEY = "mixe:blog:seen";
export const EMPTY_RECENT: string[] = [];
export const EMPTY_SEEN: string[] = [];
export const NEW_SLUGS = ARTICLES.filter((a) => a.isNew).map((a) => a.slug);

export function useStoredState<T>(key: string, initial: T) {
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

export function BlogMenuContent({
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
    <div className="w-full">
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
