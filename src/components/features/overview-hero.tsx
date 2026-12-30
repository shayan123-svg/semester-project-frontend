import { BarChart3 } from "lucide-react";

/**
 * Overview page hero: icon tile, page title, subtitle and a real Islamabad +
 * Margalla Hills + Faisal Mosque photograph faded seamlessly into the canvas.
 */
export function OverviewHero({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="relative mb-5 overflow-hidden pb-2">
      <div
        aria-hidden="true"
        className="hero-art-fade pointer-events-none absolute inset-y-[-10px] right-[-16px] hidden w-[60%] max-w-[660px] opacity-85 md:block dark:opacity-35"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/cities/hero-islamabad.jpg"
          alt=""
          className="h-full w-full object-cover object-[center_52%] saturate-95 brightness-105"
        />
      </div>
      <div className="relative flex max-w-[640px] flex-col gap-3 py-2">
        <div className="flex items-center gap-3.5">
          <span className="btn-primary-glass flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-primary-foreground">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-foreground sm:text-[30px]">
            {title}
          </h1>
        </div>
        <p className="max-w-[600px] text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          {description}
        </p>
      </div>
    </div>
  );
}
