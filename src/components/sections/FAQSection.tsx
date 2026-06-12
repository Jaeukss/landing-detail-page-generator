export type FaqItem = {
  question: string;
  answer: string;
};

type FAQSectionProps = {
  title?: string;
  items: FaqItem[];
  className?: string;
};

export function FAQSection({
  title = "FAQ",
  items,
  className = "",
}: FAQSectionProps) {
  return (
    <section className={`rounded-md border border-neutral-200 bg-white p-5 sm:p-6 ${className}`}>
      <div className="space-y-5">
        <h2 className="break-words text-2xl font-semibold text-neutral-950">
          {title}
        </h2>
        <div className="space-y-3">
          {items.map((item, index) => (
            <details
              className="rounded-md border border-neutral-200 bg-neutral-50 p-4"
              key={`${item.question}-${index}`}
            >
              <summary className="cursor-pointer break-words text-sm font-semibold text-neutral-950">
                {item.question}
              </summary>
              <p className="mt-3 break-words text-sm leading-6 text-neutral-700">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
