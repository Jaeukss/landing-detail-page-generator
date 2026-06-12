import { FAQSection } from "@/components/sections/FAQSection";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { NoticeSection } from "@/components/sections/NoticeSection";
import { ProblemSolutionSection } from "@/components/sections/ProblemSolutionSection";
import { SpecsSection } from "@/components/sections/SpecsSection";
import { getTemplateForPage } from "@/lib/templates/templateRegistry";
import type { DetailPageJSON } from "@/lib/schemas/detailPage.schema";

type DetailRendererProps = {
  page: DetailPageJSON;
  templateId?: string;
};

type DetailSection = DetailPageJSON["sections"][number];

export function DetailRenderer({ page, templateId }: DetailRendererProps) {
  const template = getTemplateForPage("detail", templateId);

  return (
    <article className={template.pageClassName}>
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-normal text-emerald-700">
          Detail page
        </p>
        <h1 className="break-words text-2xl font-semibold text-neutral-950">
          {claimText(page.metadata.title)}
        </h1>
        <p className="break-words text-sm leading-6 text-neutral-700">
          {claimText(page.metadata.description)}
        </p>
      </header>
      <div className="space-y-5">
        {page.sections.map((section, index) => (
          <DetailSectionRenderer
            key={`${section.type}-${index}`}
            section={section}
            sectionClassName={template.sectionClassName}
          />
        ))}
      </div>
      {page.unknowns.length > 0 ? (
        <NoticeSection
          className={template.sectionClassName}
          items={page.unknowns}
          title="Unknowns"
        />
      ) : null}
    </article>
  );
}

function DetailSectionRenderer({
  section,
  sectionClassName,
}: {
  section: DetailSection;
  sectionClassName: string;
}) {
  switch (section.type) {
    case "overview":
      return (
        <ProblemSolutionSection
          className={sectionClassName}
          summary={claimText(section.summary)}
          title={claimText(section.title)}
        />
      );
    case "key_facts":
      return (
        <FeaturesSection
          className={sectionClassName}
          items={section.items.map(claimText)}
          title="Key facts"
        />
      );
    case "specifications":
      return (
        <SpecsSection
          className={sectionClassName}
          items={section.items.map((item) => ({
            label: claimText(item.label),
            value: claimText(item.value),
          }))}
        />
      );
    case "usage":
      return (
        <ProblemSolutionSection
          className={sectionClassName}
          items={section.steps.map(claimText)}
          title={claimText(section.title)}
        />
      );
    case "notice":
      return (
        <NoticeSection
          className={sectionClassName}
          items={section.items.map(claimText)}
        />
      );
    case "faq":
      return (
        <FAQSection
          className={sectionClassName}
          items={section.items.map((item) => ({
            question: claimText(item.question),
            answer: claimText(item.answer),
          }))}
        />
      );
  }
}

function claimText(claim: { text: string }): string {
  return claim.text;
}
