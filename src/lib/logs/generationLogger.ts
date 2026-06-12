import type { DetailPageJSON } from "../schemas/detailPage.schema";
import type { LandingPageJSON } from "../schemas/landingPage.schema";
import type { TokenUsage } from "../schemas/tokenUsage.schema";

export type GeneratedPageType = "landing" | "detail" | "both";

export type GenerationLogEntry = {
  id: string;
  pageType: GeneratedPageType;
  provider: string;
  model: string;
  landing?: LandingPageJSON;
  detail?: DetailPageJSON;
  warnings: string[];
  tokenUsage: TokenUsage;
  createdAt: string;
};

export function createGenerationId(): string {
  return `gen_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function logGeneration(entry: GenerationLogEntry): GenerationLogEntry {
  if (process.env.ENABLE_TOKEN_LOGGING === "true") {
    console.info(
      "generation",
      JSON.stringify({
        id: entry.id,
        pageType: entry.pageType,
        provider: entry.provider,
        model: entry.model,
        warningsCount: entry.warnings.length,
        createdAt: entry.createdAt,
      }),
    );
  }

  return entry;
}
