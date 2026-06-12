import { commerceDetailTemplate } from "@/lib/templates/detail/commerceDetail";
import { simpleDetailTemplate } from "@/lib/templates/detail/simpleDetail";
import { premiumLandingTemplate } from "@/lib/templates/landing/premiumLanding";
import { simpleLandingTemplate } from "@/lib/templates/landing/simpleLanding";

const templates = [
  simpleLandingTemplate,
  premiumLandingTemplate,
  simpleDetailTemplate,
  commerceDetailTemplate,
] as const;

export type PageTemplate = (typeof templates)[number];
export type PageTemplateId = PageTemplate["templateId"];
export type TemplatePageType = PageTemplate["pageType"];

const defaultTemplateIdByPageType = {
  landing: "landing-simple",
  detail: "detail-simple",
} as const satisfies Record<TemplatePageType, PageTemplateId>;

export function listTemplates(): PageTemplate[] {
  return [...templates];
}

export function listTemplatesByPageType(pageType: TemplatePageType): PageTemplate[] {
  return templates.filter((template) => template.pageType === pageType);
}

export function getTemplate(templateId: string): PageTemplate | undefined {
  return templates.find((template) => template.templateId === templateId);
}

export function getTemplateForPage(
  pageType: TemplatePageType,
  templateId?: string,
): PageTemplate {
  const requestedTemplate = templateId ? getTemplate(templateId) : undefined;

  if (requestedTemplate?.pageType === pageType) {
    return requestedTemplate;
  }

  return getRequiredTemplate(defaultTemplateIdByPageType[pageType]);
}

function getRequiredTemplate(templateId: PageTemplateId): PageTemplate {
  const template = getTemplate(templateId);

  if (!template) {
    throw new Error(`Missing template: ${templateId}`);
  }

  return template;
}
