"use client";

export function MixeLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`relative h-[34.83px] w-[111px] shrink-0 ${className}`} aria-label="Mixe">
      <div className="absolute left-0 top-[2.84px] h-[22.66px] w-[24.34px] rounded-[2.595px] border-[1.526px] border-[#040404]" />
      <div className="absolute left-[6.5px] top-[9.34px] h-[22.66px] w-[24.34px] rounded-[2.595px] border-[1.526px] border-[#040404]" />
      <span className="absolute left-[35.88px] top-0 flex h-[34.83px] items-center whitespace-nowrap font-[family-name:var(--font-playfair-display)] text-[30.529px] font-normal italic leading-none tracking-[0] text-[#000000]">
        mixe
        <span className="font-[family-name:var(--font-noto-sans)] font-medium not-italic">.</span>
      </span>
    </div>
  );
}

export function LogoLoader({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-[10px] py-[6px]" role="status" aria-live="polite">
      <div className="origin-top-left scale-[0.75] motion-safe:animate-pulse sm:scale-100">
        <MixeLogo />
      </div>
      {label ? (
        <span className="text-center font-[family-name:var(--font-onest)] text-[12px] leading-[18px] tracking-[0] text-[#76787C] sm:text-[14px] sm:leading-[22px]">
          {label}
        </span>
      ) : null}
    </div>
  );
}

function SkeletonLine({ className = "" }: { className?: string }) {
  return <div className={`rounded-[8px] bg-[#F2F1EF] motion-safe:animate-pulse sm:rounded-[10px] ${className}`} aria-hidden="true" />;
}

export function AuthFormSkeleton({ fields = 2, code = false }: { fields?: number; code?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-[14px] sm:gap-[20px]" aria-hidden="true">
      {Array.from({ length: fields }).map((_, index) => (
        <div key={index} className="flex flex-col gap-[6px]">
          <SkeletonLine className="h-[14px] w-[92px] sm:h-[18px] sm:w-[110px]" />
          <SkeletonLine className="h-[46px] w-full sm:h-[63px]" />
        </div>
      ))}
      {code ? (
        <div className="flex flex-col gap-[6px]">
          <SkeletonLine className="h-[14px] w-[130px] sm:h-[18px] sm:w-[152px]" />
          <div className="grid grid-cols-6 gap-[6px] sm:gap-[12px]">
            {Array.from({ length: 6 }).map((_, index) => (
              <SkeletonLine key={index} className="h-[44px] w-full sm:h-[74px]" />
            ))}
          </div>
        </div>
      ) : null}
      <SkeletonLine className="h-[58px] w-full sm:h-[80px]" />
    </div>
  );
}
