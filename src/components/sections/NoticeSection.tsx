type NoticeSectionProps = {
  title?: string;
  items: string[];
  className?: string;
};

export function NoticeSection({
  title = "Notice",
  items,
  className = "",
}: NoticeSectionProps) {
  return (
    <section className={`rounded-md border border-amber-300 bg-amber-50 p-5 sm:p-6 ${className}`}>
      <div className="space-y-4">
        <h2 className="break-words text-xl font-semibold text-neutral-950">
          {title}
        </h2>
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li
              className="break-words text-sm leading-6 text-neutral-800"
              key={`${item}-${index}`}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
