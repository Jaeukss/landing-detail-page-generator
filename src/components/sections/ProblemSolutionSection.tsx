type ProblemSolutionSectionProps = {
  title: string;
  summary?: string;
  items?: string[];
  className?: string;
};

export function ProblemSolutionSection({
  title,
  summary,
  items = [],
  className = "",
}: ProblemSolutionSectionProps) {
  return (
    <section className={`rounded-md border border-neutral-200 bg-white p-5 sm:p-6 ${className}`}>
      <div className="space-y-4">
        <h2 className="break-words text-2xl font-semibold text-neutral-950">
          {title}
        </h2>
        {summary ? (
          <p className="break-words text-sm leading-6 text-neutral-700 sm:text-base">
            {summary}
          </p>
        ) : null}
        {items.length > 0 ? (
          <ul className="grid gap-3">
            {items.map((item, index) => (
              <li
                className="rounded-md border border-neutral-200 bg-neutral-50 p-4 text-sm leading-6 text-neutral-800"
                key={`${item}-${index}`}
              >
                {item}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
