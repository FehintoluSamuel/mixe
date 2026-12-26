export default function BlogLoading() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#F8F7F5]">
      <div className="ux-logo-pulse" aria-label="Loading" role="status">
        <div className="relative h-[34.83px] w-[111px]">
          <span className="absolute left-[35.88px] top-0 flex h-[34.83px] w-[75.12px] items-center justify-center whitespace-nowrap text-center font-[family-name:var(--font-playfair-display)] text-[30.52861785888672px] font-normal italic leading-[normal] text-[#000000]">
            mixe<span className="font-[family-name:var(--font-noto-sans)] font-medium not-italic">.</span>
          </span>
          <div className="absolute left-0 top-0 h-[22.66px] w-[24.34px] rounded-[2.5949320793151855px] border-[1.5264307260513306px] border-[#040404]" />
          <div className="absolute left-[6.29px] top-[6.71px] h-[22.66px] w-[24.34px] rounded-[2.5949320793151855px] border-[1.5264307260513306px] border-[#040404]" />
        </div>
      </div>
    </main>
  );
}
