"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LogoMark } from "@/components/landing-page";

const MOBILE_DESIGN_WIDTH = 390;
const DESKTOP_DESIGN_WIDTH = 1280;
const MAX_WAIT_MS = 3500;
const MIN_SHOW_MS = 240;
const FADE_MS = 320;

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

function Sk({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-[8px] bg-[#F2F1EF] ${className}`} aria-hidden="true" />;
}

function PulseLogo({ wrapperClassName = "" }: { wrapperClassName?: string }) {
  return (
    <div className={`animate-pulse ${wrapperClassName}`} role="status" aria-label="Loading Mixe">
      <LogoMark />
    </div>
  );
}

function DesktopSkeleton() {
  const scale = Math.min(useViewportWidth(DESKTOP_DESIGN_WIDTH) / DESKTOP_DESIGN_WIDTH, 1);
  return (
    <div className="hidden w-full lg:block">
      <div className="mx-auto w-[1280px] min-w-[1280px] origin-top-left bg-white" style={{ zoom: scale }}>
        <div className="fixed left-1/2 top-0 z-50 h-[106px] w-[1280px] origin-top -translate-x-1/2 bg-white" style={{ zoom: scale }}>
          <div className="absolute left-[54px] top-[29px]">
            <PulseLogo />
          </div>
          <div className="absolute left-[433px] top-[29px] flex h-[40px] w-[413px] items-center justify-center gap-[8px]">
            <Sk className="h-[40px] w-[100px] rounded-full" />
            <Sk className="h-[40px] w-[101px] rounded-full" />
            <Sk className="h-[40px] w-[69px] rounded-full" />
          </div>
          <div className="absolute left-[878px] top-[29px] flex h-[48px] w-[334px] items-center gap-[14px]">
            <Sk className="h-[48px] w-[150px] rounded-[10px]" />
            <Sk className="h-[48px] w-[170px] rounded-[10px]" />
          </div>
        </div>
        <div className="h-[106px] w-[1280px] bg-white" />
        <section className="relative h-[725px] w-[1280px] bg-white">
          <Sk className="absolute left-[152px] top-[93px] h-[257px] w-[975px] rounded-[16px]" />
          <Sk className="absolute left-[338px] top-[67px] h-[647px] w-[538px] rounded-[16px]" />
          <Sk className="absolute left-[100px] top-[640px] h-[56px] w-[220px] rounded-[10px]" />
          <Sk className="absolute left-[340px] top-[640px] h-[56px] w-[220px] rounded-[10px]" />
        </section>
        <section className="flex h-[620px] flex-col gap-[40px] bg-white px-[80px] py-[80px]">
          <Sk className="h-[54px] w-[560px]" />
          <div className="flex gap-[24px]">
            <Sk className="h-[380px] flex-1 rounded-[16px]" />
            <Sk className="h-[380px] flex-1 rounded-[16px]" />
            <Sk className="h-[380px] flex-1 rounded-[16px]" />
          </div>
        </section>
        <section className="flex h-[520px] flex-col gap-[36px] bg-white px-[80px] py-[80px]">
          <Sk className="h-[54px] w-[620px]" />
          <div className="flex gap-[24px]">
            <Sk className="h-[300px] flex-1 rounded-[16px]" />
            <Sk className="h-[300px] flex-1 rounded-[16px]" />
          </div>
        </section>
      </div>
    </div>
  );
}

function MobileSkeleton() {
  const scale = useViewportWidth() / MOBILE_DESIGN_WIDTH;
  return (
    <div className="w-full bg-white lg:hidden">
      <div className="mx-auto bg-white" style={{ width: `${MOBILE_DESIGN_WIDTH}px`, zoom: scale }}>
        <div className="fixed left-1/2 top-0 z-50 h-[86px] w-[390px] origin-top -translate-x-1/2 bg-white" style={{ zoom: scale }}>
          <div className="absolute left-[28px] top-[27px] flex w-[334px] items-center justify-between">
            <PulseLogo wrapperClassName="h-[25.732px] w-[82px] origin-top-left scale-[0.738]" />
            <Sk className="h-[32px] w-[32px] rounded-full" />
          </div>
        </div>
        <div className="h-[86px] w-[390px] bg-white" />
        <section className="relative h-[758px] w-[390px] overflow-hidden bg-white">
          <Sk className="absolute left-[10px] top-[66px] h-[125px] w-[370px] rounded-[12px]" />
          <Sk className="absolute -left-[20px] top-[85px] h-[494px] w-[410px] rounded-[16px]" />
          <Sk className="absolute left-[210px] top-[553px] h-[50px] w-[152px]" />
          <div className="absolute left-[28px] top-[649px] flex gap-[14px]">
            <Sk className="h-[48px] w-[160px] rounded-[10px]" />
            <Sk className="h-[48px] w-[160px] rounded-[10px]" />
          </div>
        </section>
        <section className="flex flex-col gap-[18px] bg-white px-[28px] py-[40px]">
          <Sk className="h-[34px] w-[260px]" />
          <Sk className="h-[220px] w-full rounded-[16px]" />
          <Sk className="h-[220px] w-full rounded-[16px]" />
        </section>
        <section className="flex flex-col gap-[18px] bg-white px-[28px] py-[40px]">
          <Sk className="h-[34px] w-[280px]" />
          <Sk className="h-[180px] w-full rounded-[16px]" />
          <Sk className="h-[180px] w-full rounded-[16px]" />
        </section>
      </div>
    </div>
  );
}

export function LandingSkeleton() {
  return (
    <div className="w-full overflow-x-clip bg-white" aria-busy="true">
      <DesktopSkeleton />
      <MobileSkeleton />
    </div>
  );
}

export function LandingExperience({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const originalOverflow = useRef("");

  useEffect(() => {
    originalOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow.current;
    };
  }, []);

  useEffect(() => {
    if (ready) document.body.style.overflow = originalOverflow.current;
  }, [ready]);

  useEffect(() => {
    let cancelled = false;
    const started = performance.now();
    let done = false;

    const finish = () => {
      if (done || cancelled) return;
      done = true;
      const remaining = Math.max(0, MIN_SHOW_MS - (performance.now() - started));
      window.setTimeout(() => {
        if (cancelled) return;
        setRevealing(true);
        window.setTimeout(() => {
          if (!cancelled) setReady(true);
        }, FADE_MS);
      }, remaining);
    };

    const waits: Array<Promise<unknown>> = [];
    if (typeof document.fonts?.ready === "object") {
      waits.push(document.fonts.ready);
    }
    if (document.readyState !== "complete") {
      waits.push(
        new Promise<void>((resolve) => {
          window.addEventListener("load", () => resolve(), { once: true });
        }),
      );
    }
    Promise.all(waits).then(finish, finish);
    const safety = window.setTimeout(finish, MAX_WAIT_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
    };
  }, []);

  return (
    <>
      {children}
      {!ready ? (
        <div
          className={`fixed inset-0 z-[100] overflow-y-auto bg-white motion-safe:transition-opacity motion-safe:duration-300 ${revealing ? "opacity-0" : "opacity-100"}`}
          aria-hidden={revealing}
        >
          <LandingSkeleton />
        </div>
      ) : null}
    </>
  );
}
