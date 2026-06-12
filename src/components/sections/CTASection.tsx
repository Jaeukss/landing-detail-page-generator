export type CTASectionAction = {
  label: string;
  href: string;
  action?: string;
};

type CTASectionProps = {
  headline: string;
  cta: CTASectionAction;
  className?: string;
};

export function CTASection({
  headline,
  cta,
  className = "",
}: CTASectionProps) {
  return (
    <section className={`rounded-md bg-neutral-950 p-5 text-white sm:p-8 ${className}`}>
      <div className="mx-auto flex max-w-4xl flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="break-words text-2xl font-semibold">{headline}</h2>
        <a
          className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-amber-400 px-5 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-amber-300 sm:w-auto"
          href={safeHref(cta.href)}
        >
          {cta.label}
        </a>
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
