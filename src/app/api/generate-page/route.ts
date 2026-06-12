import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createAIProvider,
  getConfiguredModelId,
  getConfiguredProviderName,
} from "@/lib/ai/providerFactory";
import { STATIC_GENERATION_GUIDES } from "@/lib/context/staticGuides";
import { retrieveRagContext } from "@/lib/context/retrieveRagContext";
import { validateClaims } from "@/lib/guards/validateClaims";
import { validateGeneratedJson } from "@/lib/guards/validateGeneratedJson";
import { logGeneration } from "@/lib/logs/generationLogger";
import {
  createUnknownTokenUsage,
  logTokenUsage,
  type TokenUsage,
} from "@/lib/logs/tokenUsageLogger";
import { MockGenerationRepository } from "@/lib/repositories/MockGenerationRepository";
import { DetailPageSchema, type DetailPageJSON } from "@/lib/schemas/detailPage.schema";
import {
  AnalyzeImageInputSchema,
  GeneratePageInputSchema,
  GenerationInputSchema,
} from "@/lib/schemas/generationInput.schema";
import { ImageAnalysisSchema } from "@/lib/schemas/imageAnalysis.schema";
import {
  LandingPageSchema,
  type LandingPageJSON,
} from "@/lib/schemas/landingPage.schema";

export const runtime = "nodejs";

const GeneratePageRequestSchema = GenerationInputSchema.omit({
  pageType: true,
})
  .extend({
    pageType: z.enum(["landing", "detail", "both"]),
  })
  .strict();

type GeneratePageRequest = z.infer<typeof GeneratePageRequestSchema>;

const generationRepository = new MockGenerationRepository();

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const input = GeneratePageRequestSchema.parse(body);
    const providerName = getConfiguredProviderName();
    const model = getConfiguredModelId(providerName);
    const provider = createAIProvider();

    const analyzeInput = AnalyzeImageInputSchema.parse({
      locale: input.locale,
      images: input.images,
      userRequirements: input.userRequirements,
    });
    const imageAnalysis = validateGeneratedJson(
      ImageAnalysisSchema,
      await provider.analyzeImage(analyzeInput),
    );
    const ragItems = await retrieveRagContext();
    const ragContext = [
      ...STATIC_GENERATION_GUIDES,
      ...ragItems.map((item) => item.content),
    ];

    let landing: LandingPageJSON | undefined;
    let detail: DetailPageJSON | undefined;

    if (input.pageType === "landing" || input.pageType === "both") {
      landing = await generateLanding(provider, input, imageAnalysis, ragContext);
    }

    if (input.pageType === "detail" || input.pageType === "both") {
      detail = await generateDetail(provider, input, imageAnalysis, ragContext);
    }

    const warnings = collectWarnings(imageAnalysis, landing, detail);
    const tokenUsage = logTokenUsage(
      readProviderTokenUsage(provider) ??
        createUnknownTokenUsage(providerName, model),
    );
    const record = await generationRepository.save({
      pageType: input.pageType,
      landing,
      detail,
      warnings,
      tokenUsage,
    });

    logGeneration({
      id: record.id,
      pageType: input.pageType,
      provider: providerName,
      model,
      landing,
      detail,
      warnings,
      tokenUsage,
      createdAt: record.createdAt,
    });

    return NextResponse.json({
      id: record.id,
      landing,
      detail,
      warnings,
      tokenUsage,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: getErrorMessage(error),
      },
      {
        status: error instanceof z.ZodError ? 400 : 500,
      },
    );
  }
}

async function generateLanding(
  provider: ReturnType<typeof createAIProvider>,
  input: GeneratePageRequest,
  imageAnalysis: z.infer<typeof ImageAnalysisSchema>,
  ragContext: string[],
): Promise<LandingPageJSON> {
  const generationInput = GenerationInputSchema.parse({
    ...input,
    pageType: "landing",
  });
  const pageInput = GeneratePageInputSchema.parse({
    generationInput,
    imageAnalysis,
    ragContext,
  });

  return validateGeneratedJson(
    LandingPageSchema,
    await provider.generateLandingPage(pageInput),
  );
}

async function generateDetail(
  provider: ReturnType<typeof createAIProvider>,
  input: GeneratePageRequest,
  imageAnalysis: z.infer<typeof ImageAnalysisSchema>,
  ragContext: string[],
): Promise<DetailPageJSON> {
  const generationInput = GenerationInputSchema.parse({
    ...input,
    pageType: "detail",
  });
  const pageInput = GeneratePageInputSchema.parse({
    generationInput,
    imageAnalysis,
    ragContext,
  });

  return validateGeneratedJson(
    DetailPageSchema,
    await provider.generateDetailPage(pageInput),
  );
}

function collectWarnings(
  imageAnalysis: z.infer<typeof ImageAnalysisSchema>,
  landing: LandingPageJSON | undefined,
  detail: DetailPageJSON | undefined,
): string[] {
  const warnings = [
    ...imageAnalysis.unknowns,
    ...imageAnalysis.unsupportedClaims,
    ...validateClaims(imageAnalysis).map(formatClaimWarning),
    ...(landing?.unknowns ?? []),
    ...(landing ? validateClaims(landing).map(formatClaimWarning) : []),
    ...(detail?.unknowns ?? []),
    ...(detail ? validateClaims(detail).map(formatClaimWarning) : []),
  ];

  return Array.from(new Set(warnings));
}

function formatClaimWarning(warning: ReturnType<typeof validateClaims>[number]): string {
  return `${warning.message} at ${warning.path}`;
}

function readProviderTokenUsage(provider: unknown): TokenUsage | null {
  if (!hasTokenUsage(provider)) {
    return null;
  }

  return provider.getTokenUsage();
}

function hasTokenUsage(provider: unknown): provider is { getTokenUsage: () => TokenUsage } {
  return (
    typeof provider === "object" &&
    provider !== null &&
    "getTokenUsage" in provider &&
    typeof provider.getTokenUsage === "function"
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof z.ZodError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown generate-page error.";
}
