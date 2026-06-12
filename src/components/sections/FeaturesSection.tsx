type FeaturesSectionProps = {
  title: string;
  items: string[];
  className?: string;
};

export function FeaturesSection({
  title,
  items,
  className = "",
}: FeaturesSectionProps) {
  return (
    <section className={`rounded-md border border-neutral-200 bg-white p-5 sm:p-6 ${className}`}>
      <div className="space-y-5">
        <h2 className="break-words text-2xl font-semibold text-neutral-950">
          {title}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item, index) => (
            <div
              className="rounded-md border border-neutral-200 bg-neutral-50 p-4 text-sm leading-6 text-neutral-800"
              key={`${item}-${index}`}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
