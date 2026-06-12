import type { AIProvider } from "./AIProvider";
import { MODEL_REGISTRY } from "./modelRegistry";
import {
  createUnknownTokenUsage,
  type TokenUsage,
} from "../logs/tokenUsageLogger";
import type {
  AnalyzeImageInput,
  GeneratePageInput,
} from "../schemas/generationInput.schema";
import {
  ImageAnalysisSchema,
  type ImageAnalysis,
} from "../schemas/imageAnalysis.schema";
import {
  LandingPageSchema,
  type LandingPageJSON,
} from "../schemas/landingPage.schema";
import {
  DetailPageSchema,
  type DetailPageJSON,
} from "../schemas/detailPage.schema";

type ClaimSource = "user_input" | "image_analysis" | "unknown";
type Confidence = "high" | "medium" | "low" | "unknown";

export class MockProvider implements AIProvider {
  async analyzeImage(input: AnalyzeImageInput): Promise<ImageAnalysis> {
    const productName = normalizeUnknown(input.userRequirements.productName);
    const targetAudience = normalizeUnknown(input.userRequirements.targetAudience);

    return ImageAnalysisSchema.parse({
      productName: observed(
        productName,
        productName === "unknown" ? "unknown" : "user_input",
        productName === "unknown" ? "unknown" : "medium",
      ),
      productCategory: observed("unknown", "unknown", "unknown"),
      visibleText: [],
      visibleObjects: [],
      colors: [],
      styleNotes: [
        observed(
          "MockProvider does not inspect image pixels.",
          "unknown",
          "unknown",
        ),
      ],
      inferredAudience: observed(
        targetAudience,
        targetAudience === "unknown" ? "unknown" : "user_input",
        targetAudience === "unknown" ? "unknown" : "medium",
      ),
      unknowns: [
        "Image-derived product category is unknown in MockProvider.",
        "Image-derived specifications are unknown in MockProvider.",
      ],
      unsupportedClaims: input.userRequirements.requiredClaims.map(
        (claim) => `Unverified required claim in mock mode: ${claim}`,
      ),
    });
  }

  async generateLandingPage(input: GeneratePageInput): Promise<LandingPageJSON> {
    const requirements = input.generationInput.userRequirements;
    const productName = normalizeUnknown(requirements.productName);
    const productDescription = normalizeUnknown(requirements.productDescription);
    const targetAudience = normalizeUnknown(requirements.targetAudience);
    const ctaLabel = normalizeUnknown(requirements.ctaLabel);

    return LandingPageSchema.parse({
      pageType: "landing",
      version: "1.0",
      locale: input.generationInput.locale,
      metadata: {
        title: claim(productName, sourceFor(productName)),
        description: claim(productDescription, sourceFor(productDescription)),
      },
      sections: [
        {
          type: "hero",
          headline: claim(productName, sourceFor(productName)),
          subheadline: claim(
            productDescription,
            sourceFor(productDescription),
          ),
          primaryCta: {
            label: claim(ctaLabel, sourceFor(ctaLabel)),
            action: mapPrimaryGoalToCta(requirements.primaryGoal),
            href: claim("#contact", "unknown"),
            source: sourceFor(ctaLabel),
          },
          secondaryCta: {
            label: claim("자세히 보기", "unknown"),
            action: "learn_more",
            href: claim("#details", "unknown"),
            source: "unknown",
          },
        },
        {
          type: "benefits",
          title: claim("핵심 안내", "unknown"),
          items: [
            {
              title: claim(productName, sourceFor(productName)),
              description: claim(
                productDescription,
                sourceFor(productDescription),
              ),
            },
            {
              title: claim("대상 고객", "unknown"),
              description: claim(targetAudience, sourceFor(targetAudience)),
            },
          ],
        },
        {
          type: "final_cta",
          headline: claim(productName, sourceFor(productName)),
          cta: {
            label: claim(ctaLabel, sourceFor(ctaLabel)),
            action: mapPrimaryGoalToCta(requirements.primaryGoal),
            href: claim("#contact", "unknown"),
            source: sourceFor(ctaLabel),
          },
        },
      ],
      unknowns: buildUnknowns(input),
    });
  }

  async generateDetailPage(input: GeneratePageInput): Promise<DetailPageJSON> {
    const requirements = input.generationInput.userRequirements;
    const productName = normalizeUnknown(requirements.productName);
    const productDescription = normalizeUnknown(requirements.productDescription);
    const targetAudience = normalizeUnknown(requirements.targetAudience);

    return DetailPageSchema.parse({
      pageType: "detail",
      version: "1.0",
      locale: input.generationInput.locale,
      metadata: {
        title: claim(productName, sourceFor(productName)),
        description: claim(productDescription, sourceFor(productDescription)),
      },
      sections: [
        {
          type: "overview",
          title: claim(productName, sourceFor(productName)),
          summary: claim(productDescription, sourceFor(productDescription)),
        },
        {
          type: "key_facts",
          items: [
            claim(productName, sourceFor(productName)),
            claim(productDescription, sourceFor(productDescription)),
            claim(targetAudience, sourceFor(targetAudience)),
          ],
        },
        {
          type: "specifications",
          items: [
            {
              label: claim("제품명", "unknown"),
              value: claim(productName, sourceFor(productName)),
            },
            {
              label: claim("카테고리", "unknown"),
              value: claim(
                input.imageAnalysis.productCategory.value,
                input.imageAnalysis.productCategory.source,
              ),
            },
          ],
        },
        {
          type: "notice",
          items: [
            claim(
              "이미지에서 확인되지 않는 세부 정보는 unknown으로 표시됩니다.",
              "unknown",
            ),
          ],
        },
      ],
      unknowns: buildUnknowns(input),
    });
  }

  getTokenUsage(): TokenUsage {
    return createUnknownTokenUsage(
      MODEL_REGISTRY.mock.provider,
      MODEL_REGISTRY.mock.modelId,
    );
  }
}

function observed(value: string, source: ClaimSource, confidence: Confidence) {
  return {
    value,
    source,
    confidence,
  };
}

function claim(text: string, source: ClaimSource) {
  return {
    text,
    source,
  };
}

function normalizeUnknown(value: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : "unknown";
}

function sourceFor(value: string): ClaimSource {
  return value === "unknown" ? "unknown" : "user_input";
}

function mapPrimaryGoalToCta(
  primaryGoal: "lead_capture" | "purchase" | "contact" | "information" | "unknown",
) {
  if (primaryGoal === "information") {
    return "learn_more";
  }

  if (primaryGoal === "unknown") {
    return "unknown";
  }

  return primaryGoal;
}

function buildUnknowns(input: GeneratePageInput): string[] {
  return [
    ...input.imageAnalysis.unknowns,
    "MockProvider output is based only on schema-safe placeholders and user input.",
  ];
}
