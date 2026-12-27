"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/landing-page";

const SECTIONS = [
  { id: "start-with-what-you-love", label: "1. Start with what you love" },
  { id: "experiment-with-combinations", label: "2. Experiment with different combinations" },
  { id: "dress-for-yourself", label: "3. Dress for yourself" },
  { id: "room-to-evolve", label: "4. Give yourself room to evolve" },
];

const RELATED_POSTS = [
  {
    slug: "rethinking-traditional-fashion",
    img: "/assets/images/blog/blog-card-02.webp",
    title: "Rethinking Traditional Fashion: Old Styles, New Expressions",
  },
  {
    slug: "the-art-of-colour-coordination",
    img: "/assets/images/blog/blog-card-03.webp",
    title: "The Art of Colour Coordination: Making Every Shade Count",
  },
  {
    slug: "its-all-in-the-details",
    img: "/assets/images/blog/blog-card-04.webp",
    title: "It's All in the Details: How Accessories Complete an Outfit",
  },
];

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.08, rootMargin: "0px 0px -32px 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`ux-reveal ${className}`} data-visible={visible} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function Nav({ progress }: { progress: number }) {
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

      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-transparent" role="progressbar" aria-label="Reading progress" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full origin-left bg-[#2B2C31] ease-out" style={{ width: `${progress}%`, transition: "width 120ms ease-out" }} />
      </div>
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
            <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-normal leading-[155%] text-[#76787C]">© 2026 mixe studio. Style, made certain.</span>
            <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-normal leading-[155%] text-[#76787C]">hello@mixe.studio</span>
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

type ZoomImage = { src: string; alt: string; caption: string };

function Lightbox({ image, onClose }: { image: ZoomImage; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="ux-fade fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={image.alt}
      onClick={onClose}
    >
      <button type="button" onClick={onClose} aria-label="Close image" className="ux-press absolute right-5 top-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3 3L15 15M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
      </button>
      <figure className="flex max-h-full max-w-[1100px] flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
        <img src={image.src} alt={image.alt} className="max-h-[82vh] w-auto max-w-full rounded-[6px] object-contain" />
        <figcaption className="font-[family-name:var(--font-dm-sans)] text-[12px] leading-[18px] text-white/80">{image.caption}</figcaption>
      </figure>
    </div>
  );
}

export default function FindingYourPersonalStylePost() {
  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string>(SECTIONS[0].id);
  const [tocOpen, setTocOpen] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [zoom, setZoom] = useState<ZoomImage | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
      let current = SECTIONS[0].id;
      for (const section of SECTIONS) {
        const el = document.getElementById(section.id);
        if (el && el.getBoundingClientRect().top <= 180) current = section.id;
      }
      setActiveSection(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try { setSaved(window.localStorage.getItem("mixe:saved:finding-your-personal-style") === "1"); } catch {}
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTocOpen(false);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Link copied to clipboard");
    } catch {
      showToast("Couldn't copy the link");
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Finding Your Personal Style: Where Do You Begin?", url: window.location.href });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    await copyLink();
  };

  const toggleSave = () => {
    const next = !saved;
    setSaved(next);
    try { window.localStorage.setItem("mixe:saved:finding-your-personal-style", next ? "1" : "0"); } catch {}
    showToast(next ? "Saved for later" : "Removed from saved");
  };

  const bodySize = largeText
    ? "text-[17px] sm:text-[19px] lg:text-[23px]"
    : "text-[15px] sm:text-[17px] lg:text-[20px]";

  return (
    <main className="w-full overflow-x-clip bg-[#F8F7F5] text-[#1A1A1A]">
      <a href="#article-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-[8px] focus:bg-[#2B2C31] focus:px-4 focus:py-2 focus:text-[13px] focus:text-white">Skip to content</a>
      <Nav progress={progress} />

      <article id="article-content" className="relative mx-auto w-full max-w-[1280px] px-6 pb-16 pt-8 md:px-10 md:pb-20 lg:px-[80px] lg:pb-[112px] lg:pt-[38px]">
        <Reveal>
          <Link href="/blog" className="ux-press inline-flex items-center font-[family-name:var(--font-onest)] text-[12px] font-semibold leading-[15px] text-[#17181B]">
            Back to Blog
          </Link>

          <h1 className="mt-[36px] max-w-[911px] font-[family-name:var(--font-onest)] text-[22px] font-medium leading-[1.3] tracking-[0] text-black sm:mt-[52px] sm:text-[28px] sm:leading-[1.35] lg:text-[36px] lg:leading-[159%]">
            Finding Your Personal Style: Where Do You Begin?
          </h1>

          <p className="mt-[7px] max-w-[911px] font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[1.6] tracking-[0] text-black sm:text-[15px] lg:text-[16px] lg:leading-[195%]">
            Style &amp; Trends | 3 min read
          </p>
        </Reveal>

        <Reveal delay={60} className="mt-5 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setTocOpen((v) => !v)} aria-expanded={tocOpen} aria-controls="article-toc" className="ux-press inline-flex h-[34px] cursor-pointer items-center gap-2 rounded-[9999px] border border-[#E5DED2] bg-white px-[14px] font-[family-name:var(--font-dm-sans)] text-[12px] font-medium text-[#17181B] min-[1600px]:hidden">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 3.5H12M2 7H12M2 10.5H9" stroke="#17181B" strokeWidth="1.2" strokeLinecap="round" /></svg>
            In this article
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" className={`transition-transform duration-200 ${tocOpen ? "rotate-180" : ""}`}><path d="M2 3.5L5 6.5L8 3.5" stroke="#17181B" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="inline-flex h-[34px] items-center overflow-hidden rounded-[9999px] border border-[#E5DED2] bg-white">
            <button type="button" onClick={() => setLargeText(false)} aria-pressed={!largeText} aria-label="Standard text size" className={`ux-press flex h-full cursor-pointer items-center px-[12px] font-[family-name:var(--font-dm-sans)] text-[12px] font-medium ${!largeText ? "bg-[#2B2C31] text-white" : "text-[#76787C]"}`}>A</button>
            <button type="button" onClick={() => setLargeText(true)} aria-pressed={largeText} aria-label="Larger text size" className={`ux-press flex h-full cursor-pointer items-center px-[12px] font-[family-name:var(--font-dm-sans)] text-[15px] font-medium ${largeText ? "bg-[#2B2C31] text-white" : "text-[#76787C]"}`}>A+</button>
          </div>
          <button type="button" onClick={toggleSave} aria-pressed={saved} className="ux-press inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[9999px] border border-[#E5DED2] bg-white px-[14px] font-[family-name:var(--font-dm-sans)] text-[12px] font-medium text-[#17181B]">
            <svg width="13" height="13" viewBox="0 0 14 14" fill={saved ? "#2B2C31" : "none"} aria-hidden="true"><path d="M3.5 2H10.5V12.5L7 10L3.5 12.5V2Z" stroke="#2B2C31" strokeWidth="1.2" strokeLinejoin="round" /></svg>
            {saved ? "Saved" : "Save"}
          </button>
          <button type="button" onClick={copyLink} className="ux-press inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[9999px] border border-[#E5DED2] bg-white px-[14px] font-[family-name:var(--font-dm-sans)] text-[12px] font-medium text-[#17181B]">
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M5.5 8.5L8.5 5.5M6 4L7.2 2.8A2.4 2.4 0 0110.6 6.2L9.4 7.4M8 10L6.8 11.2A2.4 2.4 0 013.4 7.8L4.6 6.6" stroke="#17181B" strokeWidth="1.2" strokeLinecap="round" /></svg>
            Copy link
          </button>
          <button type="button" onClick={share} className="ux-press inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[9999px] border border-[#E5DED2] bg-white px-[14px] font-[family-name:var(--font-dm-sans)] text-[12px] font-medium text-[#17181B]">
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M7 9.5V2M7 2L4.2 4.8M7 2L9.8 4.8M2.5 8.5V11.5H11.5V8.5" stroke="#17181B" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Share
          </button>
        </Reveal>

        {tocOpen && (
          <div id="article-toc" className="ux-menu-grow mt-3 max-w-[420px] overflow-hidden rounded-[12px] border border-[#E5DED2] bg-white p-3 min-[1600px]:hidden">
            <span className="block px-2 pb-2 font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase tracking-[1.33px] text-[#76787C]">In this article</span>
            <div className="flex flex-col">
              {SECTIONS.map((section) => (
                <button key={section.id} type="button" onClick={() => jumpTo(section.id)} className={`ux-press cursor-pointer rounded-[6px] px-2 py-2 text-left font-[family-name:var(--font-dm-sans)] text-[12.5px] leading-[18px] ${activeSection === section.id ? "bg-[#F8F7F5] font-medium text-[#17181B]" : "text-[#76787C]"}`}>
                  {section.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <aside aria-label="Table of contents" className="hidden min-[1600px]:fixed min-[1600px]:right-6 min-[1600px]:top-1/2 min-[1600px]:z-30 min-[1600px]:block min-[1600px]:w-[196px] min-[1600px]:-translate-y-1/2 min-[1600px]:rounded-[12px] min-[1600px]:border min-[1600px]:border-[#E5DED2] min-[1600px]:bg-white min-[1600px]:p-4">
          <span className="block pb-3 font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase tracking-[1.33px] text-[#76787C]">In this article</span>
          <div className="flex flex-col gap-1 border-l border-[#E5DED2]">
            {SECTIONS.map((section) => (
              <button key={section.id} type="button" onClick={() => jumpTo(section.id)} className={`ux-press -ml-px cursor-pointer border-l-2 py-1.5 pl-3 text-left font-[family-name:var(--font-dm-sans)] text-[12px] leading-[17px] ${activeSection === section.id ? "border-[#2B2C31] font-medium text-[#17181B]" : "border-transparent text-[#76787C] hover:text-[#17181B]"}`}>
                {section.label}
              </button>
            ))}
          </div>
        </aside>

        <Reveal delay={80} className="mt-[39px]">
          <figure className="w-full max-w-[1121px]">
            <button type="button" onClick={() => setZoom({ src: "/assets/images/blog/finding-your-personal-style-hero.png", alt: "A person in a mustard jacket with stylish accessories", caption: "Start by noticing what you are naturally drawn to." })} aria-label="Zoom in on hero image" className="ux-press block w-full cursor-zoom-in overflow-hidden">
              <img src="/assets/images/blog/finding-your-personal-style-hero.png" alt="A person in a mustard jacket with stylish accessories" className="h-auto w-full object-cover" />
            </button>
            <figcaption className="mt-2 font-[family-name:var(--font-dm-sans)] text-[11px] leading-[16px] text-[#76787C]">Start by noticing what you are naturally drawn to. Tap to enlarge.</figcaption>
          </figure>
        </Reveal>

        <Reveal delay={100}>
          <div className={`mt-[38px] max-w-[1121px] font-[family-name:var(--font-onest)] font-light leading-[1.85] tracking-[0] text-[#17181B] text-justify lg:leading-[214%] ${bodySize} sm:text-justify lg:text-left`}>
            <p>Ever stood in front of your wardrobe, surrounded by clothes, and still felt like you had nothing to wear? You&apos;re not alone.</p>
            <p>Finding your personal style isn&apos;t about owning the latest trends or having an overflowing wardrobe. It&apos;s about discovering what you love, what makes you comfortable and what feels like you.</p>
            <p id="start-with-what-you-love" className="mt-[28px] scroll-mt-[140px] sm:mt-[43px]"><span className="font-bold">1. Start with what you love</span></p>
            <p>Pay attention to the outfits, colours and styles you&apos;re naturally drawn to. Save pictures of looks you admire and look for patterns. You might discover you love minimal outfits, bold colours, relaxed fits or a mix of everything.</p>
            <p id="experiment-with-combinations" className="mt-[28px] scroll-mt-[140px] sm:mt-[43px]"><span className="font-bold">2. Experiment with different combinations</span></p>
            <p>Don&apos;t be afraid to try something new. Mix colours, explore different pieces and step outside your usual choices. Sometimes, your favourite look is one you never thought you&apos;d try</p>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="mt-[47px] flex max-w-[1121px] flex-col gap-8 lg:flex-row lg:items-start lg:gap-[44px]">
            <div className={`max-w-[741px] font-[family-name:var(--font-onest)] font-light leading-[1.85] tracking-[0] text-[#17181B] text-justify lg:leading-[214%] ${bodySize} sm:text-justify lg:text-left`}>
              <p id="dress-for-yourself" className="scroll-mt-[140px]"><span className="font-bold">3. Dress for yourself</span></p>
              <p>Trends come and go, but your personal style should feel authentic to you. Wear what makes you feel confident, comfortable and expressive. You don&apos;t have to follow every fashion rule to look good.</p>
              <p id="room-to-evolve" className="mt-[28px] scroll-mt-[140px] sm:mt-[43px]"><span className="font-bold">4. Give yourself room to evolve</span></p>
              <p>Your style doesn&apos;t have to remain the same forever. As you discover new things, your preferences will change too. Let your wardrobe grow with you.</p>
              <p className="mt-[28px] font-bold sm:mt-[43px]">Your style, your rules.</p>
              <p>Finding your personal style is a journey of trying, discovering and creating. Enjoy the process, trust your instincts and don&apos;t be afraid to make every outfit your own.</p>
              <p>With Mixe, you can explore colours, experiment with combinations and discover new ways to express your style.</p>
            </div>
            <figure className="w-full max-w-[387px] shrink-0">
              <button type="button" onClick={() => setZoom({ src: "/assets/images/blog/finding-your-personal-style-inline.png", alt: "Two people standing together in coordinated outfits", caption: "Coordinated outfits are built one piece at a time." })} aria-label="Zoom in on inline image" className="ux-press block w-full cursor-zoom-in overflow-hidden">
                <img src="/assets/images/blog/finding-your-personal-style-inline.png" alt="Two people standing together in coordinated outfits" className="h-auto w-full object-cover" />
              </button>
              <figcaption className="mt-2 font-[family-name:var(--font-dm-sans)] text-[11px] leading-[16px] text-[#76787C]">Coordinated outfits are built one piece at a time. Tap to enlarge.</figcaption>
            </figure>
          </div>
        </Reveal>

        <Reveal delay={140} className={`mt-[64px] max-w-[284px] font-[family-name:var(--font-onest)] leading-[1.8] tracking-[0] text-black sm:text-[18px] lg:text-[20px] lg:leading-[214%] ${largeText ? "text-[18px]" : "text-[16px]"}`}>
          <p className="font-bold">Ready to find your mix?</p>
          <Link href="/" className="ux-press inline-block font-normal underline decoration-solid [text-underline-position:from-font]">Explore your style with Mixe →</Link>
        </Reveal>

        <Reveal delay={120} className="mt-20 border-t border-[#E5DED2] pt-12 lg:mt-24">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-[family-name:var(--font-onest)] text-[24px] font-medium leading-[1.3] text-black sm:text-[28px]">Keep reading</h2>
            <Link href="/blog" className="ux-press whitespace-nowrap font-[family-name:var(--font-dm-sans)] text-[12px] font-medium text-[#17181B] underline decoration-solid [text-underline-position:from-font]">All articles</Link>
          </div>
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {RELATED_POSTS.map((post) => (
              <Link key={post.slug} href="/blog" className="ux-press group flex flex-col overflow-hidden rounded-[12px] border border-[#E5DED2] bg-white no-underline">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#F8F7F5]">
                  <img src={post.img} alt="" className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]" />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <h3 className="font-[family-name:var(--font-onest)] text-[16px] font-medium leading-[1.35] text-black">{post.title}</h3>
                  <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-dm-sans)] text-[11px] font-medium text-[#76787C]">Read on the journal <span aria-hidden="true">→</span></span>
                </div>
              </Link>
            ))}
          </div>
        </Reveal>
      </article>

      <Footer />

      {zoom && <Lightbox image={zoom} onClose={() => setZoom(null)} />}

      {toast && (
        <div role="status" className="ux-fade fixed bottom-6 left-1/2 z-[110] -translate-x-1/2 rounded-[9999px] bg-[#2B2C31] px-5 py-2.5 font-[family-name:var(--font-dm-sans)] text-[12px] font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
          {toast}
        </div>
      )}
    </main>
  );
}
