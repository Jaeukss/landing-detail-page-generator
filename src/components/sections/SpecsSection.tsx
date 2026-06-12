export type SpecItem = {
  label: string;
  value: string;
};

type SpecsSectionProps = {
  title?: string;
  items: SpecItem[];
  className?: string;
};

export function SpecsSection({
  title = "Specifications",
  items,
  className = "",
}: SpecsSectionProps) {
  return (
    <section className={`rounded-md border border-neutral-200 bg-white p-5 sm:p-6 ${className}`}>
      <div className="space-y-5">
        <h2 className="break-words text-2xl font-semibold text-neutral-950">
          {title}
        </h2>
        <dl className="divide-y divide-neutral-200 rounded-md border border-neutral-200">
          {items.map((item, index) => (
            <div
              className="grid gap-2 p-4 sm:grid-cols-[minmax(120px,220px)_1fr]"
              key={`${item.label}-${index}`}
            >
              <dt className="break-words text-sm font-semibold text-neutral-600">
                {item.label}
              </dt>
              <dd className="break-words text-sm leading-6 text-neutral-950">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
