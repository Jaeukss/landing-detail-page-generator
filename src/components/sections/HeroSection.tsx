export type HeroSectionCta = {
  label: string;
  href: string;
  action?: string;
};

type HeroSectionProps = {
  headline: string;
  subheadline: string;
  primaryCta: HeroSectionCta;
  secondaryCta?: HeroSectionCta | null;
  className?: string;
};

export function HeroSection({
  headline,
  subheadline,
  primaryCta,
  secondaryCta,
  className = "",
}: HeroSectionProps) {
  return (
    <section
      className={`rounded-md border border-neutral-200 bg-white px-5 py-8 text-neutral-950 shadow-sm sm:px-8 ${className}`}
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-6 text-center">
        <div className="space-y-4">
          <h1 className="break-words text-3xl font-semibold leading-tight sm:text-5xl">
            {headline}
          </h1>
          <p className="mx-auto max-w-2xl break-words text-base leading-7 text-neutral-700 sm:text-lg">
            {subheadline}
          </p>
        </div>
        <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row">
          <a
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            href={safeHref(primaryCta.href)}
          >
            {primaryCta.label}
          </a>
          {secondaryCta ? (
            <a
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-neutral-300 px-5 py-3 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-100"
              href={safeHref(secondaryCta.href)}
            >
              {secondaryCta.label}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function safeHref(href: string): string {
  const value = href.trim();

  if (value.length === 0 || value === "unknown") {
    return "#";
  }

  return value;
}
