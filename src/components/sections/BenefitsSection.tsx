export type BenefitItem = {
  title: string;
  description: string;
};

type BenefitsSectionProps = {
  title: string;
  items: BenefitItem[];
  className?: string;
};

export function BenefitsSection({
  title,
  items,
  className = "",
}: BenefitsSectionProps) {
  return (
    <section className={`rounded-md border border-neutral-200 bg-white p-5 sm:p-6 ${className}`}>
      <div className="space-y-5">
        <h2 className="break-words text-2xl font-semibold text-neutral-950">
          {title}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item, index) => (
            <article
              className="rounded-md border border-neutral-200 bg-neutral-50 p-4"
              key={`${item.title}-${index}`}
            >
              <h3 className="break-words text-base font-semibold text-neutral-950">
                {item.title}
              </h3>
              <p className="mt-2 break-words text-sm leading-6 text-neutral-700">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
