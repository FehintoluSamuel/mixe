"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { API_BASE_URL, getJson, postJson } from "@/lib/api";
import { FieldError } from "@/components/auth-feedback";
import { extractFieldErrors, failureNotice, invalidEmailNotice, isValidEmail, networkFailureNotice, type FieldErrors, type FieldName } from "@/lib/auth-feedback";
import {
  BlogMenuContent,
  EMPTY_RECENT,
  EMPTY_SEEN,
  NEW_SLUGS,
  RECENT_KEY,
  SEEN_KEY,
  useStoredState,
} from "@/components/blog-nav-menu";

const MOBILE_DESIGN_WIDTH = 390;
const DESKTOP_DESIGN_WIDTH = 1280;

const FAQ_ITEMS = [
  {
    q: "What is mixe?",
    a: ["Mixe is a style studio that shows you how colours and pieces look on you before you", "commit to them. Start with what you already own, add something new, and see the full", "look come together on your body and skin tone."],
  },
  {
    q: "How does mixe use my skin tone?",
    a: ["You choose a skin tone from our range and mixe previews each garment against it. We", "also share short notes on what works, such as whether a shade stands out against your", "skin or blends in. The notes are guidance to help you choose, not rules you have to follow."],
  },
  {
    q: "Does mixe work for native and traditional wear?",
    a: ["Yes. Mixe works with any style, including native and traditional wear. Start with the", "pieces you already own and see how colours and fabrics come together against your skin", "tone before you commit."],
  },
  {
    q: "I'm a designer or tailor — how does mixe help me with clients?",
    a: ["Build a look and send a preview to your clients so they can see the colours and pieces", "together and approve the direction before any fabric is cut."],
  },
  {
    q: "Can I share a look with a friend before I buy?",
    a: ["Yes. Save a look and share it with a friend to get their feedback and approval before", "you commit to buying anything."],
  },
  {
    q: "When can I try mixe, and what does it cost?",
    a: ["Mixe is rolling out soon. Join the list to get early access and pricing details as soon", "as they're available."],
  },
];

function useViewportWidth(defaultWidth = MOBILE_DESIGN_WIDTH) {
  const [width, setWidth] = useState(defaultWidth);

  useEffect(() => {
    const update = () => setWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  return width;
}

function FigmaBg({ src, width, height, left, top, size = "cover", position = "center" }: { src: string; width: number; height: number; left: number; top: number; size?: string; position?: string }) {
  return (
    <div
      className="absolute bg-no-repeat"
      style={{ width: `${width}px`, height: `${height}px`, left: `${left}px`, top: `${top}px`, backgroundImage: `url(${src})`, backgroundSize: size, backgroundPosition: position }}
    />
  );
}

function LooksGridIcon() {
  return (
    <div className="relative h-[5.9px] w-[5.9px] overflow-hidden">
      {["left-[14.576%] right-[56.254%] top-[14.576%] bottom-[56.254%]", "left-[56.254%] right-[14.576%] top-[14.576%] bottom-[56.254%]", "left-[14.576%] right-[56.254%] top-[56.254%] bottom-[14.576%]", "left-[56.254%] right-[14.576%] top-[56.254%] bottom-[14.576%]"].map((pos) => (
        <div key={pos} className={`absolute ${pos} h-[1.721px] w-[1.721px]`}>
          <img src={"/assets/icons/landing-page/footer-social-dot.svg"} alt="" className="absolute -left-[0.185px] -top-[0.185px] h-[2.09px] w-[2.09px]" />
        </div>
      ))}
    </div>
  );
}

function LooksTabs() {
  return (
    <div className="flex h-max items-center self-stretch flex-row justify-start gap-[118.797px] border-b-[0.59px] border-[#76787C] py-[4.72px] pl-[5.9px] pr-[5.894px]">
      <div className="flex items-center gap-[3.54px] flex-row justify-start p-0 h-max w-max overflow-hidden">
        <div className="flex flex-col items-center justify-center gap-0 rounded-[19796200px] bg-[#2B2C31] px-[4.72px] pb-[2.295px] pt-[2.065px] h-max w-max">
          <span className="font-[family-name:var(--font-onest)] text-[4.72px] font-medium leading-[155%] text-center text-[#FFF]">All looks</span>
        </div>
        <div className="flex flex-col items-center justify-center gap-0 rounded-[19796200px] px-[4.72px] pb-[2.295px] pt-[2.065px] h-max w-max">
          <span className="font-[family-name:var(--font-onest)] text-[4.72px] font-medium leading-[155%] text-center text-[#76787C]">Work</span>
        </div>
        <div className="flex min-w-[30.484px] flex-col items-center justify-center gap-0 rounded-[19796200px] px-[4.72px] pb-[2.295px] pt-[2.065px] h-max w-max">
          <span className="font-[family-name:var(--font-onest)] text-[4.72px] font-medium leading-[155%] text-center text-[#76787C]">Occasion</span>
        </div>
        <div className="flex min-w-[30.059px] flex-col items-center justify-center gap-0 rounded-[19796200px] px-[4.72px] pb-[2.295px] pt-[2.065px] h-max w-max">
          <span className="font-[family-name:var(--font-onest)] text-[4.72px] font-medium leading-[155%] text-center text-[#76787C]">Everyday</span>
        </div>
      </div>
      <div className="flex items-end gap-[2.36px] flex-row justify-start rounded-[19796196px] border-[0.59px] border-[#E5E3E0] px-[3.54px] pb-[1.428px] pt-[0.59px] h-max w-max">
        <LooksGridIcon />
        <span className="font-[family-name:var(--font-dm-sans)] text-[4.13px] font-normal not-italic leading-[155%] text-[#FFF]">Your looks</span>
      </div>
    </div>
  );
}

export function LogoMark({ light = false }: { light?: boolean }) {
  const text = light ? "text-[#FFF]" : "text-[#000]";
  const border = light ? "border-[#C3C8CB]" : "border-[color(display-p3_0.0171_0.0171_0.0171)]";
  return (
    <div className="relative h-[34.832px] w-[111px]">
      <span className={`absolute left-[calc(50%_-_19.619px)] top-0 flex h-[34.832px] w-[75.119px] flex-col justify-center text-center font-[family-name:var(--font-playfair-display)] text-[30.529px] font-medium ${text}`}>
        <span>
          <em className="font-normal italic">mixe</em>
          <span className="font-[family-name:var(--font-noto-sans)] font-medium">.</span>
        </span>
      </span>
      <div className={`absolute left-[calc(50%_-_55.5px)] top-0 h-[22.662px] w-[24.34px] rounded-[2.595px] border-[1.526px] ${border}`} />
      <div className={`absolute left-[calc(50%_-_49.205px)] top-[6.715px] h-[22.662px] w-[24.34px] rounded-[2.595px] border-[1.526px] ${border}`} />
    </div>
  );
}

function LogoMarkSmall({ light = false }: { light?: boolean }) {
  const text = light ? "text-[#FFF]" : "text-[#000]";
  const border = light ? "border-[#C3C8CB]" : "border-[color(display-p3_0.0171_0.0171_0.0171)]";
  return (
    <div className="relative h-[24px] w-[76.482px]">
      <span className={`absolute left-[calc(50%_-_13.518px)] top-0 flex h-[24px] w-[51.759px] flex-col justify-center text-center font-[family-name:var(--font-playfair-display)] text-[21.035px] font-medium ${text}`}>
        <span>
          <em className="font-normal italic">mixe</em>
          <span className="font-[family-name:var(--font-noto-sans)] font-medium">.</span>
        </span>
      </span>
      <div className={`absolute left-[calc(50%_-_38.241px)] top-0 h-[15.614px] w-[16.771px] rounded-[1.788px] border-[1.052px] ${border}`} />
      <div className={`absolute left-[calc(50%_-_33.904px)] top-[4.626px] h-[15.614px] w-[16.771px] rounded-[1.788px] border-[1.052px] ${border}`} />
    </div>
  );
}

function ArrowDown() {
  return <img src={"/assets/icons/landing-page/mobile-menu-icon.svg"} alt="" className="h-[13px] w-[16px]" />;
}

type AuthMode = "login" | "register";
type AuthSession = { accessToken: string; accessTokenExpiresAtUtc: string; refreshTokenExpiresAtUtc: string; user?: { id: string; email: string; displayName: string; role: string } };


function MixeWordmark() {
  return (
    <div className="relative h-[34.83px] w-[111px] shrink-0">
      <div className="absolute left-0 top-[6.58px] h-[22.66px] w-[24.34px] rounded-[2.595px] border-[1.526px] border-[#040404]" />
      <div className="absolute left-[6.29px] top-[13.3px] h-[22.66px] w-[24.34px] rounded-[2.595px] border-[1.526px] border-[#040404]" />
      <span className="absolute left-[35.88px] top-[6.58px] whitespace-nowrap font-[family-name:var(--font-playfair-display)] text-[30.529px] font-normal italic leading-[normal] tracking-[0] text-[#000000]">
        mixe
        <span className="font-[family-name:var(--font-noto-sans)] font-medium not-italic">.</span>
      </span>
    </div>
  );
}
const toneRows = [
  ["#F6E3D4", "#EFD3BB", "#E4BA95", "#D6A275", "#C08659"],
  ["#A06A42", "#84502F", "#693A22", "#4A2819", "#321C14"],
];

type HeroPauseHandlers = {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onFocusCapture: () => void;
  onBlurCapture: () => void;
};

function DesktopLanding({ phase, pauseHandlers }: { phase: 1 | 2; pauseHandlers: HeroPauseHandlers }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const viewportWidth = useViewportWidth(DESKTOP_DESIGN_WIDTH);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [contentHeight, setContentHeight] = useState(0);
  const scale = Math.min(viewportWidth / DESKTOP_DESIGN_WIDTH, 1);
  const two = phase === 2;
  const [authModal, setAuthModal] = useState<AuthMode | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authMsg, setAuthMsg] = useState<{ tone: "ok" | "error" | "info"; text: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [blogOpen, setBlogOpen] = useState(false);
  const [recent] = useStoredState<string[]>(RECENT_KEY, EMPTY_RECENT);
  const [seen, setSeen] = useStoredState<string[]>(SEEN_KEY, EMPTY_SEEN);
  const blogRef = useRef<HTMLDivElement | null>(null);
  const blogCloseTimer = useRef<number | null>(null);
  const hasNew = NEW_SLUGS.some((slug) => !seen.includes(slug));
  const openBlog = () => {
    if (blogCloseTimer.current) window.clearTimeout(blogCloseTimer.current);
    setBlogOpen(true);
    setSeen(NEW_SLUGS);
  };
  const scheduleCloseBlog = () => {
    blogCloseTimer.current = window.setTimeout(() => setBlogOpen(false), 140);
  };

  useEffect(() => {
    if (!blogOpen) return;
    const closeOnOutside = (e: PointerEvent) => {
      if (blogRef.current?.contains(e.target as Node)) return;
      setBlogOpen(false);
    };
    const closeOnKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBlogOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnKey);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnKey);
    };
  }, [blogOpen]);

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    if (authMsg?.tone === "error") {
      setAuthMsg(null);
    }
  }

  useEffect(() => {
    const node = contentRef.current;
    if (!node) return;
    const update = () => setContentHeight(node.scrollHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    window.addEventListener("load", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("load", update);
    };
  }, []);

  useEffect(() => {
    if (!authModal) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setAuthModal(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authModal]);

  async function submitAuth(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const mode = authModal ?? "register";
    const isRegister = mode === "register";
    const errors: FieldErrors = {};
    if (isRegister && !displayName.trim()) errors.firstName = "Enter your full name.";
    if (!isValidEmail(email)) errors.email = invalidEmailNotice().detail;
    if (!password) errors.password = "Enter your password.";
    else if (isRegister && password.length < 8) errors.password = "Use at least 8 characters.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setAuthMsg(null);
      return;
    }

    setAuthBusy(true);
    setAuthMsg({ tone: "info", text: mode === "login" ? "Logging in..." : "Creating account..." });
    try {
      const path = isRegister ? "/api/v1/auth/register" : "/api/v1/auth/login";
      const body = isRegister ? { displayName: displayName.trim(), email: email.trim(), password } : { email: email.trim(), password, rememberMe: false };
      const result = await postJson<AuthSession>(path, body);
      if (result.ok && isRegister) {
        setFieldErrors({});
        setAuthMsg({ tone: "ok", text: "Account created. Check your email to verify, then log in." });
        setAuthModal("login");
      } else if (result.ok) {
        setFieldErrors({});
        setAuthMsg({ tone: "ok", text: "Logged in." });
      } else {
        const serverFieldErrors = extractFieldErrors(result.data);
        setFieldErrors(serverFieldErrors);
        setAuthMsg(Object.keys(serverFieldErrors).length === 0
          ? { tone: "error", text: failureNotice(result.status, isRegister ? "register" : "login", result.data).detail ?? "We couldn't complete that request." }
          : null);
      }
    } catch (err) {
      setAuthMsg({ tone: "error", text: networkFailureNotice(err).detail ?? "We couldn't reach the server." });
    } finally {
      setAuthBusy(false);
    }
  }

  return (
    <div className="w-full overflow-x-clip bg-[#F8F7F5]">
      <div className="mx-auto overflow-x-clip" style={{ width: `${DESKTOP_DESIGN_WIDTH * scale}px`, height: contentHeight ? `${contentHeight * scale}px` : undefined }}>
        <div ref={contentRef} className="w-[1280px] min-w-[1280px] origin-top-left" style={{ transform: `scale(${scale})` }}>
      <div className="ux-fade fixed left-1/2 top-0 z-50 h-[106px] w-[1280px] origin-top bg-white" style={{ left: "50%", transform: `translateX(-50%) scale(${scale})`, animationDelay: "45ms" }}>
        <div className="absolute left-[54px] top-[29px] inline-flex w-max flex-col items-start p-0">
          <LogoMark />
        </div>
        <div className="absolute left-[433px] top-[29px] flex h-max w-[413px] flex-row items-center justify-center px-[44px] py-0">
          <div className="flex h-[40px] w-[99.719px] shrink-0 flex-row items-center justify-center rounded-[9999px] p-[0_12px]">
            <span className="w-max text-center font-[family-name:var(--font-noto-sans)] text-[14px] font-normal leading-[22px] text-[#1A1A1ABF]">Products</span>
            <div className="relative flex h-[12px] w-[16px] shrink-0 flex-col items-start"><ArrowDown /></div>
          </div>
          <div ref={blogRef} className="relative flex w-max items-start pl-[8px]" onMouseEnter={openBlog} onMouseLeave={scheduleCloseBlog}>
            <Link
              href="/blog"
              aria-expanded={blogOpen}
              aria-haspopup="true"
              onClick={() => { setBlogOpen((v) => !v); setSeen(NEW_SLUGS); }}
              className="ux-press flex h-[40px] w-[101.063px] flex-row items-center justify-center rounded-[9999px] p-[0_12px] no-underline"
            >
              <span className="w-max text-center font-[family-name:var(--font-noto-sans)] text-[14px] font-normal leading-[22px] text-[#1A1A1ABF]">Blog</span>
              {hasNew && <span aria-label="New articles" className="h-[6px] w-[6px] rounded-full bg-[#B94B45]" />}
              <div className="relative flex h-[12px] w-[16px] shrink-0 flex-col items-start"><ArrowDown /></div>
            </Link>
            {blogOpen && (
              <div
                onMouseEnter={openBlog}
                onMouseLeave={scheduleCloseBlog}
                className="ux-menu-grow absolute left-1/2 top-[48px] z-30 w-[380px] -translate-x-1/2 overflow-hidden rounded-[12px] border border-[#E5DED2] bg-white shadow-[0_14px_40px_rgba(0,0,0,0.12)]"
              >
                <BlogMenuContent recent={recent} onNavigate={() => setBlogOpen(false)} />
              </div>
            )}
          </div>
          <div className="flex w-max items-start pl-[8px]">
            <div className="flex h-[40px] w-[69.375px] flex-row items-center justify-center rounded-[9999px] p-[0_12px]">
              <span className="w-max text-center font-[family-name:var(--font-noto-sans)] text-[14px] font-normal leading-[22px] text-[#1A1A1ABF]">Pricing</span>
            </div>
          </div>
        </div>
        <div className="absolute left-[878px] top-[29px] flex h-max w-[334px] flex-row items-center gap-[14px] p-0">
          <button type="button" onClick={() => { setAuthMsg(null); setAuthModal("login"); }} className="ux-press flex h-[48px] w-[150px] shrink-0 cursor-pointer flex-row items-center justify-center rounded-[10px] border border-[#C3C8CB] px-[20px] py-0">
            <span className="font-[family-name:var(--font-onest)] text-[14px] font-semibold text-[#17181B]">Log in</span>
          </button>
          <button type="button" onClick={() => { setAuthMsg(null); setAuthModal("register"); }} className="ux-press flex h-[48px] w-[170px] shrink-0 cursor-pointer flex-row items-center justify-center rounded-[10px] bg-[#2B2C31] px-[20px] py-0">
            <span className="font-[family-name:var(--font-onest)] text-[14px] font-semibold text-white">Start Mixing</span>
          </button>
        </div>
      </div>
      <div className="h-[106px] w-[1280px] bg-white" />
      <section className="ux-enter flex h-[725px] flex-col items-start self-stretch p-0" style={{ animationDelay: "45ms" }} {...pauseHandlers}>
          <div className="relative h-[725px] shrink-0 self-stretch overflow-hidden">
            <div className="hero-morph-surface absolute inset-0 h-[725px] w-[1280px] overflow-hidden bg-white">
              <div className="hero-morph-fade absolute inset-0" data-active={!two} data-variant="out-up" aria-hidden={two}>
                <div className="absolute left-[692px] top-[666px] h-[11px] w-[102px]">
                  <img src={"/assets/icons/landing-page/hero-cta-ghost-bg.svg"} alt="" className="absolute -left-[11.9px] -top-[11.9px] h-[34.8px] w-[125.8px] max-w-none" />
                </div>
                <span className="absolute left-[calc(50%_-_466px)] top-[93px] flex h-[257px] w-[975px] flex-col justify-center text-center font-[family-name:var(--font-onest)] text-[250px] font-semibold uppercase leading-[72px] tracking-[-0.08em] text-[#2B2C31]">Colors</span>
                <div className="absolute left-[387px] top-[661px] h-[11px] w-[147px]">
                  <img src={"/assets/icons/landing-page/hero-cta-primary-bg.svg"} alt="" className="absolute -left-[11.9px] -top-[11.9px] h-[34.8px] w-[170.8px] max-w-none" />
                </div>
                <img src={"/assets/images/landing-page/hero-main-figure.png"} alt="" className="absolute left-[338px] top-[67px] h-[647px] w-[538px] object-cover [aspect-ratio:74/89]" />
                <div className="absolute left-[53px] top-[49px] flex h-max w-[121px] flex-col items-start gap-[77px] p-0">
                  <span className="h-[36px] self-stretch font-[family-name:var(--font-onest)] text-[16px] font-thin uppercase leading-[36px] tracking-[1px] text-black [text-wrap-style:balance]">Find your colors with Mixe</span>
                  <div className="relative h-0 w-[87.023px]">
                    <img src={"/assets/icons/landing-page/hero-underline-short.svg"} alt="" className="absolute left-0 -top-[1px] h-px w-[87.023px]" />
                  </div>
                </div>
                <div className="absolute left-[1088px] top-[421px] flex h-max w-[121px] flex-col items-end gap-[13px] p-0">
                  <span className="h-[96px] self-stretch text-right font-[family-name:var(--font-onest)] text-[16px] font-thin uppercase leading-[36px] tracking-[1px] text-black [text-wrap-style:balance]">matching your exact skin tones</span>
                  <div className="relative h-0 w-[87.023px]">
                    <img src={"/assets/icons/landing-page/hero-underline-short.svg"} alt="" className="absolute left-0 -top-[1px] h-px w-[87.023px]" />
                  </div>
                </div>
                <img src={"/assets/images/landing-page/hero-side-accent.png"} alt="" className="absolute left-[1047px] top-[555px] h-[73px] w-[174px] object-cover [aspect-ratio:174/73]" />
              </div>

              <div className="hero-morph-fade absolute inset-0" data-active={two} data-variant="in-up" aria-hidden={!two}>
                <img src="/assets/images/landing-page/hero-2-desktop-cutout.png" alt="" className="absolute left-[362px] top-[-8px] h-[741px] w-[557px] max-w-none object-cover object-top" />
                <div className="absolute left-[53px] top-[104px] flex h-[245px] w-[521px] flex-col">
                  <span className="font-[family-name:var(--font-onest)] text-[96px] font-semibold leading-[96px] tracking-[-0.05em] text-[#3D2417]">
                    Mixing <span className="text-[#3D2417]/[0.34]">styles</span>
                  </span>
                  <span className="absolute top-[209px] font-[family-name:var(--font-onest)] text-[16px] font-thin leading-[36px] tracking-[1px] text-black"> Create looks that feel like you.</span>
                </div>
                <div className="absolute left-[815px] top-[262px] flex h-[237px] w-[398px] flex-col items-end text-right">
                  <span className="font-[family-name:var(--font-onest)] text-[16px] font-thin leading-[36px] tracking-[1px] text-black">Mix outfits effortlessly</span>
                  <span className="font-[family-name:var(--font-onest)] text-[96px] font-semibold leading-[96px] tracking-[-0.05em] text-[#3D2417]">
                    Matching <span className="text-[#3D2417]/[0.34]">you</span>
                  </span>
                </div>
                <div className="absolute left-[1044px] top-[499px] flex w-[169px] flex-col gap-[8px]">
                  {toneRows.map((row, rowIndex) => (
                    <div key={rowIndex} className="flex items-center gap-[6px]">
                      {row.map((color) => (
                        <div key={color} className="h-[29px] w-[29px] rounded-full" style={{ backgroundColor: color }} />
                      ))}
                    </div>
                  ))}
                </div>
                <div className="absolute left-[493px] top-[688px] h-[17px] w-[322px] rounded-full bg-[#2B2C31]/35 blur-[11.9px]" />
              </div>

              <div className="absolute left-[53px] top-[613px] z-10 flex h-max w-[334px] flex-row items-center gap-[14px] p-0">
                <button className="ux-press flex h-[48px] w-[150px] shrink-0 flex-row items-center justify-center rounded-[10px] border border-[#C3C8CB] px-[20px] py-0">
                  <span className="whitespace-nowrap font-[family-name:var(--font-onest)] text-[14px] font-semibold text-[#17181B]">See how it works</span>
                </button>
                <button className="ux-press flex h-[48px] w-[170px] shrink-0 flex-row items-center justify-center rounded-[10px] bg-[#2B2C31] px-[20px] py-0">
                  <span className="font-[family-name:var(--font-onest)] text-[14px] font-semibold text-white">Build my pallete</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="ux-enter relative h-[962px] self-stretch overflow-hidden bg-[#F8F7F5]" style={{ animationDelay: "90ms" }}>
          <div className="absolute left-[284px] top-[118px] flex h-max w-[712px] flex-col items-center gap-[4px] p-0">
            <div className="flex flex-col items-start self-stretch p-0">
              <h2 className="self-stretch text-center font-[family-name:var(--font-onest)] text-[40px] font-medium not-italic leading-[54px] tracking-[-1px] text-[#1A1A1A] [text-wrap-style:balance]">
                <span className="font-medium">Color that </span><em className="font-[family-name:var(--font-playfair-display)] font-normal italic">works</em><span className="font-medium"> on real skin</span>
              </h2>
            </div>
            <div className="flex w-[547px] flex-col items-start pt-[8px]">
              <p className="w-[558px] text-center font-[family-name:var(--font-onest)] text-[18px] font-normal leading-[32px] tracking-[0] text-[#64646D]">Every skin tone has its own best colors. Here is what matching looks like in practice.</p>
            </div>
          </div>

          {[
            { left: 69, top: 308, img: "/assets/images/landing-page/real-skin-card-deep-warm.png", label: "Deep . Warm", lw: 74, dots: ["#C26A45", "#2B2C31"], title: "Terracotta and black", copy: "A warm, earthy top echoes the golden depth in her skin, and black trousers keep it sharp." },
            { left: 359, top: 346, img: "/assets/images/landing-page/real-skin-card-fair-cool.png", label: "FAIR . COOl", lw: 74, dots: ["#B79FD6", "#FFF", "#2B2C31"], dotBorder: [false,true,false], title: "Lavender and white", copy: "Lavender has a blue base, which keeps fair, cool skin luminous. The white tee adds a clean break" },
            { left: 654, top: 308, img: "/assets/images/landing-page/real-skin-card-medium-neutral.png", label: "Medium . Neutral", lw: 94, dots: ["#98A79A", "#3C5A86"], title: "Sage and denim", copy: "Muted sage and denim blue sit in the middle of the color wheel, which suits a neutral undertone" },
            { left: 946, top: 352, img: "/assets/images/landing-page/real-skin-card-deep-neutral.png", label: "Deep . Neutral", lw: 94, dots: ["#6DB383", "#1B1B1F"], title: "Fresh green on deep skin", copy: "A bright green against deep skin gives instant contrast, and dark trousers anchor the look." },
          ].map((c, i) => (
            <div key={i} className="absolute flex h-max w-[273px] flex-col items-start gap-[24px] p-0" style={{ left: c.left, top: c.top, width: i===0?270:i===3?274:273 }}>
              <div className="relative h-[341px] self-stretch overflow-hidden rounded-[6px] bg-white" style={{ width: i===0?270:i===3?274:273 }}>
                <img src={c.img} alt="" className="absolute inset-0 h-full w-full object-cover object-center" />
                <div className="absolute left-[20px] top-[30px] flex h-[20px] items-center overflow-hidden rounded-[8px] bg-[#F8F7F596] px-[5px] py-[3px]" style={{ width: c.lw + 8, left: i===0?15:20, top: i===0?26:30 }}>
                  <span className="flex h-[14px] flex-col justify-center text-center font-[family-name:var(--font-onest)] text-[8px] font-normal uppercase leading-[34.632px] tracking-[1px] text-[#17181B]" style={{ width: c.lw }}>{c.label}</span>
                </div>
                <div className="absolute bottom-[16px] left-[16px] inline-flex h-[32px] flex-row items-start justify-center gap-[4px] overflow-hidden rounded-[38px] bg-white px-[7px] pb-[5px] pt-[4px]" style={{ width: c.dots.length===3?90:64 }}>
                  {c.dots.map((d, j) => (
                    <div key={j} className="h-[23px] w-[23px] rounded-[43px]" style={{ background: d, border: c.dotBorder?.[j] ? "0.5px solid #76787C" : undefined }} />
                  ))}
                </div>
              </div>
              <div className="flex flex-col items-start self-stretch p-0">
                <span className="font-[family-name:var(--font-onest)] text-[20px] font-semibold leading-[34.632px] tracking-[-0.618px] text-[#1A1A1A]">{c.title}</span>
                <div className="flex max-w-[712.438px] flex-col items-start self-stretch pt-[9.895px]">
                  <span className="self-stretch font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[29.685px] tracking-[0] text-[#64646D]">{c.copy}</span>
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="ux-enter relative h-[1140px] self-stretch overflow-hidden bg-white" style={{ animationDelay: "135ms" }}>
          <div className="absolute left-[53px] top-[175px] flex h-max w-[520px] flex-col items-start gap-[44px] p-0">
            <div className="flex flex-col items-start self-stretch p-0">
              <div className="flex flex-col items-start self-stretch p-0">
                <h2 className="self-stretch text-left font-[family-name:var(--font-onest)] text-[40px] font-medium not-italic leading-[54px] tracking-[-1px] text-[#1A1A1A] [text-wrap-style:balance]">Good <em className="font-[family-name:var(--font-playfair-display)] font-normal italic">mixing</em> shouldn&apos;t come with guesswork.</h2>
              </div>
              <div className="flex flex-col items-start self-stretch pt-[20px]">
                <p className="w-[520px] font-[family-name:var(--font-onest)] text-[18px] font-normal leading-[32px] tracking-[0] text-[#76787C]">Choosing colours, matching pieces and visualising an outfit before it&apos;s made can be difficult. Sometimes, what looks good in your head doesn&apos;t quite come together in reality.</p>
              </div>
            </div>
            <div className="flex flex-col items-start self-stretch pt-[32px]">
              <div className="flex flex-col items-start self-stretch border-y-[0.889px] border-[color(srgb_0.102_0.102_0.102_/_0.08)] p-0">
                {[
                  ["See it on you", "Pick pieces and colours, then preview them against your skin tone. Because a colour that works on someone else doesn’t always work on you."],
                  ["Share and agree", "Designers send a preview to the client, and the client approves it before any fabric is cut."],
                  ["Finishing touches", "Shoes, bags and jewellery checked against the whole outfit, not left to the last minute."],
                ].map(([t, d], i) => (
                  <div key={i} className={`flex w-[520px] flex-col items-start p-[20px_0] ${i>0 ? "border-t-[0.889px] border-[color(srgb_0.102_0.102_0.102_/_0.08)]" : ""}`}>
                    <span className="font-[family-name:var(--font-onest)] text-[16px] font-medium leading-[24px] text-[#17181B]">{t}</span>
                    <div className="flex w-[520px] flex-col items-start pt-[6px]">
                      <span className="font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[24px] tracking-[0] text-[#76787C]">{d}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <button className="ux-press flex h-[56px] w-[232px] flex-row items-center justify-center gap-[22px] rounded-[10px] bg-[#2B2C31] px-[33px] py-0">
              <span className="whitespace-nowrap font-[family-name:var(--font-onest)] text-[14px] font-semibold text-white">Discover your style</span>
              <img src={"/assets/icons/landing-page/nav-next-arrow.svg"} alt="" className="h-[19px] w-[19px] rotate-180" />
            </button>
          </div>

          <div className="absolute left-[662px] top-[149px] h-[713px] w-[528px] overflow-hidden rounded-t-[65.905px] bg-[#E7E5E3]">
            <img src={"/assets/images/landing-page/read-your-tone-phone-mock.png"} alt="" className="absolute left-[85px] top-[48px] h-[714px] w-[357px] object-cover [aspect-ratio:1/2]" />
          </div>

          <div className="absolute left-[1004px] top-[88px] inline-flex h-max w-max flex-col items-start justify-center gap-[12px] overflow-hidden rounded-[16.881px] bg-white px-[25px] pb-[18.74px] pr-[27px] pt-[21px] shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
            <div className="flex w-[175px] flex-col items-start p-0">
              <span className="self-stretch font-[family-name:var(--font-onest)] text-[14px] font-medium leading-[32px] text-black">Pick your look</span>
              <span className="self-stretch font-[family-name:var(--font-onest)] text-[12px] font-light leading-[20px] text-black">Choose pieces and colours that suits you</span>
            </div>
            <img src={"/assets/images/landing-page/read-your-tone-collage-overlay-source.png"} alt="" className="h-[128px] w-[161px] object-cover [aspect-ratio:122/97]" />
          </div>

          <div className="absolute left-[610px] top-[778px] h-[248px] w-[328px] overflow-hidden rounded-[16.881px] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
            <div className="absolute left-[25px] top-[21px] flex w-[147px] flex-col items-start p-0">
              <span className="self-stretch font-[family-name:var(--font-onest)] text-[14px] font-medium leading-[32px] text-black">Finishing touches</span>
              <span className="self-stretch font-[family-name:var(--font-onest)] text-[12px] font-light leading-[20px] text-black">Complete your outfit with shoes bags and jewellery</span>
            </div>
            <img src={"/assets/images/landing-page/finishing-touches-accessories.png"} alt="" className="absolute left-[17px] top-[111px] h-[116px] w-[300px] object-cover [aspect-ratio:75/29]" />
          </div>

          <div className="absolute left-[1017px] top-[923px] flex h-max w-[184px] flex-col items-start gap-[13px] p-0">
            <div className="flex w-[147px] flex-col items-start p-0">
              <span className="self-stretch font-[family-name:var(--font-onest)] text-[14px] font-medium leading-[32px] text-black">Share your look</span>
              <span className="self-stretch font-[family-name:var(--font-onest)] text-[12px] font-light leading-[20px] text-black">Get feedback and approval before you shop</span>
            </div>
            <div className="flex h-max flex-row items-center justify-center gap-[10px] self-stretch rounded-[10px] bg-[#E4D7C4] px-[20px] py-[10px]">
              <img src={"/assets/icons/landing-page/approved-dot.svg"} alt="" className="h-[8px] w-[8px]" />
              <span className="font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[24px] text-[#17181B]">Approved by Client</span>
            </div>
          </div>
        </section>

        <section className="ux-enter flex h-[211px] items-center justify-center self-stretch overflow-hidden bg-white px-[10px]" style={{ animationDelay: "180ms" }}>
          <img src={"/assets/images/landing-page/brand-strip.png"} alt="" className="h-[103px] w-[1260px] object-cover [aspect-ratio:1260/103]" />
        </section>

        <section className="ux-enter flex flex-col items-center justify-center gap-[57px] self-stretch overflow-hidden bg-[#F5F5F5] px-[53px] py-[106px]" style={{ animationDelay: "225ms" }}>
          <div className="flex w-[712px] flex-col items-start p-0">
            <h2 className="self-stretch text-center font-[family-name:var(--font-onest)] text-[40px] font-medium not-italic leading-[54px] tracking-[-1px] text-[#1A1A1A] [text-wrap-style:balance]">
              <span className="font-medium">How </span><em className="font-[family-name:var(--font-playfair-display)] font-medium italic">mixe</em><span className="font-medium"> works</span>
            </h2>
            <div className="flex flex-col items-start self-stretch pt-[8px]">
              <p className="self-stretch text-center font-[family-name:var(--font-onest)] text-[18px] font-normal leading-[32px] tracking-[0] text-[#64646D]">Three steps, from idea to a decision you can trust.</p>
            </div>
          </div>
          <div className="flex h-max flex-row items-center justify-start gap-[20px] p-0">
            {[
              { img: "/assets/images/landing-page/how-it-works-read-your-tone.jpg", overlay: "/assets/images/landing-page/read-your-tone-overlay-desktop-export.png", n: "01", t: "Read your tone", d: "Choose from skin shades, or upload a selfie and tap your cheek to let Mixe sample your skin." },
              { img: "/assets/images/landing-page/how-it-works-get-your-palette.png", n: "02", t: "Get your palette", d: "Instantly see colors for your top, bottom, shoes and accessories, tuned to your skin depth and undertone." },
              { img: "/assets/images/landing-page/how-it-works-mix-match-wear.png", n: "03", t: "Mix, match and wear", d: "Swap any piece to see the whole outfit update live, shuffle for ideas, then copy your palette and share" },
            ].map((c, i) => (
              <div key={i} className="flex w-[377px] flex-col items-start justify-center overflow-hidden rounded-[18px] border-[0.5px] border-[#C3C8CB] bg-white px-[23px] pb-[31.105px] pt-[29px]">
                <div className="relative h-[293px] w-[331px] overflow-hidden rounded-[4px] bg-[#F2F1EF]">
                  <img src={c.img} alt="" className={`absolute object-cover ${i===0 ? '-left-[2px] -top-[34px] h-[446px] w-[336px]' : i===1 ? 'left-[-40px] top-[-4px] h-[301px] w-[420px] translate-x-[12.5%] object-center' : 'left-0 top-[-19px] h-[331px] w-[331px] translate-y-[5%] object-top'}`} />
                  {c.overlay && <img src={c.overlay} alt="" className="absolute left-[25px] top-[132px] h-[161px] w-[42px]" />}
                </div>
                <div className="flex flex-col items-start gap-[11px] self-stretch px-[2.474px] pt-[17px]">
                  <span className="font-[family-name:var(--font-playfair-display)] text-[24.737px] italic leading-[34.632px] tracking-[-0.618px] text-[#1A1A1A]">{c.n}</span>
                  <div className="flex flex-col items-start self-stretch">
                    <span className="font-[family-name:var(--font-onest)] text-[24.737px] font-semibold leading-[34.632px] tracking-[-0.618px] text-[#1A1A1A]">{c.t}</span>
                    <div className="flex max-w-[712.438px] flex-col items-start self-stretch pt-[9.895px]">
                      <span className="w-[311px] font-[family-name:var(--font-onest)] text-[17.316px] font-normal leading-[29.685px] tracking-[0] text-[#64646D]">{c.d}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="ux-enter relative h-[976px] self-stretch overflow-hidden bg-[#F2F1EF]" style={{ animationDelay: "45ms" }}>
          <div className="absolute left-[61px] top-[103px] flex h-[132px] w-[1179px] flex-col items-center p-0">
            <div className="flex h-max w-[760px] max-w-[760px] flex-col items-start p-0">
              <h2 className="w-[760px] text-center font-[family-name:var(--font-playfair-display)] text-[40px] italic leading-[48px] tracking-[-1px] text-[#1A1A1A] [text-wrap-style:balance]">
                <span className="font-[family-name:var(--font-onest)] font-medium not-italic">One platform,</span><em className="font-normal italic"> two ways to create.</em>
              </h2>
              <div className="flex flex-col items-center self-stretch pt-[20px]">
                <p className="self-stretch text-center font-[family-name:var(--font-onest)] text-[18px] font-normal leading-[32px] tracking-[0] text-[#64646D] [text-wrap-style:pretty]">Whether you&apos;re putting together your everyday look or bringing a client&apos;s design to life, Mixe helps you visualise styles, explore combinations and make confident decisions.</p>
              </div>
            </div>
          </div>

          <div className="absolute left-[57px] top-[291px] inline-flex h-max w-max flex-row items-center gap-[21px] p-0">
            {/* Left card */}
            <div className="relative h-[548px] w-[573px] overflow-hidden rounded-[32px] border-[1.333px] border-[color(srgb_0.8549_0.8549_0.8706_/_0.6)] bg-white">
              <div className="flex h-[214px] w-[560px] flex-col items-start p-[32px]">
                <div className="flex flex-row items-center gap-[16px] self-stretch p-0">
                  <div className="grid h-[48px] w-[48px] grid-cols-[45.33px] grid-rows-[45.33px] rounded-[14px] border-[1.333px] border-[color(srgb_0.8549_0.8549_0.8706_/_0.7)] bg-white shadow-[0_2px_4px_0_color(srgb_0_0_0_/_0.03),_0_8px_18px_-12px_color(srgb_0_0_0_/_0.18)]">
                    <img src={"/assets/icons/landing-page/everyday-header-icon-bg.svg"} alt="" className="col-start-1 row-start-1 h-[17.904px] w-[24.378px] self-center justify-self-center" />
                  </div>
                  <span className="font-[family-name:var(--font-onest)] text-[20px] font-medium leading-[27.5px] tracking-[-0.4px] text-[#1A1A1A]">For everyday dressers</span>
                </div>
                <div className="flex flex-col items-start self-stretch pt-[16px]">
                  <p className="w-[522px] font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[24px] tracking-[0] text-[#64646D]">Explore outfit combinations, discover colours that complement your skin tone and see how shoes, bags and accessories come together before getting dressed.</p>
                </div>
                <div className="flex flex-row items-center self-stretch pb-[1.333px] pl-0 pr-[354px] pt-[16px]">
                  <div className="flex h-[20px] flex-row items-center gap-[8px]">
                    <span className="font-[family-name:var(--font-onest)] text-[14px] font-medium leading-[20px] tracking-[0] text-[#597374]">Explore your style</span>
                    <img src={"/assets/icons/landing-page/see-how-it-works-arrow.svg"} alt="" className="h-[8.75px] w-[10.5px]" />
                  </div>
                </div>
              </div>

              <div className="absolute left-[36px] top-[214px] flex h-max w-[500px] flex-col items-start overflow-hidden rounded-[16px] border border-[#E5E3E0] bg-white p-0 shadow-[0_16px_40px_-34px_color(display-p3_0.2157_0.1647_0.1176_/_0.50)]">
                <div className="flex h-max flex-row items-center gap-[201.36px] self-stretch border-b border-[#76787C] py-[8px] pl-[10px] pr-[9.99px]">
                  <div className="flex flex-row items-center gap-[6px] overflow-hidden">
                    {["All looks","Work","Occasion","Everyday"].map((t,i)=>(
                      <div key={t} className={`flex w-max flex-col items-center justify-center rounded-[33554400px] px-[8px] pb-[3.89px] pt-[3.5px] ${i===0?"bg-[#2B2C31]":" "}`}>
                        <span className={`text-center font-[family-name:var(--font-onest)] text-[8px] font-medium leading-[155%] ${i===0?"text-white":"text-[#76787C]"}`}>{t}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-row items-end gap-[4px] rounded-[33554400px] border border-[#E5E3E0] px-[6px] pb-[2.42px] pt-[1px]">
                    <img src={"/assets/icons/landing-page/feature-bullet-square.svg"} alt="" className="h-[10px] w-[10px] opacity-70" />
                    <span className="font-[family-name:var(--font-dm-sans)] text-[7px] font-normal leading-[155%] text-[#76787C]">Your looks</span>
                  </div>
                </div>
                <div className="grid h-[248px] grid-cols-4 grid-rows-2 gap-[6px] self-stretch p-[8px]">
                  {[
                    "/assets/images/landing-page/style-thumb-01.png",
                    "/assets/images/landing-page/style-thumb-02.png",
                    "/assets/images/landing-page/style-thumb-03.png",
                    "/assets/images/landing-page/style-thumb-04.png",
                    "/assets/images/landing-page/style-thumb-05.png",
                    "/assets/images/landing-page/style-thumb-06.png",
                    "/assets/images/landing-page/style-thumb-07.png",
                    "/assets/images/landing-page/style-thumb-08.png",
                  ].map((img,i)=>(
                    <div key={i} className="relative h-[112px] w-[113px] overflow-hidden rounded-[6px] bg-[#F8F7F5]">
                      <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right card */}
            <div className="relative h-[548px] w-[573px] overflow-hidden rounded-[32px] border-[1.333px] border-[color(srgb_0.8549_0.8549_0.8706_/_0.6)] bg-white">
              <div className="flex h-[213.333px] w-[585.333px] flex-col items-start p-[32px]">
                <div className="flex flex-row items-center gap-[16px] self-stretch p-0">
                  <div className="grid h-[48px] w-[48px] grid-cols-[45.33px] grid-rows-[45.33px] rounded-[14px] border-[1.333px] border-[color(srgb_0.8549_0.8549_0.8706_/_0.7)] bg-white shadow-[0_2px_4px_0_color(srgb_0_0_0_/_0.03),_0_8px_18px_-12px_color(srgb_0_0_0_/_0.18)]">
                    <img src={"/assets/icons/landing-page/designers-header-icon-bg.svg"} alt="" className="col-start-1 row-start-1 h-[17.063px] w-[22.75px] self-center justify-self-center" />
                  </div>
                  <span className="font-[family-name:var(--font-onest)] text-[20px] font-medium leading-[27.5px] tracking-[-0.4px] text-[#1A1A1A]">For Designers &amp; Tailors</span>
                </div>
                <div className="flex flex-col items-start self-stretch pt-[16px]">
                  <p className="w-[521.333px] font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[24px] tracking-[0] text-[#64646D]">Create visual previews of your designs, share them with clients and get everyone on the same page before cutting fabric or starting production.</p>
                </div>
                <div className="flex flex-row items-center self-stretch pb-[1.333px] pl-0 pr-[408.333px] pt-[16px]">
                  <div className="flex h-[20px] flex-row items-center gap-[8px]">
                    <span className="font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[20px] tracking-[0] text-[#597374]">Start creating</span>
                    <img src={"/assets/icons/landing-page/see-how-it-works-arrow.svg"} alt="" className="h-[8.75px] w-[10.5px]" />
                  </div>
                </div>
              </div>

              <div className="absolute left-[36px] top-[214px] flex h-max w-[500px] flex-col items-start overflow-hidden rounded-[16px] border border-[#E5E3E0] bg-white p-0 shadow-[0_16px_40px_-34px_color(display-p3_0.2157_0.1647_0.1176_/_0.50)]">
                <div className="flex h-max flex-row items-center gap-[201.36px] self-stretch border-b border-[#76787C] py-[8px] pl-[10px] pr-[9.99px]">
                  <div className="flex flex-row items-center gap-[6px] overflow-hidden">
                    {["All looks","Work","Occasion","Everyday"].map((t,i)=>(
                      <div key={t} className={`flex w-max flex-col items-center justify-center rounded-[33554400px] px-[8px] pb-[3.89px] pt-[3.5px] ${i===0?"bg-[#2B2C31]":" "}`}>
                        <span className={`text-center font-[family-name:var(--font-onest)] text-[8px] font-medium leading-[155%] ${i===0?"text-white":"text-[#76787C]"}`}>{t}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-row items-end gap-[4px] rounded-[33554400px] border border-[#E5E3E0] px-[6px] pb-[2.42px] pt-[1px]">
                    <img src={"/assets/icons/landing-page/feature-bullet-square.svg"} alt="" className="h-[10px] w-[10px] opacity-70" />
                    <span className="font-[family-name:var(--font-dm-sans)] text-[7px] font-normal leading-[155%] text-[#76787C]">Your looks</span>
                  </div>
                </div>
                <div className="grid h-[248px] grid-cols-4 grid-rows-2 gap-[6px] self-stretch p-[8px]">
                  <div className="col-span-2 row-span-2 relative h-[225px] w-[225px] overflow-hidden rounded-[6px] bg-[#2B2C31]">
                    <img src={"/assets/images/landing-page/designers-phone-mock.png"} alt="" className="absolute -left-[25px] -top-[82.39px] h-[497px] w-[279px] object-cover [aspect-ratio:32/57]" />
                  </div>
                  {[
                    "/assets/images/landing-page/style-thumb-01.png",
                    "/assets/images/landing-page/style-thumb-01.png",
                    "/assets/images/landing-page/style-thumb-01.png",
                    "/assets/images/landing-page/style-thumb-01.png",
                  ].map((img,i)=>(
                    <div key={i} className="relative h-[112px] w-[113px] overflow-hidden rounded-[6px] bg-[#F8F7F5]">
                      <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="ux-enter relative h-[813px] self-stretch overflow-hidden bg-white" style={{ animationDelay: "90ms" }}>
          <div className="absolute left-[calc(50%_-_571px)] top-[150px] h-[569px] w-[1142px] overflow-hidden rounded-[16px] bg-[#3D2417]">
            <img src={"/assets/icons/landing-page/create-looks-beige-blob.svg"} alt="" className="absolute -left-[142.8px] top-[87.2px] h-[770.8px] w-[1025.6px] max-w-none" />
            <img src={"/assets/images/landing-page/create-looks-woman.png"} alt="" className="absolute -left-[15px] top-[49px] h-[1090px] w-[727px] object-cover [aspect-ratio:727/1090]" />
            <p className="absolute left-[545px] top-[107px] font-[family-name:var(--font-playfair-display)] text-[64px] italic leading-[79px] text-white">
              <span className="font-normal italic">Create Looks<br />You&apos;ll Love</span>
            </p>
            <p className="absolute left-[551px] top-[279px] w-[386px] font-[family-name:var(--font-onest)] text-[18px] font-normal leading-[32px] text-[#C3C8CB]">Drag new colours and fabric swatches onto the pieces you already own — and see the full look take shape in real time.</p>
            <div className="absolute left-[51px] top-[57px] inline-flex w-max flex-col items-start p-0">
              <LogoMarkSmall light />
            </div>
            <button className="ux-press absolute left-[551px] top-[408px] inline-flex h-max w-max flex-row items-center justify-center gap-[10px] rounded-[6px] bg-[#E4D7C4] px-[38px] py-0">
              <span className="flex h-[55px] w-[113px] flex-col justify-center font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[79px] text-[#17181B]">Style your look</span>
              <img src={"/assets/icons/landing-page/plus-icon.svg"} alt="" className="h-[25px] w-[25px]" />
            </button>
          </div>
        </section>

        <section className="ux-enter flex w-[1212px] flex-col items-start justify-start pb-[112px] pl-[67px] pr-[89px] pt-0" style={{ animationDelay: "135ms" }}>
          <div className="flex w-[1139px] flex-row items-start gap-[160px] p-0">
            <div className="flex h-[665.333px] w-[303px] shrink-0 flex-col items-start gap-[24px] p-0">
              <h2 className="w-[448px] font-[family-name:var(--font-onest)] text-[40px] italic leading-[48px] tracking-[-1px] text-[#1A1A1A] [text-wrap-style:balance]">
                <span className="font-normal not-italic">Getting started with </span><em className="font-[family-name:var(--font-playfair-display)] font-medium italic">Mixe</em>
              </h2>
              <div className="flex h-[19.38px] w-[179.11px] shrink-0 flex-row items-center justify-center gap-[5.434px] p-0">
                <span className="w-[160.121px] shrink-0 text-center font-[family-name:var(--font-onest)] text-[12.5px] font-medium leading-[19.38px] text-[#22201C] underline decoration-[color(display-p3_0.898_0.8706_0.8235)] decoration-[1px]">Compare plans and pricing</span>
                <img src={"/assets/icons/landing-page/heart-icon.svg"} alt="" className="h-[14px] w-[14px]" />
              </div>
              <div className="flex h-[127px] shrink-0 flex-col items-start gap-[2.9px] self-stretch rounded-[16px] border border-[#E5DED2] bg-[#FDFCF9B2] px-[16px] pb-[18.74px] pt-[15px]">
                <span className="self-stretch font-[family-name:var(--font-onest)] text-[11px] font-medium leading-[17px] text-[#22201C]">Not sure where to start?</span>
                <span className="w-[238px] font-[family-name:var(--font-onest)] text-[11px] font-normal leading-[17.88px] text-[#716A60]">Begin with three pieces you already own. mixe will take it from there.</span>
                <div className="flex h-[26.15px] w-[115.69px] shrink-0 flex-row items-end justify-center gap-[3.692px] px-0 pb-[1.05px] pt-[8.1px]">
                  <span className="w-[100.153px] shrink-0 text-center font-[family-name:var(--font-onest)] text-[11px] font-medium leading-[17px] text-[#22201C] underline decoration-[color(display-p3_0.898_0.8706_0.8235)] decoration-[1px]">Build your firstlook</span>
                  <img src={"/assets/icons/landing-page/star-icon.svg"} alt="" className="h-[12px] w-[12px]" />
                </div>
              </div>
            </div>

            <div className="flex h-max w-[699px] shrink-0 flex-col items-start gap-[52px] p-0">
              <div className="flex flex-col items-start self-stretch border-t border-[#E5E3E0] p-0">
                {FAQ_ITEMS.map((item, i) => {
                  const isOpen = openFaq === i;
                  return (
                    <div key={i} className="flex flex-col items-start self-stretch border-b border-[#E5E3E0] bg-white p-0">
                      <button type="button" aria-expanded={isOpen} onClick={() => setOpenFaq(isOpen ? null : i)} className="ux-press flex h-max w-full cursor-pointer flex-row items-center justify-between self-stretch px-[16px] py-[18px] text-left">
                        <span className="font-[family-name:var(--font-dm-sans)] text-[13.5px] font-medium leading-[18.56px] text-[#17181B]">{item.q}</span>
                        <div className={`flex h-[24px] w-[24px] shrink-0 flex-col items-center justify-start rounded-[33554400px] px-0 py-[5px] ${isOpen ? "border border-[#17181B] bg-[#17181B]" : "border border-[#E5E3E0] bg-[#F8F7F5]"}`}>
                          <img src={isOpen ? "/assets/icons/landing-page/faq-open-icon.svg" : "/assets/icons/landing-page/faq-closed-icon.svg"} alt="" className="h-[12px] w-[12px]" />
                        </div>
                      </button>
                      {isOpen && (
                        <div className="flex flex-col items-start self-stretch overflow-hidden p-0">
                          <div className="flex w-[570px] max-w-[570px] flex-col items-start px-[16px] pb-[20px] pt-0">
                            <p className="font-[family-name:var(--font-dm-sans)] text-[13px] font-normal leading-[21.13px] text-[#76787C]">
                              {item.a.map((line, j) => <span key={j} className="block">{line}</span>)}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex h-max flex-row flex-wrap content-center items-center gap-x-[354.16px] gap-y-[12px] self-stretch px-[16px] py-0">
                <span className="font-[family-name:var(--font-dm-sans)] text-[11px] font-normal leading-[17px] text-[#76787C]">Still wondering about something?</span>
                <div className="flex w-[105.89px] flex-row items-end justify-center gap-[3.75px] p-0">
                  <span className="font-[family-name:var(--font-dm-sans)] text-[11px] font-medium leading-[17px] text-[#17181B] underline">Talk to the studio</span>
                  <img src={"/assets/icons/landing-page/moodboard-icon.svg"} alt="" className="h-[12px] w-[12px]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="ux-enter px-[108px] pb-[80px]" style={{ animationDelay: "180ms" }}>
          <div className="inline-flex min-h-[380px] w-full max-w-[1064px] flex-row items-center justify-center gap-[14.937px] overflow-hidden rounded-[32px] border-[1.333px] border-[color(srgb_0.8549_0.8549_0.8706_/_0.6)] bg-[#F7F7F7] py-[1px] pl-[1.333px] pr-[1px]">
            <div className="flex h-max w-[583.729px] flex-col items-start p-[40px_48px]">
              <h2 className="w-[567px] font-[family-name:var(--font-playfair-display)] text-[40px] italic leading-[48px] tracking-[-1px] text-[#1A1A1A] [text-wrap-style:balance]">Are you ready to start mixing?</h2>
              <div className="flex w-max flex-col items-start pt-[16px]">
                <p className="w-[501px] font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[28px] tracking-[0] text-[#64646D] [text-wrap-style:pretty]">Be part of a community exploring new colours, experimenting with combinations and making every outfit their own.</p>
              </div>
              <div className="flex flex-row items-center self-stretch pb-0 pl-0 pr-[255.729px] pt-[28px]">
                <div className="flex flex-col items-start gap-[10px]">
                  <button className="ux-press flex h-[56px] w-[232px] flex-row items-center justify-center gap-[22px] rounded-[10px] bg-[#2B2C31] px-[33px] py-0">
                    <span className="font-[family-name:var(--font-onest)] text-[16px] font-semibold text-white">Join Mixe</span>
                    <img src={"/assets/icons/landing-page/nav-next-arrow.svg"} alt="" className="h-[19px] w-[19px] rotate-180" />
                  </button>
                  <span className="font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[20px] tracking-[0] text-[#64646D]">No credit card required</span>
                </div>
              </div>
            </div>
            <div style={{ background: `url('${"/assets/images/landing-page/getting-started-bg-left.png"}') 16.584px -0.384px / 98.373% 161.4% no-repeat, url('${"/assets/images/landing-page/getting-started-bg-right.png"}') -798.502px 94.836px / 100% 123.057% no-repeat` }} className="h-[378px] w-[463px]" />
          </div>
        </section>

        <footer className="ux-enter flex flex-col items-center self-stretch overflow-hidden bg-white px-[50px] pb-[88.42px] pt-[111px]" style={{ animationDelay: "225ms" }}>
          <div className="flex w-[1180px] max-w-[1180px] flex-col items-start gap-[40px] self-stretch px-[40px] py-0">
            <div className="grid h-[152.58px] grid-cols-[minmax(0,1.35fr)_minmax(0,0.70fr)_minmax(0,0.70fr)_minmax(0,1.25fr)] grid-rows-[152.58px] gap-[32px] self-stretch">
              <div className="col-start-1 row-start-1 flex h-max flex-col items-start gap-[15.5px] self-stretch justify-self-stretch pb-[37.47px]">
                <div className="flex w-max flex-col items-start p-0">
                  <div className="relative h-[34.832px] w-[111px]">
                    <span className="absolute left-[calc(50%_-_19.619px)] top-0 flex h-[34.832px] w-[75.119px] flex-col justify-center text-center font-[family-name:var(--font-playfair-display)] text-[30.529px] font-medium text-black">
                      <span><em className="font-normal italic">mixe</em><span className="font-[family-name:var(--font-noto-sans)] font-medium">.</span></span>
                    </span>
                    <div className="absolute left-[calc(50%_-_55.5px)] top-0 h-[22.662px] w-[24.34px] rounded-[2.595px] border-[1.526px] border-[color(display-p3_0.0171_0.0171_0.0171)]" />
                    <div className="absolute left-[calc(50%_-_49.205px)] top-[6.715px] h-[22.662px] w-[24.34px] rounded-[2.595px] border-[1.526px] border-[color(display-p3_0.0171_0.0171_0.0171)]" />
                  </div>
                </div>
                <p className="w-[235px] font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[162.5%] text-[#76787C]">Made for getting dressed, not guessing.<br />Preview the look before you commit.</p>
                <div className="flex flex-row items-center gap-[4px] p-0">
                  <span className="font-[family-name:var(--font-onest)] text-[11.5px] font-medium leading-[17.83px] text-[#76787C] underline decoration-[#17181B] decoration-[1px]">Open the look builder</span>
                  <img src={"/assets/icons/landing-page/faq-chevron.svg"} alt="" className="h-[12px] w-[12px]" />
                </div>
              </div>

              <div className="col-start-2 row-start-1 flex h-max w-[175.7px] flex-col items-start gap-[12px] pb-[34.8px]">
                <span className="font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase leading-[120%] tracking-[1.33px] text-[#76787C]">Product</span>
                <div className="flex flex-col items-start gap-[10px] self-stretch p-0">
                  {["Look builder","How it works","For designers"].map((t)=>(
                    <span key={t} className="font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[155%] text-[#76787C]">{t}</span>
                  ))}
                </div>
              </div>

              <div className="col-start-3 row-start-1 flex h-max w-[175.7px] flex-col items-start gap-[12px] p-0">
                <span className="font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase leading-[120%] tracking-[1.33px] text-[#76787C]">Studio</span>
                <div className="flex flex-col items-start gap-[10px] self-stretch p-0">
                  {["Pricing","Questions","The journal"].map((t)=>(
                    t === "The journal" ? (
                      <Link key={t} href="/blog" className="ux-press font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[155%] text-[#76787C] no-underline hover:underline">{t}</Link>
                    ) : (
                      <span key={t} className="font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[155%] text-[#76787C]">{t}</span>
                    )
                  ))}
                </div>
              </div>

              <div className="col-start-4 row-start-1 flex h-max w-[313.75px] flex-col items-start gap-[9px] pb-[27.64px]">
                <span className="font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase leading-[120%] tracking-[1.33px] text-[#76787C]">Style notes, occasionally</span>
                <span className="self-stretch font-[family-name:var(--font-dm-sans)] text-[11.5px] font-normal leading-[18.69px] text-[#76787C]">One thoughtful email a month. No noise, no urgency.</span>
                <div className="flex h-max flex-row items-center gap-[4px] self-stretch rounded-[8px] border border-[#E5E3E0] bg-[#F8F7F5] px-[4px] pb-[4px] pt-[7px]">
                  <div className="flex h-max min-w-0 grow basis-0 flex-col items-start px-[8px] pb-[7.59px] pt-[7px]">
                    <span className="font-[family-name:var(--font-dm-sans)] text-[12px] font-normal text-[#76787C]">you@example.com</span>
                  </div>
                  <div className="flex h-[28px] w-[28px] flex-col items-center justify-start rounded-[6px] bg-[#22201C] px-0 py-[7px]">
                    <img src={"/assets/icons/landing-page/faq-chevron-alt.svg"} alt="" className="h-[14px] w-[14px]" />
                  </div>
                </div>
                <div className="flex flex-row items-start gap-[16px] self-stretch pt-[7px]">
                  {["Instagram","Pinterest","LinkedIn"].map((t)=>(
                    <span key={t} className="font-[family-name:var(--font-dm-sans)] text-[10.5px] font-normal leading-[16.27px] text-[#76787C]">{t}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex h-max flex-row items-center justify-between self-stretch border-t border-[#E5DED2] pt-[20px]">
              <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-normal leading-[155%] text-[#9B9488]">© 2026 mixe studio. Style, made certain.</span>
              <div className="flex flex-row items-center justify-end gap-[20px]">
                <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-normal leading-[155%] text-[#9B9488]">hello@mixe.studio</span>
                <div className="flex flex-row items-center gap-[6px]">
                  <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-normal uppercase leading-[155%] tracking-[1.4px] text-[#716A60]">Back to top</span>
                  <div className="flex h-[24px] w-[24px] flex-col items-center justify-start rounded-[33554400px] border border-[#E5DED2] bg-[#F6F2EA] px-0 py-[5px]">
                    <img src={"/assets/icons/landing-page/faq-plus.svg"} alt="" className="h-[12px] w-[12px]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </footer>

      {authModal && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-[rgba(43,44,49,0.78)] px-4 py-6" onMouseDown={(e) => { if (e.target === e.currentTarget) setAuthModal(null); }}>
          <div className="mx-auto flex min-h-full w-full max-w-[624px] items-start justify-center sm:items-center">
            <div className="ux-scale-in w-[624px] max-w-full rounded-[16px] bg-white [box-shadow:-1px_1px_16.9px_1px_rgba(0,0,0,0.03)]">
              <div className="px-[20px] pb-[40px] pt-[17.6px] sm:px-0 sm:pb-[48px] sm:pt-0">
                <div className="ux-enter flex w-full items-center justify-between sm:ml-[44px] sm:mt-[49px] sm:w-[536px]" style={{ animationDelay: "45ms" }}>
                  <MixeWordmark />
                  <button type="button" aria-label="Close" onClick={() => setAuthModal(null)} className="ux-press flex h-[48px] w-[48px] shrink-0 cursor-pointer items-center justify-center rounded-full border-[0.5px] border-[#76787C] bg-transparent">
                    <img src="/assets/icons/auth/close-button.svg" alt="" className="h-[32px] w-[32px]" />
                  </button>
                </div>

                <div className="ux-enter mt-[29px] flex w-full flex-col sm:ml-[44px] sm:w-[536px]" style={{ animationDelay: "90ms" }}>
                  <span className="font-[family-name:var(--font-onest)] text-[12px] font-extralight uppercase leading-[36px] tracking-[1px] text-[#000000]">Start Free</span>
                  <div className="mt-0 flex w-full flex-col gap-[26px]">
                    <div className="flex w-full flex-col gap-[14px]">
                      <h2 className="w-full whitespace-nowrap font-[family-name:var(--font-instrument-serif)] text-[32px] font-normal leading-[1.1] tracking-[0] text-[#000000] sm:h-[51px] sm:text-[48px] sm:leading-[51px]">
                        {authModal === "register" ? "Good style is just a good mix." : "Step back into your wardrobe."}
                      </h2>
                      <p className={`w-full font-[family-name:var(--font-onest)] text-[16px] font-normal tracking-[0] text-[#76787C] ${authModal === "register" ? "leading-[26px] sm:h-[52px]" : "leading-[26px] sm:h-[26px]"}`}>
                        {authModal === "register"
                          ? "Mix colours for your undertone, preview the fit on you, and walk out knowing it works."
                          : "Log in to pick up your saved looks, client previews and colour notes."}
                      </p>
                    </div>

                    <div className="flex w-full flex-col gap-[16px] sm:h-[63px] sm:flex-row sm:items-center sm:gap-[28px]">
                      <a href={`${API_BASE_URL}/api/v1/auth/google/login`} className="ux-press flex h-[63px] w-full items-center justify-center rounded-[10px] border-[0.5px] border-[#76787C] sm:w-[254px]">
                        <div className="flex items-center gap-[9px]">
                          <img src="/assets/icons/auth/google.svg" alt="" className="h-[24px] w-[24px]" />
                          <span className="font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[30px] text-[#2B2C31]">Continue with Google</span>
                        </div>
                      </a>
                      <button type="button" onClick={() => setAuthMsg({ tone: "info", text: "Apple sign-in is not available yet." })} className="ux-press flex h-[63px] w-full cursor-pointer items-center justify-center rounded-[10px] border-[0.5px] border-[#76787C] bg-transparent sm:w-[254px]">
                        <div className="flex items-center gap-[9px]">
                          <img src="/assets/icons/auth/apple.svg" alt="" className="h-[24px] w-[24px]" />
                          <span className="font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[30px] text-[#2B2C31]">Continue with Apple</span>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>

                <div className={`flex w-full items-center gap-[15px] sm:ml-[46px] sm:w-[532.014px] ${authModal === "register" ? "mt-[13px]" : "mt-[39px]"}`}>
                  <div className="h-px w-[246.014px] max-w-full flex-1 bg-[#C3C8CB]" />
                  <span className="font-[family-name:var(--font-onest)] text-[10px] font-normal leading-[26px] text-[#76787C]">or</span>
                  <div className="h-px w-[246.014px] max-w-full flex-1 bg-[#C3C8CB]" />
                </div>

                <form className="ux-enter w-full" style={{ animationDelay: "135ms" }} onSubmit={submitAuth} noValidate>
                  {authModal === "register" ? (
                    <div className="sm:mt-0">
                      <div className="group/field mt-0 flex w-full flex-col gap-[6px] sm:ml-[48px] sm:w-[537px]">
                        <label htmlFor="landing-displayName" className="ux-field-label font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#000000]">Full Name</label>
                        <div className={`ux-field flex h-[63px] w-full items-start rounded-[10px] border-[0.5px] border-[#76787C] px-[17px] pt-[17px] ${fieldErrors.firstName ? "ux-field-error" : ""}`}>
                          <input id="landing-displayName" aria-invalid={Boolean(fieldErrors.firstName)} aria-describedby={fieldErrors.firstName ? "landing-name-error" : undefined} className="h-[30px] w-full max-w-[235px] bg-transparent font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#17181B] outline-none placeholder:text-[#76787C]" placeholder="Amara John" value={displayName} onChange={(e) => { setDisplayName(e.target.value); clearFieldError("firstName"); }} autoComplete="name" />
                        </div>
                        <FieldError id="landing-name-error" message={fieldErrors.firstName} />
                      </div>
                      <div className="group/field mt-[21px] flex w-full flex-col gap-[6px] sm:ml-[46px] sm:w-[537px]">
                        <label htmlFor="landing-email" className="ux-field-label font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#000000]">Email Address</label>
                        <div className={`ux-field flex h-[63px] w-full items-start rounded-[10px] border-[0.5px] border-[#76787C] px-[17px] pt-[17px] ${fieldErrors.email ? "ux-field-error" : ""}`}>
                          <input id="landing-email" type="email" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "landing-email-error" : undefined} className="h-[30px] w-full max-w-[235px] bg-transparent font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#17181B] outline-none placeholder:text-[#76787C]" placeholder="amarajohn@gmail.com" value={email} onChange={(e) => { setEmail(e.target.value); clearFieldError("email"); }} autoComplete="email" />
                        </div>
                        <FieldError id="landing-email-error" message={fieldErrors.email} />
                      </div>
                      <div className="group/field mt-[21px] flex w-full flex-col gap-[6px] sm:ml-[48px] sm:w-[537px]">
                        <label htmlFor="landing-password" className="ux-field-label font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#000000]">Password</label>
                        <div className={`ux-field flex h-[63px] w-full items-start rounded-[10px] border-[0.5px] border-[#76787C] px-[17px] pt-[17px] ${fieldErrors.password ? "ux-field-error" : ""}`}>
                          <input id="landing-password" type="password" aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? "landing-password-error" : undefined} className="h-[30px] w-full max-w-[235px] bg-transparent font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#17181B] outline-none placeholder:text-[#76787C]" placeholder="At least 8 characters" value={password} onChange={(e) => { setPassword(e.target.value); clearFieldError("password"); }} autoComplete="new-password" />
                        </div>
                        <FieldError id="landing-password-error" message={fieldErrors.password} />
                      </div>
                      <div className="mt-[39px] sm:ml-[48px] sm:w-[539px]">
                        <button type="submit" disabled={authBusy} className="ux-press flex h-[80px] w-full cursor-pointer items-start rounded-[10px] bg-[#2B2C31] pb-[23px] pl-[20px] pr-[29px] pt-[25px] disabled:opacity-60">
                          <div className="flex h-[32px] w-full max-w-[490px] items-center justify-between">
                            <span className="font-[family-name:var(--font-onest)] text-[16px] font-semibold leading-[30px] text-[#FFFFFF]">{authBusy ? "Please wait..." : "Create my account"}</span>
                            <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[32px] w-[32px]" />
                          </div>
                        </button>
                        <p className="mt-[30px] w-full text-center font-[family-name:var(--font-onest)] text-[14px] leading-[30px] tracking-[0] sm:ml-[157px] sm:w-[214px]">
                          <span className="font-normal text-[#17181B]">Already have an account? </span>
                          <button type="button" onClick={() => { setFieldErrors({}); setAuthMsg(null); setAuthModal("login"); }} className="ux-press cursor-pointer bg-transparent p-0 font-medium text-[#17181B] underline [text-decoration-skip-ink:none]">Log in</button>
                        </p>
                        <p className="mt-[13px] w-full text-center font-[family-name:var(--font-onest)] text-[14px] font-light leading-[30px] tracking-[0] text-[#76787C] sm:-ml-[2px] sm:w-[537px]">By continuing you agree to our considered approach to your data. We never sell it.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="sm:mt-0">
                      <div className="group/field mt-[1px] flex w-full flex-col gap-[6px] sm:ml-[48px] sm:w-[537px]">
                        <label htmlFor="landing-email-login" className="ux-field-label font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#000000]">Email Address</label>
                        <div className={`ux-field flex h-[63px] w-full items-start rounded-[10px] border-[0.5px] border-[#76787C] px-[17px] pt-[17px] ${fieldErrors.email ? "ux-field-error" : ""}`}>
                          <input id="landing-email-login" type="email" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "landing-email-login-error" : undefined} className="h-[30px] w-full max-w-[235px] bg-transparent font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#17181B] outline-none placeholder:text-[#76787C]" placeholder="amarajohn@gmail.com" value={email} onChange={(e) => { setEmail(e.target.value); clearFieldError("email"); }} autoComplete="email" />
                        </div>
                        <FieldError id="landing-email-login-error" message={fieldErrors.email} />
                      </div>
                      <div className="group/field mt-[21px] flex w-full flex-col gap-[6px] sm:ml-[48px] sm:w-[537px]">
                        <label htmlFor="landing-password-login" className="ux-field-label font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#000000]">Password</label>
                        <div className={`ux-field flex h-[63px] w-full items-start rounded-[10px] border-[0.5px] border-[#76787C] px-[17px] pt-[17px] ${fieldErrors.password ? "ux-field-error" : ""}`}>
                          <input id="landing-password-login" type="password" aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? "landing-password-login-error" : undefined} className="h-[30px] w-full max-w-[235px] bg-transparent font-[family-name:var(--font-onest)] text-[14px] font-normal leading-[30px] text-[#17181B] outline-none placeholder:text-[#76787C]" placeholder="At least 8 characters" value={password} onChange={(e) => { setPassword(e.target.value); clearFieldError("password"); }} autoComplete="current-password" />
                        </div>
                        <FieldError id="landing-password-login-error" message={fieldErrors.password} />
                      </div>
                      <div className="mt-[24px] flex w-full justify-end sm:ml-[48px] sm:w-[537px]">
                        <button type="button" onClick={() => setAuthMsg({ tone: "info", text: "Use the auth page for password reset." })} className="ux-press cursor-pointer bg-transparent p-0 font-[family-name:var(--font-onest)] text-[14px] font-medium leading-[30px] text-[#17181B] underline [text-decoration-skip-ink:none]">Forgot password?</button>
                      </div>
                      <div className="mt-[28px] sm:ml-[48px] sm:w-[539px]">
                        <button type="submit" disabled={authBusy} className="ux-press flex h-[80px] w-full cursor-pointer items-start rounded-[10px] bg-[#2B2C31] pb-[23px] pl-[20px] pr-[29px] pt-[25px] disabled:opacity-60">
                          <div className="flex h-[32px] w-full max-w-[490px] items-center justify-between">
                            <span className="font-[family-name:var(--font-onest)] text-[16px] font-semibold leading-[30px] text-[#FFFFFF]">{authBusy ? "Please wait..." : "Log in"}</span>
                            <img src="/assets/icons/auth/arrow-right.svg" alt="" className="h-[32px] w-[32px]" />
                          </div>
                        </button>
                        <p className="mt-[30px] w-full text-center font-[family-name:var(--font-onest)] text-[14px] leading-[30px] tracking-[0] text-[#17181B] sm:ml-[134px] sm:w-[271px]">
                          <span className="font-normal">Don&apos;t have an account? </span>
                          <button type="button" onClick={() => { setFieldErrors({}); setAuthMsg(null); setAuthModal("register"); }} className="ux-press cursor-pointer bg-transparent p-0 font-semibold underline [text-decoration-skip-ink:none]">Create account</button>
                        </p>
                      </div>
                    </div>
                  )}
                </form>
                {authMsg && (
                  <p className={`mt-4 w-full font-[family-name:var(--font-onest)] text-[14px] leading-[22px] sm:ml-[48px] sm:w-[537px] ${authMsg.tone === "error" ? "text-[#B42318]" : authMsg.tone === "ok" ? "text-[#027A48]" : "text-[#475467]"}`} role="status" aria-live="polite">{authMsg.text}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
}

const MOBILE_MENU_ITEMS = [
  { label: "Home", width: 56 },
  { label: "Product", width: 57 },
  { label: "Blog", width: 57, href: "/blog" },
  { label: "Pricing", width: 56 },
  { label: "Log in", width: 52, href: "/auth?mode=login" },
  { label: "Sign up", width: 56, href: "/auth?mode=register" },
];

function MobileHero({ phase, pauseHandlers }: { phase: 1 | 2; pauseHandlers: HeroPauseHandlers }) {
  const two = phase === 2;

  return (
    <section
      className="ux-enter relative h-[758px] w-[390px] overflow-hidden"
      style={{ animationDelay: "45ms" }}
      {...pauseHandlers}
      aria-label="Mixe hero"
    >
      <div className={`hero-morph-surface absolute inset-0 ${two ? "bg-[#F8F7F5]" : "bg-white"}`}>
        <div className="hero-morph-fade absolute inset-0" data-active={!two} data-variant="out-up" aria-hidden={two}>
          <span className="absolute left-[calc(50%_-_236px)] top-[66px] flex h-[124.551px] w-[472.518px] flex-col justify-center text-center font-[family-name:var(--font-onest)] text-[121.158px] font-semibold uppercase leading-[34.894px] tracking-[-0.08em] text-[#2B2C31]">Colors</span>

          <div
            className="absolute left-[195px] top-[374px] h-[73px] w-[174px] bg-no-repeat"
            style={{
              backgroundImage: "url('/assets/images/landing-page/hero-side-accent.png')",
              backgroundSize: "129.235% 100%",
              backgroundPosition: "-0.431px 0",
            }}
          />
          <div className="absolute left-[50px] top-[542px] h-[5px] w-[90px] rounded-full bg-[#2B2C31]/35 blur-[5.95px]" />
          <div className="absolute left-[257px] top-[547px] h-[5px] w-[90px] rounded-full bg-[#2B2C31]/35 blur-[5.95px]" />
          <img src={"/assets/images/landing-page/hero-main-figure.png"} alt="" className="absolute -left-[20px] top-[85px] h-[494px] w-[410px] bg-cover bg-center object-cover" />

          <div className="absolute left-[210px] top-[553px] flex h-max w-[152px] flex-col items-end justify-start gap-[2px] p-0">
            <span className="h-[50px] w-[152px] text-right font-[family-name:var(--font-onest)] text-[12px] font-thin uppercase leading-[25px] tracking-[1px] text-[#000] [text-wrap-style:balance]">matching your exact skin tones</span>
            <div className="relative h-0 w-[87.023px]">
              <img src={"/assets/icons/landing-page/hero-underline-short.svg"} alt="" className="absolute -top-[1px] left-0 h-px w-[87.023px]" />
            </div>
          </div>

          <div className="absolute left-[28px] top-[26px] flex h-max w-[213px] flex-col items-start justify-start gap-[5px] p-0">
            <span className="h-[36px] w-[151px] font-[family-name:var(--font-onest)] text-[10px] font-thin uppercase leading-[17px] tracking-[1px] text-[#000] [text-wrap-style:balance]">Find your colors with Mixe</span>
            <div className="relative h-0 w-[107px]">
              <img src={"/assets/icons/landing-page/hero-underline-long.svg"} alt="" className="absolute -top-[1px] left-0 h-px w-[107px]" />
            </div>
          </div>
        </div>

        <div className="hero-morph-fade absolute inset-0" data-active={two} data-variant="in-up" aria-hidden={!two}>
          <div className="absolute left-[30px] top-[16px] flex h-[86px] w-[330px] flex-col items-center gap-[-2px] text-center">
            <span className="w-full text-center font-[family-name:var(--font-onest)] text-[40px] font-semibold leading-[52px] tracking-[-0.05em] text-[#3D2417]">
              Mixing <span className="text-[#3D2417]/[0.34]">styles</span>
            </span>
            <span className="w-full text-center font-[family-name:var(--font-onest)] text-[12px] font-thin uppercase leading-[36px] tracking-[1px] text-black"> Create looks that feel like you.</span>
          </div>

          <div className="absolute left-[111px] top-[145px] flex w-[169px] flex-col gap-[8px]">
            {toneRows.map((row, rowIndex) => (
              <div key={rowIndex} className="flex items-center gap-[6px]">
                {row.map((color) => (
                  <div key={color} className="h-[29px] w-[29px] rounded-full" style={{ backgroundColor: color }} />
                ))}
              </div>
            ))}
          </div>

          <img src="/assets/images/landing-page/hero-2-mobile-figure.png" alt="" className="absolute -left-[16px] top-[42px] h-[563px] w-[423px] max-w-none object-cover object-top" />

          <div className="absolute left-[160px] top-[576px] h-[5px] w-[90px] rounded-full bg-[#2B2C31]/35 blur-[11.9px]" />
          <div className="absolute left-[221px] top-[576px] h-[5px] w-[90px] rounded-full bg-[#2B2C31]/35 blur-[11.9px]" />
        </div>

        <div className="absolute left-[28px] top-[649px] z-10 flex h-max w-[334px] flex-row items-center justify-start gap-[14px] p-0">
          <button type="button" className="ux-press flex h-[48px] w-[160px] shrink-0 items-center justify-center whitespace-nowrap rounded-[10px] border border-[#C3C8CB] px-[20px] py-0 font-[family-name:var(--font-onest)] text-[14px] font-semibold text-[#17181B]">See how it works</button>
          <button type="button" className="ux-press flex h-[48px] w-[160px] shrink-0 items-center justify-center rounded-[10px] bg-[#2B2C31] px-[20px] py-0 font-[family-name:var(--font-onest)] text-[14px] font-semibold text-[#FFF]">Build my pallete</button>
        </div>
      </div>
    </section>
  );
}

function MobileColorCards() {
  const cards = [
    {
      width: "w-[290px]",
      img: "/assets/images/landing-page/real-skin-card-deep-warm.png",
      badge: "Deep . Warm",
      badgeClass: "left-[15px] top-[26px] w-[74px] pl-[5px] pr-[4px]",
      badgeTextClass: "w-[65px]",
      dotClass: "left-[20px] top-[289px] w-[64px]",
      dots: ["#C26A45", "#2B2C31"],
      dotBorder: [false, false],
      title: "Terracotta and black",
      titleClass: "text-[16px]",
      copy: "A warm, earthy top echoes the golden depth in her skin, and black trousers keep it sharp.",
      copyClass: "text-[14px]",
    },
    {
      width: "w-[273px]",
      img: "/assets/images/landing-page/real-skin-card-fair-cool.png",
      badge: "FAIR . COOl",
      badgeClass: "left-[20px] top-[30px] w-[74px] pl-[5px] pr-[4px]",
      badgeTextClass: "w-[65px]",
      dotClass: "left-[11px] top-[297px] w-[90px]",
      dots: ["#B79FD6", "#FFF", "#2B2C31"],
      dotBorder: [false, true, false],
      title: "Lavender and white",
      titleClass: "text-[16px]",
      copy: "Lavender has a blue base, which keeps fair, cool skin luminous. The white tee adds a clean break",
      copyClass: "text-[14px]",
    },
    {
      width: "w-[273px]",
      img: "/assets/images/landing-page/real-skin-card-medium-neutral.png",
      badge: "Medium . Neutral",
      badgeClass: "left-[20px] top-[30px] w-[102px] pl-[5px] pr-[3px]",
      badgeTextClass: "w-[94px]",
      dotClass: "left-[16px] top-[293px] w-[64px]",
      dots: ["#98A79A", "#3C5A86"],
      dotBorder: [false, false],
      title: "Sage and denim",
      titleClass: "text-[16px]",
      copy: "Muted sage and denim blue sit in the middle of the color wheel, which suits a neutral undertone",
      copyClass: "text-[14px]",
    },
    {
      width: "w-[274px]",
      img: "/assets/images/landing-page/real-skin-card-deep-neutral.png",
      badge: "Deep . Neutral",
      badgeClass: "left-[20px] top-[30px] w-[94px] px-0",
      badgeTextClass: "w-[94px]",
      dotClass: "left-[16px] top-[293px] w-[64px]",
      dots: ["#6DB383", "#1B1B1F"],
      dotBorder: [false, false],
      title: "Fresh green on deep skin",
      titleClass: "text-[16px]",
      copy: "A bright green against deep skin gives instant contrast, and dark trousers anchor the look.",
      copyClass: "text-[14px]",
    },
  ];

  return (
    <section className="ux-enter flex flex-col items-start justify-end self-stretch gap-[55px] overflow-hidden bg-[#F8F7F5] pb-[72px] pl-[35px] pr-0 pt-[93px]" style={{ animationDelay: "90ms" }}>
      <div className="flex h-max w-[320px] flex-col items-center justify-start gap-[3px] p-0">
        <span className="h-[44px] self-stretch text-center font-[family-name:var(--font-onest)] text-[24px] font-medium not-italic leading-[54px] tracking-[-1px] text-[#1A1A1A] [text-wrap-style:balance]">
          Color that <em className="font-[family-name:var(--font-playfair-display)] font-normal italic">works</em> on real skin
        </span>
        <span className="h-max self-stretch text-center font-[family-name:var(--font-onest)] text-[18px] font-normal leading-[32px] tracking-[0px] text-[#64646D]">Every skin tone has its own best colors. Here is what matching looks like in practice.</span>
      </div>
      <div className="image-scroll-viewport flex h-max w-[355px] flex-row overflow-hidden p-0">
        <div className="ux-marquee flex w-max flex-row items-center will-change-transform">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 flex-row items-center gap-[16px] pr-[16px]">
              {cards.map((c) => (
                <div key={c.title} className={`flex h-max shrink-0 flex-col items-start justify-start gap-[15px] p-0 ${c.width}`}>
                  <div className={`relative h-[341px] shrink-0 self-stretch overflow-hidden rounded-[6px] bg-white ${c.width}`}>
                    <img src={c.img} alt="" className="absolute inset-0 h-full w-full object-cover object-center" />
                    <div className={`absolute flex h-[20px] items-center justify-center rounded-[8px] bg-[#F8F7F596] ${c.badgeClass}`}>
                      <span className={`flex h-[14px] flex-col justify-center text-center font-[family-name:var(--font-onest)] text-[8px] font-normal uppercase leading-[34.632px] tracking-[1px] text-[#17181B] ${c.badgeTextClass}`}>{c.badge}</span>
                    </div>
                    <div className={`absolute flex h-[32px] items-start justify-center gap-[4px] overflow-hidden rounded-[38px] bg-white px-[7px] pb-[5px] pt-[4px] ${c.dotClass}`}>
                      {c.dots.map((dot, j) => (
                        <div key={j} className="h-[23px] w-[23px] shrink-0 rounded-[43px]" style={{ background: dot, border: c.dotBorder?.[j] ? "0.5px solid #76787C" : undefined }} />
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col items-start self-stretch justify-start gap-0 p-0">
                    <span className={`w-max h-max font-[family-name:var(--font-onest)] font-semibold leading-[34.632px] tracking-[-0.618px] text-[#1A1A1A] ${c.titleClass}`}>{c.title}</span>
                    <span className={`h-max self-stretch font-[family-name:var(--font-onest)] font-normal leading-[29.685px] tracking-[0px] text-[#64646D] ${c.copyClass}`}>{c.copy}</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function MobileLanding({ phase, pauseHandlers }: { phase: 1 | 2; pauseHandlers: HeroPauseHandlers }) {
  const viewportWidth = useViewportWidth();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [contentHeight, setContentHeight] = useState(0);
  const mobileScale = Math.max(0.2, viewportWidth / MOBILE_DESIGN_WIDTH);
  const steps = [
    { img: "/assets/images/landing-page/how-it-works-read-your-tone.jpg", n: "01", t: "Read your tone", d: "Choose from skin shades, or upload a selfie and tap your cheek to let Mixe sample your skin." },
    { img: "/assets/images/landing-page/how-it-works-get-your-palette.png", n: "02", t: "Get your palette", d: "Instantly see colors for your top, bottom, shoes and accessories, tuned to your skin depth and undertone." },
    { img: "/assets/images/landing-page/how-it-works-mix-match-wear.png", n: "03", t: "Mix, match and wear", d: "Swap any piece to see the whole outfit update live, shuffle for ideas, then copy your palette and share" },
  ];

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnOutside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setMenuOpen(false);
    };
    const closeOnKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnKey);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    queueMicrotask(() => setMenuOpen(false));
  }, [viewportWidth]);

  useEffect(() => {
    const node = contentRef.current;
    if (!node) return;
    const update = () => setContentHeight(node.scrollHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    window.addEventListener("load", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("load", update);
    };
  }, []);

  return (
    <div className="w-full lg:hidden" style={{ background: "linear-gradient(180deg, #ffffff 86px, #F8F7F5 86px)" }}>
      <div className="mx-auto overflow-x-clip bg-[#F8F7F5]" style={{ width: `${MOBILE_DESIGN_WIDTH * mobileScale}px`, height: contentHeight ? `${contentHeight * mobileScale}px` : undefined }}>
        <div ref={contentRef} className="bg-[#F8F7F5] origin-top-left" style={{ width: `${MOBILE_DESIGN_WIDTH}px`, transform: `scale(${mobileScale})` }}>
      <div className="ux-fade fixed left-1/2 top-0 z-50 h-[86px] w-[390px] origin-top bg-white" style={{ left: "50%", transform: `translateX(-50%) scale(${mobileScale})`, animationDelay: "45ms" }}>
        <div className="absolute left-[28px] top-[27px] flex h-max w-[334px] flex-row items-center justify-between gap-[220px] p-0">
          <div className="h-[25.732px] w-[82px] origin-top-left scale-[0.738]">
            <LogoMark />
          </div>
          <button
            ref={triggerRef}
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="ux-press flex h-[32px] w-[32px] shrink-0 cursor-pointer flex-row items-center justify-center overflow-hidden p-0"
          >
            <div className="relative h-[18.16px] w-[24.747px]">
              <img src={"/assets/icons/landing-page/newsletter-arrow.svg"} alt="" className="absolute -left-[1px] -top-[1px] h-[20.16px] w-[26.747px]" />
            </div>
          </button>
        </div>

        {menuOpen && (
          <div
            ref={menuRef}
            className="ux-menu-grow absolute right-[32px] top-[59px] z-20 overflow-hidden rounded-[11px] bg-[#FFFFFF]"
            style={{
              width: "163px",
              height: `${16 + MOBILE_MENU_ITEMS.length * 38 + 16}px`,
              boxShadow: "-7px 10px 16.8px 0px rgba(0, 0, 0, 0.1)",
            }}
          >
            <div className="absolute left-[16px] top-[16px] flex w-[73px] flex-col items-start p-0">
              {MOBILE_MENU_ITEMS.map(({ label, width, href }) =>
                href ? (
                  <Link
                    key={label}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="ux-press flex h-[38px] w-[73px] cursor-pointer flex-row items-center justify-center rounded-none bg-transparent p-[10px] text-left no-underline"
                  >
                    <span className="whitespace-nowrap font-[family-name:var(--font-onest)] text-[14px] font-medium leading-[18px] text-[#000000]" style={{ width: `${width}px` }}>{label}</span>
                  </Link>
                ) : (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    className="ux-press flex h-[38px] w-[73px] cursor-pointer flex-row items-center justify-center rounded-none border-0 bg-transparent p-[10px] text-left"
                  >
                    <span className="whitespace-nowrap font-[family-name:var(--font-onest)] text-[14px] font-medium leading-[18px] text-[#000000]" style={{ width: `${width}px` }}>{label}</span>
                  </button>
                ),
              )}
            </div>
          </div>
        )}
      </div>
      <div className="h-[86px] w-[390px] bg-white" />
      <MobileHero phase={phase} pauseHandlers={pauseHandlers} />

      <MobileColorCards />

      <section className="ux-enter relative mx-auto h-[1363px] w-[390px] max-w-full overflow-hidden bg-white" style={{ animationDelay: "135ms" }}>
        <div className="absolute left-[38px] top-[94px] flex w-[313px] flex-col items-start gap-[32.92805862426758px] p-0">
          <div className="flex w-[313px] flex-col items-start self-stretch p-0 [gap:0]">
            <div className="flex w-[313px] flex-col items-start self-stretch p-0 [gap:0]">
              <div className="flex w-[313px] flex-col items-start self-stretch p-0 [gap:0]">
                <span className="w-[313px] self-stretch font-[family-name:var(--font-onest)] text-[29.934598922729492px] font-medium leading-[40.41170883178711px] tracking-[-0.7483649849891663px] text-[#1A1A1A]">Good <em className="font-[family-name:var(--font-playfair-display)] font-normal italic">mixing</em> shouldn&apos;t come with guesswork.</span>
              </div>
              <div className="flex w-[313px] flex-col items-start self-stretch pt-[14.967299461364746px] [gap:0]">
                <span className="w-[313px] self-stretch font-[family-name:var(--font-onest)] text-[13.470569610595703px] font-normal leading-[23.94767951965332px] tracking-[0] text-[#76787C]">Choosing colours, matching pieces and visualising an outfit before it&apos;s made can be difficult. Sometimes, what looks good in your head doesn&apos;t quite come together in reality.</span>
              </div>
            </div>
            <div className="flex w-[313px] flex-col items-start self-stretch pt-[23.94767951965332px] [gap:0]">
              <div className="flex w-[313px] flex-col items-start self-stretch border-y-[0.7483649849891663px] border-[color(srgb_0.10196078568696976_0.10196078568696976_0.10196078568696976_/_0.07999999821186066)] p-0 [gap:0]">
                <div className="flex w-[313px] flex-col items-start self-stretch px-0 py-[14.967299461364746px] [gap:0]">
                  <div className="flex w-[302px] flex-col items-start p-0 [gap:0]">
                    <span className="font-[family-name:var(--font-onest)] text-[11.97383975982666px] font-medium leading-[17.96076011657715px] tracking-[0] text-[#17181B]">See it on you</span>
                  </div>
                  <div className="flex w-[302px] flex-col items-start pt-[4.490190029144287px] [gap:0]">
                    <span className="w-[302px] self-stretch font-[family-name:var(--font-onest)] text-[10.477109909057617px] font-normal leading-[17.96076011657715px] tracking-[0] text-[#76787C]">Pick pieces and colours, then preview them against your skin tone. Because a colour that works on someone else doesn’t always work on you.</span>
                  </div>
                </div>
                <div className="flex w-[313px] flex-col items-start self-stretch border-t-[0.7483649849891663px] border-[color(srgb_0.10196078568696976_0.10196078568696976_0.10196078568696976_/_0.07999999821186066)] px-0 py-[14.967299461364746px] [gap:0]">
                  <div className="flex w-[313px] flex-col items-start self-stretch p-0 [gap:0]">
                    <div className="flex w-[313px] flex-col items-start self-stretch p-0 [gap:0]">
                      <span className="font-[family-name:var(--font-onest)] text-[11.97383975982666px] font-medium leading-[17.96076011657715px] tracking-[0] text-[#17181B]">Share and agree</span>
                    </div>
                    <div className="flex h-[49px] w-[313px] flex-col items-start self-stretch pt-[4.490190029144287px] [gap:0]">
                      <span className="w-[313px] self-stretch font-[family-name:var(--font-onest)] text-[10.477109909057617px] font-normal leading-[17.96076011657715px] tracking-[0] text-[#76787C]">Designers send a preview to the client, and the client approves it before any fabric is cut.</span>
                    </div>
                  </div>
                </div>
                <div className="flex w-[313px] flex-col items-start self-stretch border-t-[0.7483649849891663px] border-[color(srgb_0.10196078568696976_0.10196078568696976_0.10196078568696976_/_0.07999999821186066)] px-0 py-[14.967299461364746px] [gap:0]">
                  <div className="flex w-[313px] flex-col items-start self-stretch p-0 [gap:0]">
                    <div className="flex w-[313px] flex-col items-start self-stretch p-0 [gap:0]">
                      <span className="font-[family-name:var(--font-onest)] text-[11.97383975982666px] font-medium leading-[17.96076011657715px] tracking-[0] text-[#000000]">Finishing touches</span>
                    </div>
                    <div className="flex w-[313px] flex-col items-start self-stretch pt-[4.490190029144287px] [gap:0]">
                      <span className="w-[313px] self-stretch font-[family-name:var(--font-onest)] text-[10.477109909057617px] font-normal leading-[17.96076011657715px] tracking-[0] text-[#76787C]">Shoes, bags and jewellery checked against the whole outfit, not left to the last minute.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex h-[40px] w-[174px] flex-row items-center justify-center gap-[16.46402931213379px] rounded-[7.483649730682373px] bg-[#2B2C31] px-[24.696044921875px] py-0">
            <span className="whitespace-nowrap font-[family-name:var(--font-onest)] text-[10.477109909057617px] font-semibold leading-[normal] text-[#FFFFFF]">Discover your style</span>
            <div className="relative h-[14.22px] w-[14.22px] shrink-0 overflow-hidden [transform:rotate(-180deg)]">
              <img src={"/assets/icons/landing-page/mobile-tiny-arrow.svg"} alt="" className="absolute left-[2.37px] top-[2.96px] h-[8.29px] w-[9.48px]" />
            </div>
          </div>
        </div>

        <div className="absolute left-[101px] top-[818px] h-[345px] w-[200px] overflow-hidden rounded-t-[33.694618225097656px] bg-[#FFFFFF]">
          <img src={"/assets/images/landing-page/read-your-tone-phone-mock.png"} alt="" className="absolute left-0 top-0 h-[408px] w-[204px] max-w-none" />
        </div>
        <div className="absolute left-[28px] top-[1150px] h-[140.88px] w-[182.33px] overflow-hidden rounded-[8.630502700805664px] bg-[#FFFFFF]">
          <div className="absolute left-[16px] top-[19px] flex w-[75.16px] flex-col items-start p-0 [gap:0]">
            <span className="self-stretch font-[family-name:var(--font-onest)] text-[7.157689094543457px] font-medium leading-[16.36px] text-[#000000]">Finishing touches</span>
            <span className="self-stretch font-[family-name:var(--font-onest)] text-[6.135161876678467px] font-light leading-[10.225px] text-[#000000]">Complete your outfit with shoes bags and jewellery</span>
          </div>
          <img src={"/assets/images/landing-page/finishing-touches-accessories.png"} alt="" className="absolute left-[9px] top-[63px] h-[63px] w-[163px] max-w-none" />
        </div>
        <div className="absolute left-[237px] top-[702px] h-[140px] w-[120px] overflow-hidden rounded-[8.630502700805664px] bg-[#FFFFFF]">
          <div className="absolute left-[14px] top-[11px] flex w-[75.16px] flex-col items-start p-0 [gap:0]">
            <span className="self-stretch font-[family-name:var(--font-onest)] text-[7.157689094543457px] font-medium leading-[16.36px] text-[#000000]">Pick your look</span>
            <span className="self-stretch font-[family-name:var(--font-onest)] text-[6.135161876678467px] font-light leading-[10.225px] text-[#000000]">Choose pieces and colours that suits you</span>
          </div>
          <img src={"/assets/images/landing-page/read-your-tone-collage-overlay-source.png"} alt="" className="absolute left-[14px] top-[53px] h-[72px] w-[91px] max-w-none" />
        </div>
        <img src={"/assets/images/landing-page/mobile-decorative-floating-image.png"} alt="" className="absolute left-[63.72px] top-[760px] h-[75.3px] w-[75.3px] max-w-none [transform:rotate(0.55deg)]" />
        <img src={"/assets/images/landing-page/mobile-decorative-floating-image.png"} alt="" className="absolute left-[204.51px] top-[1135px] h-[28.88px] w-[75.3px] max-w-none [transform:rotate(32.487deg)]" />
        <div className="absolute left-[265.71px] top-[1186.13px] flex w-[102.28px] flex-col items-start gap-[6.646425247192383px] p-0">
          <div className="flex w-[75.16px] flex-col items-start p-0 [gap:0]">
            <span className="self-stretch font-[family-name:var(--font-onest)] text-[7.157689094543457px] font-medium leading-[16.36px] text-[#000000]">Share your look</span>
            <span className="self-stretch font-[family-name:var(--font-onest)] text-[6.135161876678467px] font-light leading-[10.225px] text-[#000000]">Get feedback and approval before you shop</span>
          </div>
          <div className="flex w-[102.28px] flex-row items-center justify-center gap-[5.112634658813477px] rounded-[5.112634658813477px] bg-[#E4D7C4] px-[10.225269317626953px] py-[5.112634658813477px]">
            <img src={"/assets/icons/landing-page/mobile-small-dot.svg"} alt="" className="h-[4.09px] w-[4.09px]" />
            <span className="font-[family-name:var(--font-onest)] text-[7.157689094543457px] font-normal leading-[12.27px] text-[#17181B]">Approved by Client</span>
          </div>
        </div>
      </section>

      <section className="ux-enter mx-auto flex h-[211px] w-[390px] max-w-full items-center justify-center overflow-hidden bg-white px-[10px]" style={{ animationDelay: "180ms" }}><img src={"/assets/images/landing-page/brand-strip.png"} alt="" className="h-[103px] w-full translate-y-[5%] object-cover object-center" /></section>

      <section className="ux-enter relative mx-auto h-[1821px] w-[390px] max-w-full overflow-hidden bg-[#F5F5F5]" style={{ animationDelay: "225ms" }}>
        <div className="absolute left-[35px] top-[69px] flex w-[320px] flex-col items-center gap-[3px] p-0">
          <span className="flex h-[44px] w-[320px] flex-col justify-center self-stretch text-center text-[#1A1A1A] text-[24px] leading-[54px] -tracking-[1px]">
            <span><span className="font-[family-name:var(--font-onest)] font-medium">How </span><span className="font-[family-name:var(--font-playfair-display)] font-medium italic">mixe</span><span className="font-[family-name:var(--font-onest)] font-medium"> works</span></span>
          </span>
          <span className="h-max w-[259px] text-center font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[28px] tracking-[0] text-[#64646D]">Three steps, from idea to a decision you can trust.</span>
        </div>

        <div className="absolute left-[28px] top-[218px] flex w-[334.47px] flex-col items-start justify-center gap-[17.790904998779297px] p-0">
          <div className="relative h-[490.14px] w-[335.36px] overflow-hidden rounded-[16.01181411743164px] border-[0.4447726011276245px] border-[#C3C8CB] bg-white">
            <div className="absolute left-[20.46px] top-[25.8px] h-[260.64px] w-[294.44px] overflow-hidden rounded-[3.558180809020996px] bg-[#F2F1EF]">
              <img src={"/assets/images/landing-page/how-it-works-read-your-tone.jpg"} alt="" className="absolute -left-[1.78px] -top-[30.24px] h-[396.75px] w-[298.88px] max-w-none" />
              <img src={"/assets/images/landing-page/read-your-tone-overlay-mobile-export.png"} alt="" className="absolute left-[22.24px] top-[117.42px] h-[143.22px] w-[37.36px]" />
            </div>
            <div className="absolute left-[20.46px] top-[286.43px] flex w-[272.2px] flex-col items-start gap-[9.78499698638916px] pb-0 pl-[2.2005064487457275px] pr-[2.2005064487457275px] pt-[15.122268676757812px]">
              <div className="flex w-[267.8px] flex-col items-start pl-[2.2px] pr-0 py-0">
                <span className="font-[family-name:var(--font-playfair-display)] text-[22.005062103271484px] font-normal italic leading-[30.81px] -tracking-[0.55px] text-[#1A1A1A]">01</span>
              </div>
              <div className="flex w-[267.8px] flex-col items-start p-0">
                <div className="flex w-[267.8px] flex-col items-start p-0">
                  <span className="font-[family-name:var(--font-onest)] text-[22.005062103271484px] font-semibold leading-[30.81px] -tracking-[0.55px] text-[#1A1A1A]">Read your tone</span>
                </div>
                <div className="flex w-[267.8px] flex-col items-start pt-[8.80202579498291px]">
                  <span className="w-[268.64px] font-[family-name:var(--font-onest)] text-[15.403542518615723px] font-normal leading-[26.41px] tracking-[0] text-[#64646D]">Choose from skin shades, or upload a selfie and tap your cheek to let Mixe sample your skin.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative h-[490.14px] w-[336.25px] overflow-hidden rounded-[16.01181411743164px] border-[0.4447726011276245px] border-[#C3C8CB] bg-white">
            <div className="absolute left-[20.46px] top-[25.8px] h-[260.64px] w-[294.44px] overflow-hidden rounded-[3.558180809020996px] bg-[#F2F1EF]">
              <img src={"/assets/images/landing-page/how-it-works-get-your-palette.png"} alt="" className="absolute -left-[39.14px] top-0 h-[267.84px] w-[373.49px] max-w-none" />
            </div>
            <div className="absolute left-[20.46px] top-[286.43px] flex w-[272.2px] flex-col items-start gap-[9.78499698638916px] pb-0 pl-[2.2005064487457275px] pr-[2.2005064487457275px] pt-[15.122268676757812px]">
              <div className="flex w-[267.8px] flex-col items-start pl-[2.2px] pr-0 py-0">
                <span className="font-[family-name:var(--font-playfair-display)] text-[22.005062103271484px] font-normal italic leading-[30.81px] -tracking-[0.55px] text-[#1A1A1A]">02</span>
              </div>
              <div className="flex w-[267.8px] flex-col items-start p-0">
                <div className="flex w-[267.8px] flex-col items-start p-0">
                  <span className="font-[family-name:var(--font-onest)] text-[22.005062103271484px] font-semibold leading-[30.81px] -tracking-[0.55px] text-[#1A1A1A]">Get your palette</span>
                </div>
                <div className="flex w-[267.8px] flex-col items-start pt-[8.80202579498291px]">
                  <span className="w-[276.65px] font-[family-name:var(--font-onest)] text-[15.403542518615723px] font-normal leading-[26.41px] tracking-[0] text-[#64646D]">Instantly see colors for your top, bottom, shoes and accessories, tuned to your skin depth and undertone.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative h-[490.14px] w-[335.36px] overflow-hidden rounded-[16.01181411743164px] border-[0.4447726011276245px] border-[#C3C8CB] bg-white">
            <div className="absolute left-[20.46px] top-[25.8px] h-[260.64px] w-[294.44px] overflow-hidden rounded-[3.558180809020996px] bg-[#F2F1EF]">
              <img src={"/assets/images/landing-page/how-it-works-mix-match-wear.png"} alt="" className="absolute -left-[108.52px] top-0 h-[498.15px] w-[498.15px] max-w-none" />
            </div>
            <div className="absolute left-[20.46px] top-[286.43px] flex w-[272.2px] flex-col items-start gap-[9.78499698638916px] pb-0 pl-[2.2005064487457275px] pr-[2.2005064487457275px] pt-[15.122268676757812px]">
              <div className="flex w-[267.8px] flex-col items-start pl-[2.2px] pr-0 py-0">
                <span className="font-[family-name:var(--font-playfair-display)] text-[22.005062103271484px] font-normal italic leading-[30.81px] -tracking-[0.55px] text-[#1A1A1A]">03</span>
              </div>
              <div className="flex w-[267.8px] flex-col items-start p-0">
                <div className="flex w-[267.8px] flex-col items-start p-0">
                  <span className="font-[family-name:var(--font-onest)] text-[22.005062103271484px] font-semibold leading-[30.81px] -tracking-[0.55px] text-[#1A1A1A]">Mix, match and wear</span>
                </div>
                <div className="flex w-[267.8px] flex-col items-start pt-[8.80202579498291px]">
                  <span className="w-[276.65px] font-[family-name:var(--font-onest)] text-[15.403542518615723px] font-normal leading-[26.41px] tracking-[0] text-[#64646D]">Swap any piece to see the whole outfit update live, shuffle for ideas, then copy your palette and share</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ux-enter mx-auto flex h-[1026px] w-[390px] max-w-full flex-col items-center justify-end overflow-hidden bg-white px-[26px] pb-[59.611px] pt-[80px] [gap:0]" style={{ animationDelay: "45ms" }}>
        <div className="flex w-[338px] flex-col items-center gap-[24px] justify-start p-0 h-max">
          <div className="flex flex-col items-start self-stretch justify-start p-0 h-max [gap:0]">
            <span className="flex h-[48px] w-full flex-col justify-center self-stretch text-center text-[#1A1A1A] font-[family-name:var(--font-onest)] text-[24px] font-medium leading-[36px] -tracking-[1px]"><span>One platform,<em className="font-[family-name:var(--font-playfair-display)] font-normal italic [font-style:italic]"> two ways to create.</em></span></span>
            <div className="flex flex-col items-start self-stretch justify-start p-0 h-max [gap:0]">
              <span className="font-normal not-italic w-[334px] text-center h-max text-[#64646D] font-[family-name:var(--font-onest)] text-[16px] leading-[28px] tracking-[0] [text-wrap-style:pretty]">Mixe helps you visualise styles, explore combinations and make confident decisions.</span>
            </div>
          </div>
          <div className="flex flex-col justify-center items-start self-stretch gap-[12.389px] p-0 h-max">
            <div className="relative flex h-[387px] w-[338px] flex-col items-start bg-[#FFF] rounded-[18.879px] border-[0.787px] border-[color(display-p3_0.8549_0.8549_0.8692_/_0.60)] justify-start overflow-hidden">
              <div className="absolute left-[19.47px] top-[19.47px] h-[28.32px] w-[28.32px] rounded-[8.26px] border-[0.787px] border-[color(display-p3_0.8549_0.8549_0.8692_/_0.70)] bg-[#FFF] shadow-[0_1.18px_2.36px_0_color(srgb_0_0_0_/_0.03),_0_4.72px_10.62px_-7.08px_color(srgb_0_0_0_/_0.18)]">
                <div className="absolute left-[6.49px] top-[6.49px] h-[15.34px] w-[15.34px] overflow-hidden">
                  <img src={"/assets/icons/landing-page/everyday-header-icon.svg"} alt="" className="absolute left-[0.48px] top-[2.88px] h-[10.56px] w-[14.38px]" />
                </div>
              </div>
              <span className="absolute left-[57.23px] top-[25.13px] h-[17px] w-[165px] whitespace-nowrap font-[family-name:var(--font-onest)] text-[16px] font-medium leading-[16.224px] tracking-[-0.24px] text-[#1A1A1A]">For everyday dressers</span>
              <span className="absolute left-[19.47px] top-[57.23px] h-[88px] w-[307.97px] font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] tracking-[0] text-[#64646D]">Explore outfit combinations, discover colours that complement your skin tone and see how shoes, bags and accessories come together before getting dressed.</span>
              <span className="absolute left-[19.47px] top-[160.13px] h-[12px] w-[86px] whitespace-nowrap font-[family-name:var(--font-onest)] text-[10px] font-medium leading-[11.8px] tracking-[0] text-[#597374]">Explore your style</span>
              <div className="absolute left-[110.19px] top-[162px] h-[8.26px] w-[8.26px] overflow-hidden">
                <img src={"/assets/icons/landing-page/everyday-link-icon.svg"} alt="" className="absolute left-[1.03px] top-[1.55px] h-[5.16px] w-[6.19px]" />
              </div>
              <div className="absolute left-[19px] top-[193.84px] flex w-[294.987px] flex-col items-start shadow-[0_9.44px_23.599px_-20.059px_color(display-p3_0.2157_0.1647_0.1176_/_0.50)] bg-[#FFF] rounded-[9.44px] justify-start p-0 h-max overflow-hidden [border:0.59px_solid_#E5E3E0] [gap:0]">
                <div className="flex items-center self-stretch py-[4.72px] pr-[5.894px] pl-[5.9px] gap-[118.797px] flex-row justify-start h-max [border-bottom:0.59px_solid_#76787C]">
                  <div className="flex items-center gap-[3.54px] flex-row justify-start p-0 w-max h-max overflow-hidden">
                    <div className="flex flex-col justify-center items-center bg-[#2B2C31] px-[4.72px] pt-[2.065px] pb-[2.295px] rounded-[19796200px] w-max h-max [gap:0]"><span className="font-medium text-center w-max h-max text-[#FFF] font-[family-name:var(--font-onest)] text-[4.72px] leading-[155%]">All looks</span></div>
                    <div className="flex flex-col justify-center items-center px-[4.72px] pt-[2.065px] pb-[2.295px] rounded-[19796200px] w-max h-max [gap:0]"><span className="font-medium text-center w-max h-max text-[#76787C] font-[family-name:var(--font-onest)] text-[4.72px] leading-[155%]">Work</span></div>
                    <div className="flex min-w-[30.484px] flex-col justify-center items-center px-[4.72px] pt-[2.065px] pb-[2.295px] rounded-[19796200px] w-max h-max [gap:0]"><span className="font-medium text-center w-max h-max text-[#76787C] font-[family-name:var(--font-onest)] text-[4.72px] leading-[155%]">Occasion</span></div>
                    <div className="flex min-w-[30.059px] flex-col justify-center items-center px-[4.72px] pt-[2.065px] pb-[2.295px] rounded-[19796200px] w-max h-max [gap:0]"><span className="font-medium text-center w-max h-max text-[#76787C] font-[family-name:var(--font-onest)] text-[4.72px] leading-[155%]">Everyday</span></div>
                  </div>
                  <div className="flex items-end px-[3.54px] pt-[0.59px] pb-[1.428px] rounded-[19796196px] gap-[2.36px] flex-row justify-start w-max h-max [border:0.59px_solid_#E5E3E0]">
                    <div className="w-[5.9px] h-[5.9px] overflow-hidden relative">
                      {["left-[14.576%] right-[56.254%] top-[14.576%] bottom-[56.254%]", "left-[56.254%] right-[14.576%] top-[14.576%] bottom-[56.254%]", "left-[14.576%] right-[56.254%] top-[56.254%] bottom-[14.576%]", "left-[56.254%] right-[14.576%] top-[56.254%] bottom-[14.576%]"].map((pos) => (
                        <div key={pos} className={`absolute ${pos} w-[1.721px] h-[1.721px]`}>
                          <img src={"/assets/icons/landing-page/footer-social-dot.svg"} alt="" className="absolute -left-[0.185px] -top-[0.185px] h-[2.09px] w-[2.09px]" />
                        </div>
                      ))}
                    </div>
                    <span className="font-normal not-italic w-max h-max text-[#FFF] font-[family-name:var(--font-dm-sans)] text-[4.13px] leading-[155%]">Your looks</span>
                  </div>
                </div>
                <div className="grid h-[146.313px] grid-cols-4 grid-rows-2 gap-[3.54px] self-stretch p-[4.72px]">
                  {[
                    "/assets/images/landing-page/style-thumb-01.png",
                    "/assets/images/landing-page/style-thumb-02.png",
                    "/assets/images/landing-page/style-thumb-03.png",
                    "/assets/images/landing-page/style-thumb-04.png",
                    "/assets/images/landing-page/style-thumb-05.png",
                    "/assets/images/landing-page/style-thumb-06.png",
                    "/assets/images/landing-page/style-thumb-07.png",
                    "/assets/images/landing-page/style-thumb-08.png",
                  ].map((img, i) => (
                    <div key={i} className="relative h-[66.077px] w-[66.667px] overflow-hidden rounded-[3.54px] bg-[#F8F7F5]">
                      <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="w-[338px] h-[359px] bg-[#FFF] rounded-[18.879px] border-[0.787px] border-[color(display-p3_0.8549_0.8549_0.8692_/_0.60)] overflow-hidden relative">
              <div className="absolute left-[19.67px] top-[19.67px] h-[28.32px] w-[28.32px] rounded-[8.26px] border-[0.787px] border-[color(display-p3_0.8549_0.8549_0.8692_/_0.70)] bg-[#FFF] shadow-[0_1.18px_2.36px_0_color(srgb_0_0_0_/_0.03),_0_4.72px_10.62px_-7.08px_color(srgb_0_0_0_/_0.18)]">
                <div className="absolute left-[6.49px] top-[6.49px] h-[15.34px] w-[15.34px] overflow-hidden">
                  <img src={"/assets/icons/landing-page/designers-header-icon.svg"} alt="" className="absolute left-[1.44px] top-[2.88px] h-[10.07px] w-[13.42px]" />
                </div>
              </div>
              <span className="absolute left-[57.42px] top-[25.33px] h-[17px] w-[168px] whitespace-nowrap font-[family-name:var(--font-onest)] text-[16px] font-medium leading-[16.22px] tracking-[-0.24px] text-[#1A1A1A]">For Designers &amp; Tailors</span>
              <span className="absolute left-[19.67px] top-[57.42px] h-[66px] w-[307.57px] font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[22px] tracking-[0] text-[#64646D]">Create visual previews of your designs, share them with clients and get everyone on the same page before cutting fabric or starting production.</span>
              <span className="absolute left-[19.67px] top-[136.32px] h-[12px] w-[65px] whitespace-nowrap font-[family-name:var(--font-onest)] text-[10px] font-normal leading-[11.8px] tracking-[0] text-[#597374]">Start creating</span>
              <div className="absolute left-[89.39px] top-[138.19px] h-[8.26px] w-[8.26px] overflow-hidden">
                <img src={"/assets/icons/landing-page/designers-link-icon.svg"} alt="" className="absolute left-[1.03px] top-[1.55px] h-[5.16px] w-[6.19px]" />
              </div>
              <div className="flex w-[294.987px] flex-col items-start shadow-[0_9.44px_23.599px_-20.059px_color(display-p3_0.2157_0.1647_0.1176_/_0.50)] bg-[#FFF] rounded-[9.44px] justify-start p-0 h-max overflow-hidden absolute left-[19.973px] right-[23.04px] top-[163.61px] [border:0.59px_solid_#E5E3E0] [gap:0]">
                <div className="flex items-center self-stretch py-[4.72px] pr-[5.894px] pl-[5.9px] gap-[118.797px] flex-row justify-start h-max [border-bottom:0.59px_solid_#76787C]">
                  <div className="flex items-center gap-[3.54px] flex-row justify-start p-0 w-max h-max overflow-hidden">
                    <div className="flex flex-col justify-center items-center bg-[#2B2C31] px-[4.72px] pt-[2.065px] pb-[2.295px] rounded-[19796200px] w-max h-max [gap:0]"><span className="font-medium text-center w-max h-max text-[#FFF] font-[family-name:var(--font-onest)] text-[4.72px] leading-[155%]">All looks</span></div>
                    <div className="flex flex-col justify-center items-center px-[4.72px] pt-[2.065px] pb-[2.295px] rounded-[19796200px] w-max h-max [gap:0]"><span className="font-medium text-center w-max h-max text-[#76787C] font-[family-name:var(--font-onest)] text-[4.72px] leading-[155%]">Work</span></div>
                    <div className="flex min-w-[30.484px] flex-col justify-center items-center px-[4.72px] pt-[2.065px] pb-[2.295px] rounded-[19796200px] w-max h-max [gap:0]"><span className="font-medium text-center w-max h-max text-[#76787C] font-[family-name:var(--font-onest)] text-[4.72px] leading-[155%]">Occasion</span></div>
                    <div className="flex min-w-[30.059px] flex-col justify-center items-center px-[4.72px] pt-[2.065px] pb-[2.295px] rounded-[19796200px] w-max h-max [gap:0]"><span className="font-medium text-center w-max h-max text-[#76787C] font-[family-name:var(--font-onest)] text-[4.72px] leading-[155%]">Everyday</span></div>
                  </div>
                  <div className="flex items-end px-[3.54px] pt-[0.59px] pb-[1.428px] rounded-[19796196px] gap-[2.36px] flex-row justify-start w-max h-max [border:0.59px_solid_#E5E3E0]">
                    <div className="w-[5.9px] h-[5.9px] overflow-hidden relative">
                      {["left-[14.576%] right-[56.254%] top-[14.576%] bottom-[56.254%]", "left-[56.254%] right-[14.576%] top-[14.576%] bottom-[56.254%]", "left-[14.576%] right-[56.254%] top-[56.254%] bottom-[14.576%]", "left-[56.254%] right-[14.576%] top-[56.254%] bottom-[14.576%]"].map((pos) => (
                        <div key={pos} className={`absolute ${pos} w-[1.721px] h-[1.721px]`}>
                          <img src={"/assets/icons/landing-page/footer-social-dot.svg"} alt="" className="absolute -left-[0.185px] -top-[0.185px] h-[2.09px] w-[2.09px]" />
                        </div>
                      ))}
                    </div>
                    <span className="font-normal not-italic w-max h-max text-[#FFF] font-[family-name:var(--font-dm-sans)] text-[4.13px] leading-[155%]">Your looks</span>
                  </div>
                </div>
                <div className="grid h-[146.313px] grid-cols-4 grid-rows-2 gap-[3.54px] self-stretch p-[4.72px]">
                  <div className="col-span-2 row-span-2 relative h-[132.744px] w-[132.744px] overflow-hidden rounded-[3.54px] bg-[#2B2C31]">
                    <img src={"/assets/images/landing-page/designers-phone-mock.png"} alt="" className="absolute -left-[14.75px] -top-[48.608px] h-[292.868px] w-[164.798px] object-cover [aspect-ratio:164.80/292.87]" />
                  </div>
                  {[
                    "/assets/images/landing-page/style-thumb-01.png",
                    "/assets/images/landing-page/style-thumb-01.png",
                    "/assets/images/landing-page/style-thumb-01.png",
                    "/assets/images/landing-page/style-thumb-01.png",
                  ].map((img, i) => (
                    <div key={i} className="relative h-[66.077px] w-[66.667px] overflow-hidden rounded-[3.54px] bg-[#F8F7F5]">
                      <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ux-enter mx-auto flex h-[817px] w-[390px] max-w-full flex-col items-center justify-start overflow-hidden bg-white px-0 pb-[53px] pt-[47px] [gap:0]" style={{ animationDelay: "90ms" }}>
        <div className="relative h-[717px] w-[390px] overflow-hidden rounded-[16px] bg-[#3D2417]">
          <img src={"/assets/images/landing-page/create-looks-mobile-photo.png"} alt="" className="absolute left-[-22px] top-[60px] h-[406px] w-[452px] max-w-none" />
          <div className="absolute left-[48px] top-[60px] h-[24px] w-[76.48px]">
            <span className="absolute left-[24.72px] top-0 flex h-[24px] w-[51.76px] items-center justify-center whitespace-nowrap text-center font-[family-name:var(--font-playfair-display)] text-[21.035024642944336px] font-normal italic leading-[normal] text-[#FFFFFF]">
              mixe<span className="font-[family-name:var(--font-noto-sans)] font-medium not-italic">.</span>
            </span>
            <div className="absolute left-0 top-0 h-[15.61px] w-[16.77px] rounded-[1.7879767417907715px] border-[1.0517511367797852px] border-[#C3C8CB]" />
            <div className="absolute left-[4.34px] top-[4.63px] h-[15.61px] w-[16.77px] rounded-[1.7879767417907715px] border-[1.0517511367797852px] border-[#C3C8CB]" />
          </div>
          <img src={"/assets/images/landing-page/create-looks-mobile-gradient.png"} alt="" className="absolute left-[-16px] top-[227px] h-[264px] w-[471px] max-w-none" />
          <div className="absolute left-[48px] top-[331px] flex w-[293px] flex-col items-start gap-[24px] p-0">
            <p className="w-[265px] font-[family-name:var(--font-playfair-display)] text-[48px] font-normal italic leading-[60px] text-[#FFFFFF]">Create Looks<br />You&apos;ll Love</p>
            <p className="w-[311px] font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[32px] text-[#C3C8CB]">Drag new colours and fabric swatches onto the pieces you already own — and see the full look take shape in real time.</p>
            <div className="flex h-[55px] w-[224px] flex-row items-center justify-center gap-[10px] rounded-[6px] bg-[#E4D7C4] px-[38px] py-0">
              <span className="flex h-[55px] w-[113px] items-center whitespace-nowrap font-[family-name:var(--font-onest)] text-[16px] font-normal leading-[79px] text-[#17181B]">Style your look</span>
              <div className="flex h-[25px] w-[25px] shrink-0 items-center justify-center overflow-hidden">
                <img src={"/assets/icons/landing-page/plus-icon.svg"} alt="" className="h-[12.5px] w-[12.5px]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ux-enter relative mx-auto h-[1560px] w-[390px] max-w-full overflow-hidden bg-white" style={{ animationDelay: "135ms" }}>
        <div className="absolute left-[29px] top-[33px] flex w-[332px] flex-col items-start gap-[11px]">
          <div className="flex w-[332px] flex-col items-start">
            <h2 className="w-[332px] font-[family-name:var(--font-onest)] text-[24px] font-normal leading-[48px] tracking-[-1px] text-[#1A1A1A]">
              Getting started with <span className="font-[family-name:var(--font-playfair-display)] text-[24px] font-medium italic leading-[48px] tracking-[-1px]">Mixe</span>
            </h2>
          </div>
          <div className="flex h-[19.38px] w-[179.11px] items-center">
            <span className="w-[160.12px] whitespace-nowrap font-[family-name:var(--font-onest)] text-[12.5px] font-medium leading-[19.38px] text-[#22201C] underline decoration-solid [text-underline-position:from-font]">Discover your style</span>
            <div className="ml-[4.99px] flex h-[14px] w-[14px] shrink-0 items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M4.08 9.91L9.91 4.08" stroke="#22201C" strokeWidth="0.875" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4.67 4.08H9.92V9.33" stroke="#22201C" strokeWidth="0.875" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <div className="flex h-[127px] w-[332px] flex-col items-start gap-[2.9px] rounded-[16px] border border-[#E5DED2] bg-[rgba(253,252,249,0.7)] pb-[18.74px] pl-[16px] pr-[16px] pt-[15px]">
            <div className="flex w-[298px] flex-col items-start">
              <p className="w-[298px] font-[family-name:var(--font-onest)] text-[11px] font-medium leading-[17px] text-[#22201C]">Not sure where to start?</p>
            </div>
            <div className="flex w-[215px] flex-col items-start pb-[0.815px]">
              <p className="w-[238px] font-[family-name:var(--font-onest)] text-[11px] font-normal leading-[17.88px] text-[#716A60]">Begin with three pieces you already own. mixe will take it from there.</p>
            </div>
            <div className="flex h-[26.15px] w-[115.69px] items-start pt-[8.1px]">
              <span className="w-[100.15px] whitespace-nowrap font-[family-name:var(--font-onest)] text-[11px] font-medium leading-[17px] text-[#22201C] underline decoration-solid [text-underline-position:from-font]">Discover your style</span>
              <div className="ml-[3.54px] mt-[3.52px] flex h-[12px] w-[12px] shrink-0 items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M3.5 8.5L8.5 3.5" stroke="#22201C" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M4 3.5H8.5V8" stroke="#22201C" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute left-[19px] top-[289px] flex w-[352px] flex-col items-start gap-[52px]">
          <div className="flex w-[352px] flex-col items-start border-t border-[#E5E3E0]">
            {FAQ_ITEMS.map((item, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={i} className="flex w-[352px] flex-col items-start border-b border-[#E5E3E0] bg-white">
                  <button type="button" aria-expanded={isOpen} onClick={() => setOpenFaq(isOpen ? null : i)} className="ux-press flex w-[352px] cursor-pointer items-center justify-between px-[16px] py-[18px] text-left">
                    <div className={`flex ${i === 0 ? "w-[88.33px]" : i === 1 ? "w-[213.78px]" : "w-[301.75px]"} items-start`}>
                      <span className={`font-[family-name:var(--font-dm-sans)] ${i === 1 ? "text-[13.5px]" : "text-[12px]"} font-medium leading-[18.56px] text-[#17181B]`}>{item.q}</span>
                    </div>
                    <div className={`flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full border ${isOpen ? "border-[#17181B] bg-[#17181B]" : "border-[#E5E3E0] bg-[#F8F7F5]"}`}>
                      {isOpen ? (
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 6H9.5" stroke="#F8F7F5" strokeWidth="0.75" strokeLinecap="round" /></svg>
                      ) : (
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 6H9.5" stroke="#76787C" strokeWidth="0.75" strokeLinecap="round" /><path d="M6 2.5V9.5" stroke="#76787C" strokeWidth="0.75" strokeLinecap="round" /></svg>
                      )}
                    </div>
                  </button>
                  {isOpen && (
                    <div className={`flex w-[352px] flex-col items-start px-[16px] pb-[20px] ${i === 1 ? "max-w-[345px]" : ""}`}>
                      <p className={`${i === 1 ? "w-[329px]" : "w-[320px]"} font-[family-name:var(--font-dm-sans)] text-[10px] font-normal leading-[21.13px] text-[#76787C]`}>{item.a.join(" ")}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex w-[352px] flex-col items-start gap-[12px] px-[16px]">
            <div className="flex w-[171px] flex-col items-start">
              <span className="font-[family-name:var(--font-dm-sans)] text-[11px] font-normal leading-[17px] text-[#76787C]">Still wondering about something?</span>
            </div>
            <div className="flex w-[105.89px] items-center">
              <span className="font-[family-name:var(--font-dm-sans)] text-[11px] font-medium leading-[17px] text-[#17181B] underline decoration-solid [text-underline-position:from-font]">Talk to the studio</span>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="ml-[3.75px] shrink-0" aria-hidden="true">
                <path d="M3.5 8.5L8.5 3.5" stroke="#17181B" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4 3.5H8.5V8" stroke="#17181B" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="absolute left-[25px] top-[980px] h-[510px] w-[340px] overflow-hidden rounded-[32px] border border-[rgba(218,218,222,0.6)] bg-[#F7F7F7]">
          <img src={"/assets/images/landing-page/mobile-cta-preview.png"} alt="" className="absolute left-[13px] top-[255px] h-[255px] w-[312px] max-w-none" />
          <div className="absolute left-[34px] top-[45px] flex w-[270px] flex-col items-start gap-[6px]">
            <h2 className="w-[270px] text-center font-[family-name:var(--font-onest)] text-[20px] font-normal leading-[41px] tracking-[-1px] text-[#1A1A1A]">
              Are you ready to start <span className="font-[family-name:var(--font-playfair-display)] text-[20px] font-normal italic leading-[41px] tracking-[-1px]">mixing?</span>
            </h2>
            <p className="w-[270px] text-center font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[23px] text-[#64646D]">Be part of a community exploring new colours, experimenting with combinations and making every outfit their own.</p>
          </div>
          <div className="absolute left-[81px] top-[180px] flex h-[40px] w-[176px] items-center justify-center gap-[22px] rounded-[10px] bg-[#2B2C31] px-[33px]">
            <span className="font-[family-name:var(--font-onest)] text-[14px] font-semibold leading-[normal] text-[#FFFFFF]">Join Mixe</span>
            <div className="flex h-[19px] w-[19px] shrink-0 items-center justify-center overflow-hidden [transform:rotate(180deg)]">
              <svg width="19" height="19" viewBox="0 0 19 19" fill="none" aria-hidden="true">
                <path d="M15.8333 9.5H3.16667M3.16667 9.5L8.70833 3.95833M3.16667 9.5L8.70833 15.0417" stroke="#E5E3E0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
        </div>
      </section>

      <footer className="ux-enter relative mx-auto h-[579px] w-[390px] max-w-full overflow-hidden bg-white" style={{ animationDelay: "180ms" }}>
        <div className="absolute left-[27px] top-[46px] flex w-[238px] flex-col items-start gap-[15.5px] pb-[37.47px]">
          <div className="relative h-[34.83px] w-[111px]">
            <span className="absolute left-[35.88px] top-0 flex h-[34.83px] w-[75.12px] items-center justify-center whitespace-nowrap text-center font-[family-name:var(--font-playfair-display)] text-[30.52861785888672px] font-normal italic leading-[normal] text-[#000000]">
              mixe<span className="font-[family-name:var(--font-noto-sans)] font-medium not-italic">.</span>
            </span>
            <div className="absolute left-0 top-0 h-[22.66px] w-[24.34px] rounded-[2.5949320793151855px] border-[1.5264307260513306px] border-[#040404]" />
            <div className="absolute left-[6.29px] top-[6.71px] h-[22.66px] w-[24.34px] rounded-[2.5949320793151855px] border-[1.5264307260513306px] border-[#040404]" />
          </div>
          <div className="flex w-[235px] flex-col items-start pb-[0.75px]">
            <p className="w-[224px] font-[family-name:var(--font-onest)] text-[12px] font-normal leading-[162.5%] text-[#76787C]">Made for getting dressed, not guessing.<br />Preview the look before you commit.</p>
          </div>
          <div className="flex h-[18px] w-[132px] items-center gap-[4px]">
            <span className="whitespace-nowrap font-[family-name:var(--font-onest)] text-[11.5px] font-medium leading-[17.83px] text-[#76787C] underline decoration-solid [text-underline-position:from-font]">Discover your style</span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="shrink-0" aria-hidden="true">
              <path d="M3.5 8.5L8.5 3.5" stroke="#76787C" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4 3.5H8.5V8" stroke="#76787C" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <div className="absolute left-[27px] top-[204px] h-[117.4px] w-[335px]">
          <div className="absolute left-0 top-0 h-[117.4px] w-[148px]">
            <span className="absolute left-0 top-0 block h-[11px] w-[148px] font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase leading-[11px] tracking-[1.33px] text-[#76787C]">Product</span>
            <div className="absolute left-0 top-[23px] h-[94.4px] w-[116px]">
              <div className="absolute left-0 top-0 h-[24.8px] w-[116px] pt-[3.5px]"><span className="block h-[19px] w-[116px] whitespace-nowrap font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[19px] text-[#76787C]">Look builder</span></div>
              <div className="absolute left-0 top-[34.8px] h-[24.8px] w-[116px] pt-[3.5px]"><span className="block h-[19px] w-[116px] whitespace-nowrap font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[19px] text-[#76787C]">How it works</span></div>
              <div className="absolute left-0 top-[69.6px] h-[24.8px] w-[116px] pt-[3.5px]"><span className="block h-[19px] w-[116px] whitespace-nowrap font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[19px] text-[#76787C]">For designers</span></div>
            </div>
          </div>
          <div className="absolute left-[160px] top-0 h-[117.4px] w-[175.7px]">
            <span className="absolute right-0 top-0 block h-[11px] w-[175.7px] text-right font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase leading-[11px] tracking-[1.33px] text-[#76787C]">Studio</span>
            <div className="absolute left-0 top-[23px] h-[94.4px] w-[175.7px]">
              <div className="absolute left-0 top-0 h-[24.8px] w-[175.7px] pt-[3.5px]"><span className="block h-[19px] w-[175.7px] whitespace-nowrap text-right font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[19px] text-[#76787C]">Pricing</span></div>
              <div className="absolute left-0 top-[34.8px] h-[24.8px] w-[175.7px] pt-[3.5px]"><span className="block h-[19px] w-[175.7px] whitespace-nowrap text-right font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[19px] text-[#76787C]">Questions</span></div>
              <div className="absolute left-0 top-[69.6px] h-[24.8px] w-[175.7px] pt-[3.5px]"><Link href="/blog" className="ux-press block h-[19px] w-[175.7px] whitespace-nowrap text-right font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[19px] text-[#76787C] no-underline hover:underline">The journal</Link></div>
            </div>
          </div>
        </div>

        <div className="absolute left-[27px] top-[350px] flex w-[336px] flex-col items-start gap-[9px] pb-[27.64px]">
          <div className="flex w-[336px] flex-col items-start">
            <span className="w-[336px] font-[family-name:var(--font-dm-sans)] text-[9.5px] font-medium uppercase leading-[120%] tracking-[1.33px] text-[#76787C]">Style notes, occasionally</span>
          </div>
          <div className="flex w-[336px] flex-col items-start pb-[0.69px]">
            <span className="w-[336px] font-[family-name:var(--font-dm-sans)] text-[11.5px] font-normal leading-[18.69px] text-[#76787C]">One thoughtful email a month. No noise, no urgency.</span>
          </div>
          <div className="flex h-[43.59px] w-[336px] items-center gap-[4px] rounded-[8px] border border-[#E5E3E0] bg-[#F8F7F5] p-[4px] pl-[4px] pt-[7px]">
            <div className="flex h-[30.59px] w-[294px] items-start overflow-hidden px-[8px] py-[7px] pb-[7.59px]">
              <span className="w-[278px] font-[family-name:var(--font-dm-sans)] text-[12px] font-normal leading-[16px] text-[#76787C]">you@example.com</span>
            </div>
            <div className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[6px] bg-[#22201C]">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M4.08 9.91L9.91 4.08" stroke="#C3C8CB" strokeWidth="0.875" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4.67 4.08H9.92V9.33" stroke="#C3C8CB" strokeWidth="0.875" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <div className="flex w-[336px] items-start gap-[16px] pt-[7px]">
            <span className="font-[family-name:var(--font-dm-sans)] text-[10.5px] font-normal leading-[16.27px] text-[#76787C]">Instagram</span>
            <span className="font-[family-name:var(--font-dm-sans)] text-[10.5px] font-normal leading-[16.27px] text-[#76787C]">Pinterest</span>
            <span className="font-[family-name:var(--font-dm-sans)] text-[10.5px] font-normal leading-[16.27px] text-[#76787C]">LinkedIn</span>
          </div>
        </div>

        <div className="absolute left-[23px] top-[502px] flex h-[45px] w-[339px] items-start border-t border-[#E5DED2] pt-[20px]">
          <span className="font-[family-name:var(--font-dm-sans)] text-[10px] font-normal leading-[155%] text-[#9B9488]">© 2026 mixe studio. Style, made certain.</span>
        </div>
      </footer>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [phase, setPhase] = useState<1 | 2>(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setPhase((current) => (current === 1 ? 2 : 1)), 5000);
    return () => window.clearInterval(id);
  }, [paused]);

  const canHover = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const pauseHandlers: HeroPauseHandlers = {
    onMouseEnter: () => { if (canHover()) setPaused(true); },
    onMouseLeave: () => setPaused(false),
    onFocusCapture: () => { if (canHover()) setPaused(true); },
    onBlurCapture: () => setPaused(false),
  };

  return (
    <main className="w-full overflow-x-hidden bg-[#F8F7F5] text-[#1A1A1A]">
      <div className="hidden w-full bg-[#F8F7F5] lg:block">
        <DesktopLanding phase={phase} pauseHandlers={pauseHandlers} />
      </div>
      <MobileLanding phase={phase} pauseHandlers={pauseHandlers} />
    </main>
  );
}
