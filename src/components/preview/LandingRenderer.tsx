import { BenefitsSection } from "@/components/sections/BenefitsSection";
import { CTASection } from "@/components/sections/CTASection";
import { FAQSection } from "@/components/sections/FAQSection";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProblemSolutionSection } from "@/components/sections/ProblemSolutionSection";
import { getTemplateForPage } from "@/lib/templates/templateRegistry";
import type { LandingPageJSON } from "@/lib/schemas/landingPage.schema";

type LandingRendererProps = {
  page: LandingPageJSON;
  templateId?: string;
};

type LandingSection = LandingPageJSON["sections"][number];

export function LandingRenderer({ page, templateId }: LandingRendererProps) {
  const template = getTemplateForPage("landing", templateId);

  return (
    <article className={template.pageClassName}>
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-normal text-emerald-700">
          Landing page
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
          <LandingSectionRenderer
            key={`${section.type}-${index}`}
            section={section}
            sectionClassName={template.sectionClassName}
          />
        ))}
      </div>
      {page.unknowns.length > 0 ? (
        <ProblemSolutionSection
          className={template.sectionClassName}
          items={page.unknowns}
          title="Unknowns"
        />
      ) : null}
    </article>
  );
}

function LandingSectionRenderer({
  section,
  sectionClassName,
}: {
  section: LandingSection;
  sectionClassName: string;
}) {
  switch (section.type) {
    case "hero":
      return (
        <HeroSection
          className={sectionClassName}
          headline={claimText(section.headline)}
          primaryCta={{
            label: section.primaryCta.label,
            href: section.primaryCta.href,
            action: section.primaryCta.action,
          }}
          secondaryCta={
            section.secondaryCta
              ? {
                  label: section.secondaryCta.label,
                  href: section.secondaryCta.href,
                  action: section.secondaryCta.action,
                }
              : null
          }
          subheadline={claimText(section.subheadline)}
        />
      );
    case "benefits":
      return (
        <BenefitsSection
          className={sectionClassName}
          items={section.items.map((item) => ({
            title: claimText(item.title),
            description: claimText(item.description),
          }))}
          title={claimText(section.title)}
        />
      );
    case "features":
      return (
        <FeaturesSection
          className={sectionClassName}
          items={section.items.map(claimText)}
          title={claimText(section.title)}
        />
      );
    case "proof":
      return (
        <ProblemSolutionSection
          className={sectionClassName}
          items={section.items.map(claimText)}
          title={claimText(section.title)}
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
    case "final_cta":
      return (
        <CTASection
          className={sectionClassName}
          cta={{
            label: section.cta.label,
            href: section.cta.href,
            action: section.cta.action,
          }}
          headline={claimText(section.headline)}
        />
      );
  }
}

function claimText(claim: { text: string }): string {
  return claim.text;
}
