"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/landing-page";
import SiteNav from "@/components/site-nav";

const SECTIONS = [
  { id: "colour-has-more-to-offer", label: "Colour has more to offer" },
  { id: "exploring-your-palette", label: "Exploring your palette" },
  { id: "make-it-your-own", label: "Make it your own" },
];

const RELATED_POSTS = [
  {
    slug: "finding-your-personal-style",
    img: "/assets/images/blog/blog-card-01.webp",
    title: "Finding Your Personal Style: Where Do You Begin?",
  },
  {
    slug: "rethinking-traditional-fashion",
    img: "/assets/images/blog/blog-card-02.webp",
    title: "Rethinking Traditional Fashion: Old Styles, New Expressions",
  },
  {
    slug: "from-inspiration-to-outfit",
    img: "/assets/images/blog/blog-card-03.webp",
    title: "From Inspiration to Outfit: Bringing Your Ideas to Life",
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

export default function BeyondBlackAndWhitePost() {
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
        setSaved(window.localStorage.getItem("mixe:saved:beyond-black-and-white") === "1");
        setLargeText(window.localStorage.getItem("mixe:text-size:beyond-black-and-white") === "large");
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
        await navigator.share({ title: "Beyond Black and White: Getting Creative with Colours", url: window.location.href });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    await copyLink();
  };

  const setSize = (large: boolean) => {
    setLargeText(large);
    try { window.localStorage.setItem("mixe:text-size:beyond-black-and-white", large ? "large" : "standard"); } catch {}
  };

  const toggleSave = () => {
    const next = !saved;
    setSaved(next);
    try { window.localStorage.setItem("mixe:saved:beyond-black-and-white", next ? "1" : "0"); } catch {}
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

          <h1 className="mt-[36px] max-w-[1121px] font-[family-name:var(--font-onest)] text-[22px] font-semibold leading-[1.3] tracking-[0] text-black sm:mt-[52px] sm:text-[28px] sm:leading-[1.35] lg:text-[36px] lg:leading-[159%]">
            Beyond Black and White: Getting Creative with Colours
          </h1>

          <p className="mt-[7px] max-w-[911px] font-[family-name:var(--font-onest)] text-[13px] font-medium leading-[1.6] tracking-[0] text-black sm:text-[15px] lg:text-[16px] lg:leading-[195%]">
            Colour Guide | 5 min read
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

        <Reveal delay={80}>
          <figure className="mt-[66px] w-full max-w-[1121px]">
            <button type="button" onClick={() => setZoom({ src: "/assets/images/blog/beyond-black-and-white-hero.png", alt: "Creative colour combinations in an outfit", caption: "Getting creative with colour beyond black and white." })} aria-label="Zoom in on hero image" className="ux-press block w-full cursor-zoom-in overflow-hidden rounded-[21px]">
              <img src="/assets/images/blog/beyond-black-and-white-hero.png" alt="Creative colour combinations in an outfit" className="h-auto w-full object-cover" />
            </button>
            <figcaption className="mt-2 font-[family-name:var(--font-dm-sans)] text-[11px] leading-[16px] text-[#76787C]">Getting creative with colour beyond black and white. Tap to enlarge.</figcaption>
          </figure>
        </Reveal>

        <Reveal delay={100}>
          <div className={`mt-[47px] max-w-[1121px] whitespace-pre-wrap font-[family-name:var(--font-onest)] font-light leading-[214%] tracking-[0] text-[#17181B] text-justify ${bodySize}`}>
          <span>{"Black and white are wardrobe favourites for a reason. They're easy to style, work with almost everything, and make getting dressed feel less complicated. When you're unsure what to wear, reaching for a neutral outfit can feel like the safest option.\n\n"}</span>
          <span id="colour-has-more-to-offer" className="scroll-mt-[140px]">{"But colour has so much more to offer."}</span>
          <span>{"\n\nThe right colour combination can make an outfit feel lively, expressive, elegant, or completely unexpected. It can help you show your personality and turn ordinary pieces into something more interesting. And no, getting creative with colour doesn't mean you have to wear every bright shade in your wardrobe at once.\n\nIt starts with being a little more open to combinations you might not usually consider.\n\nOne easy way to experiment is by working with colours that naturally complement one another. Think of blue and orange, green and pink, or purple and yellow. These combinations create contrast, which can make an outfit stand out without looking random. You can start small by introducing one of these colours through your shoes, bag, or accessories.\n\nYou can also experiment with different shades of the same colour. This is known as a monochromatic approach. Instead of wearing one shade of brown, for example, you could combine chocolate brown, caramel, and beige. The result is a coordinated look with enough variation to keep things interesting. The same idea works with blue, green, pink, and many other colours.\n\nAnother approach is to balance bold colours with softer ones. If you want to wear a bright red top, try pairing it with cream, black, or beige trousers. If your skirt has a colourful pattern, choose a top in one of the quieter shades within the pattern. This helps the colours work together instead of competing for attention."}</span>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="mt-[47px] flex flex-col gap-[47px] lg:flex-row lg:items-start lg:justify-between">
            <div className={`max-w-[741px] whitespace-pre-wrap font-[family-name:var(--font-onest)] font-light leading-[214%] tracking-[0] text-[#17181B] text-justify ${bodySize}`}>
          <span id="exploring-your-palette" className="scroll-mt-[140px]">{"Your skin tone can also be a useful starting point when exploring colours."}</span>
          <span>{" Some people feel especially confident in warm shades like orange, mustard, and earthy browns, while others enjoy cooler shades like blue, lavender, and emerald green. But these are simply starting points, not strict rules. You don't have to limit yourself to a particular colour family. The best way to discover what you enjoy is to experiment and see what makes you feel good.\n\nAnd remember, colour coordination doesn't mean everything has to match perfectly. In fact, outfits can become more interesting when different shades and tones are brought together thoughtfully. A little contrast can give your look character.\n\n"}</span>
          <span id="make-it-your-own" className="scroll-mt-[140px]">{"If you're not used to wearing many colours, start with one new combination at a time."}</span>
          <span>{" Try a colourful accessory with a neutral outfit. Pair two shades you haven't worn together before. Look at outfits you admire and pay attention to how their colours are arranged. Over time, you'll begin to recognise combinations that appeal to you.\n\nThis is also why visualising an outfit before wearing it can be helpful. You might have a combination in mind but feel unsure about whether the colours will work together. Rather than guessing, explore different possibilities and compare how they look."}</span>
            </div>
            <figure className="w-full shrink-0 lg:w-[336px]">
              <button type="button" onClick={() => setZoom({ src: "/assets/images/blog/beyond-black-and-white-side.png", alt: "Creative colour combinations in an outfit", caption: "Colour coordination beyond black and white." })} aria-label="Zoom in on colour image" className="ux-press block w-full cursor-zoom-in overflow-hidden rounded-[21px]">
                <img src="/assets/images/blog/beyond-black-and-white-side.png" alt="Creative colour combinations in an outfit" className="h-auto w-full object-cover" />
              </button>
            </figure>
          </div>
        </Reveal>

        <Reveal delay={140} className={`mt-[51px] max-w-[284px] font-[family-name:var(--font-onest)] leading-[1.8] tracking-[0] text-black sm:text-[18px] lg:text-[20px] lg:leading-[214%] ${largeText ? "text-[18px]" : "text-[16px]"}`}>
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
              <Link key={post.slug} href={post.slug === "finding-your-personal-style" ? "/blog/finding-your-personal-style" : post.slug === "rethinking-traditional-fashion" ? "/blog/rethinking-traditional-fashion" : "/blog/from-inspiration-to-outfit"} className="ux-press group flex w-full flex-col no-underline">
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
