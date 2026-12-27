"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/landing-page";
import SiteNav from "@/components/site-nav";

const SECTIONS = [
  { id: "refresh-with-design", label: "1. Refresh with design" },
  { id: "play-with-colour", label: "2. Play with colour" },
  { id: "let-details-speak", label: "3. Let the details speak" },
  { id: "find-inspiration-everywhere", label: "4. Find inspiration everywhere" },
  { id: "room-to-experiment", label: "5. Room to experiment" },
];

const RELATED_POSTS = [
  {
    slug: "finding-your-personal-style",
    img: "/assets/images/blog/blog-card-01.webp",
    title: "Finding Your Personal Style: Where Do You Begin?",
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
    if (typeof IntersectionObserver === "undefined") {
      const frame = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0, rootMargin: "0px 0px 40px 0px" });
    observer.observe(el);
    const fallback = window.setTimeout(() => setVisible(true), 900);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <div ref={ref} className={`ux-reveal ${className}`} data-visible={visible} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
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

type ZoomImage = { src: string; alt: string; caption: string };

function Lightbox({ image, onClose }: { image: ZoomImage; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.alt}
      className="ux-fade fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 sm:p-8"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <button type="button" onClick={onClose} aria-label="Close image" className="ux-press absolute right-5 top-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M2 2L16 16M16 2L2 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
      </button>
      <figure className="flex max-h-full w-full max-w-[1120px] flex-col items-center">
        <img src={image.src} alt={image.alt} className="max-h-[82vh] w-auto max-w-full rounded-[6px] object-contain" />
        <figcaption className="mt-4 text-center font-[family-name:var(--font-dm-sans)] text-[12px] leading-[18px] text-white/80">{image.caption}</figcaption>
      </figure>
    </div>
  );
}

export default function RethinkingTraditionalFashionPost() {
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
      try {
        setSaved(window.localStorage.getItem("mixe:saved:rethinking-traditional-fashion") === "1");
        setLargeText(window.localStorage.getItem("mixe:text-size:rethinking-traditional-fashion") === "large");
      } catch {}
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTocOpen(false);
  };

  const copyText = async (text: string): Promise<boolean> => {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch {}
    }
    try {
      const field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      field.setSelectionRange(0, field.value.length);
      const ok = document.execCommand("copy");
      document.body.removeChild(field);
      return ok;
    } catch {
      return false;
    }
  };

  const copyLink = async () => {
    const ok = await copyText(window.location.href);
    showToast(ok ? "Link copied to clipboard" : "Copy blocked by this browser — use the address bar");
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Rethinking Traditional Fashion: Old Styles, New Expressions", url: window.location.href });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    await copyLink();
  };

  const setSize = (large: boolean) => {
    setLargeText(large);
    try { window.localStorage.setItem("mixe:text-size:rethinking-traditional-fashion", large ? "large" : "standard"); } catch {}
  };

  const toggleSave = () => {
    const next = !saved;
    setSaved(next);
    try { window.localStorage.setItem("mixe:saved:rethinking-traditional-fashion", next ? "1" : "0"); } catch {}
    showToast(next ? "Saved for later" : "Removed from saved");
  };

  const bodySize = largeText
    ? "text-[17px] sm:text-[19px] lg:text-[23px]"
    : "text-[15px] sm:text-[17px] lg:text-[20px]";

  return (
    <main className="w-full overflow-x-clip bg-[#F8F7F5] text-[#1A1A1A]">
      <a href="#article-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-[8px] focus:bg-[#2B2C31] focus:px-4 focus:py-2 focus:text-[13px] focus:text-white">Skip to content</a>
      <SiteNav progress={progress} />

      <article id="article-content" className="relative mx-auto w-full max-w-[1280px] px-6 pb-16 pt-8 md:px-10 md:pb-20 lg:px-[80px] lg:pb-[112px] lg:pt-[38px]">
        <Reveal>
          <Link href="/blog" className="ux-press inline-flex items-center font-[family-name:var(--font-onest)] text-[12px] font-semibold leading-[15px] text-[#17181B]">
            Back to Blog
          </Link>

          <h1 className="mt-[36px] max-w-[911px] font-[family-name:var(--font-onest)] text-[22px] font-medium leading-[1.3] tracking-[0] text-black sm:mt-[52px] sm:text-[28px] sm:leading-[1.35] lg:text-[36px] lg:leading-[159%]">
            Rethinking Traditional Fashion: Old Styles, New Expressions
          </h1>

          <p className="mt-[7px] max-w-[911px] font-[family-name:var(--font-onest)] text-[13px] font-semibold leading-[1.6] tracking-[0] text-black sm:text-[15px] lg:text-[16px] lg:leading-[195%]">
            Traditional wear | 4 min read
          </p>
        </Reveal>

        <Reveal delay={60} className="mt-5 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setTocOpen((v) => !v)} aria-expanded={tocOpen} aria-controls="article-toc" className="ux-press inline-flex h-[34px] cursor-pointer items-center gap-2 rounded-[9999px] border border-[#E5DED2] bg-white px-[14px] font-[family-name:var(--font-dm-sans)] text-[12px] font-medium text-[#17181B]">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 3.5H12M2 7H12M2 10.5H9" stroke="#17181B" strokeWidth="1.2" strokeLinecap="round" /></svg>
            In this article
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" className={`transition-transform duration-200 ${tocOpen ? "rotate-180" : ""}`}><path d="M2 3.5L5 6.5L8 3.5" stroke="#17181B" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="inline-flex h-[34px] items-center overflow-hidden rounded-[9999px] border border-[#E5DED2] bg-white">
            <button type="button" onClick={() => setSize(false)} aria-pressed={!largeText} aria-label="Standard text size" className={`ux-press flex h-full cursor-pointer items-center px-[12px] font-[family-name:var(--font-dm-sans)] text-[12px] font-medium ${!largeText ? "bg-[#2B2C31] text-white" : "text-[#76787C]"}`}>A</button>
            <button type="button" onClick={() => setSize(true)} aria-pressed={largeText} aria-label="Larger text size" className={`ux-press flex h-full cursor-pointer items-center px-[12px] font-[family-name:var(--font-dm-sans)] text-[15px] font-medium ${largeText ? "bg-[#2B2C31] text-white" : "text-[#76787C]"}`}>A+</button>
          </div>
        </Reveal>

        {tocOpen && (
          <div id="article-toc" className="ux-menu-grow mt-3 max-w-[420px] overflow-hidden rounded-[12px] border border-[#E5DED2] bg-white p-3">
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

        <Reveal delay={100}>
          <div className="mt-[39px] flex max-w-[1121px] flex-col gap-8 lg:flex-row lg:items-start lg:gap-[41px]">
            <div className={`max-w-[615px] font-[family-name:var(--font-onest)] font-light leading-[1.85] tracking-[0] text-[#17181B] text-justify lg:leading-[214%] ${bodySize} sm:text-justify lg:text-left`}>
              <p>Traditional fashion has a way of telling stories. From the richness of Ankara prints to the elegance of Aso-Oke and the beauty of Adire, every fabric carries a sense of culture, identity and creativity.</p>
              <p className="mt-[28px] sm:mt-[43px]">But who says traditional fashion has to look the same every time?</p>
              <p className="mt-[28px] sm:mt-[43px]">Today, more people are finding exciting ways to reinterpret traditional pieces, combining familiar fabrics with modern silhouettes, unexpected colours and fresh styling ideas.</p>
              <p id="refresh-with-design" className="mt-[28px] scroll-mt-[140px] sm:mt-[43px]"><span className="font-bold">1. Refresh with design</span></p>
              <p>One of the easiest ways to refresh traditional fashion is to experiment with design. Think Ankara jackets paired with tailored trousers, Aso-Oke details on contemporary dresses or traditional fabrics styled into relaxed two-piece sets. You don&apos;t have to abandon traditional designs to create something modern. Sometimes, a small change in cut, structure or styling makes all the difference.</p>
            </div>
            <figure className="w-full max-w-[469px] shrink-0">
              <button type="button" onClick={() => setZoom({ src: "/assets/images/blog/rethinking-traditional-fashion-hero.png", alt: "Two women in contemporary traditional-inspired outfits", caption: "Traditional fabrics can feel fresh with modern silhouettes and styling." })} aria-label="Zoom in on image" className="ux-press block w-full cursor-zoom-in overflow-hidden rounded-[21px]">
                <img src="/assets/images/blog/rethinking-traditional-fashion-hero.png" alt="Two women in contemporary traditional-inspired outfits" className="h-auto w-full object-cover" />
              </button>
              <figcaption className="mt-2 font-[family-name:var(--font-dm-sans)] text-[11px] leading-[16px] text-[#76787C]">Traditional fabrics can feel fresh with modern silhouettes and styling. Tap to enlarge.</figcaption>
            </figure>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className={`mt-[28px] max-w-[1125px] font-[family-name:var(--font-onest)] font-light leading-[1.85] tracking-[0] text-[#17181B] text-justify lg:leading-[214%] ${bodySize} sm:mt-[43px] sm:text-justify lg:text-left`}>
            <p id="play-with-colour" className="scroll-mt-[140px]"><span className="font-bold">2. Play with colour</span></p>
            <p>Colour is another way to give familiar fabrics a fresh expression. Instead of always sticking to the usual combinations, try exploring unexpected pairings. Combine earthy tones with brighter shades, experiment with contrasting colours or create a more subtle look with complementary neutrals. The goal is to find combinations that bring out the beauty of the fabric while reflecting your personal taste.</p>

            <p id="let-details-speak" className="mt-[28px] scroll-mt-[140px] sm:mt-[43px]"><span className="font-bold">3. Let the details speak</span></p>
            <p>And let&apos;s not forget the accessories. A statement pair of earrings, a modern handbag, carefully chosen shoes or minimal jewellery can completely transform an outfit. Sometimes, it&apos;s the smallest details that make the biggest difference.</p>

            <p id="find-inspiration-everywhere" className="mt-[28px] scroll-mt-[140px] sm:mt-[43px]"><span className="font-bold">4. Find inspiration everywhere</span></p>
            <p>Fashion also becomes more interesting when you allow yourself to find inspiration everywhere. Look at different designers, cultures, fashion eras and everyday street styles. You might find inspiration in a modern jacket, a vintage silhouette or a colour combination you hadn&apos;t considered before. Take those ideas and reinterpret them in a way that works with the fabrics and styles you love.</p>

            <p id="room-to-experiment" className="mt-[28px] scroll-mt-[140px] sm:mt-[43px]"><span className="font-bold">5. Room to experiment</span></p>
            <p>Before bringing an idea to life, give yourself room to experiment. Visualise different colours, explore outfit combinations and communicate your design ideas clearly before committing to the final look.</p>
            <p className="mt-[28px] sm:mt-[43px]">Traditional fashion isn&apos;t something we have to leave behind as styles evolve. It can grow, adapt and take on new expressions while still celebrating where it comes from.</p>
            <p className="mt-[28px] sm:mt-[43px]">Whether you&apos;re redesigning a familiar outfit or creating something entirely new, don&apos;t be afraid to experiment. Sometimes, the most beautiful styles come from combining the things we already love with something unexpected.</p>
            <p className="mt-[28px] sm:mt-[43px]">With Mixe, you can explore colours, experiment with outfit combinations and bring your fashion ideas closer to life.</p>
            <p className="mt-[28px] font-bold sm:mt-[43px]">Your next favourite look could be a beautiful mix of old and new.</p>
          </div>
        </Reveal>

        <Reveal delay={140} className={`mt-[64px] max-w-[284px] font-[family-name:var(--font-onest)] leading-[1.8] tracking-[0] text-black sm:text-[18px] lg:text-[20px] lg:leading-[214%] ${largeText ? "text-[18px]" : "text-[16px]"}`}>
          <Link href="/" className="ux-press inline-block font-normal underline decoration-solid [text-underline-position:from-font]">Explore your style with Mixe →</Link>
        </Reveal>

        <Reveal delay={120} className="mt-10 flex flex-wrap items-center gap-2 border-t border-[#E5DED2] pt-6">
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

        <Reveal delay={120} className="mt-14 lg:mt-16">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-[family-name:var(--font-onest)] text-[24px] font-medium leading-[1.3] text-black sm:text-[28px]">Keep reading</h2>
            <Link href="/blog" className="ux-press whitespace-nowrap font-[family-name:var(--font-dm-sans)] text-[12px] font-medium text-[#17181B] underline decoration-solid [text-underline-position:from-font]">All articles</Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-[36px] lg:gap-y-[38px]">
            {RELATED_POSTS.map((post) => (
              <Link key={post.slug} href={post.slug === "finding-your-personal-style" ? "/blog/finding-your-personal-style" : "/blog"} className="ux-press group flex w-full flex-col no-underline">
                <img src={post.img} alt="" className="h-[220px] w-full rounded-[8px] object-cover object-top sm:h-[240px] lg:h-[100px] lg:w-[100px]" />
                <div className="mt-6 flex max-w-full flex-col gap-3 lg:mt-7 lg:max-w-[344px]">
                  <h3 className="font-[family-name:var(--font-onest)] text-[20px] font-medium leading-[1.35] tracking-[0] text-black sm:text-[24px] lg:text-[30px] lg:leading-[115%]">{post.title}</h3>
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
