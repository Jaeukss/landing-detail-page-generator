import type { DetailPageJSON } from "../schemas/detailPage.schema";
import type { ImageAnalysis } from "../schemas/imageAnalysis.schema";
import type { LandingPageJSON } from "../schemas/landingPage.schema";
import type { TokenUsage } from "../schemas/tokenUsage.schema";

export type RepositoryPageType = "landing" | "detail" | "both";

export type GenerationOutputJson = {
  landing?: LandingPageJSON;
  detail?: DetailPageJSON;
};

export type GenerationRecord = {
  id: string;
  pageType: RepositoryPageType;
  provider: string;
  model: string;
  promptVersion: string;
  inputSnapshot: unknown;
  imageAnalysis: ImageAnalysis;
  outputJson: GenerationOutputJson;
  landing?: LandingPageJSON;
  detail?: DetailPageJSON;
  validationErrors: string[];
  warnings: string[];
  tokenUsage: TokenUsage;
  createdAt: string;
  updatedAt: string;
};

export type SaveGenerationInput = {
  id?: string;
  pageType: RepositoryPageType;
  provider: string;
  model: string;
  promptVersion: string;
  inputSnapshot: unknown;
  imageAnalysis: ImageAnalysis;
  outputJson: GenerationOutputJson;
  landing?: LandingPageJSON;
  detail?: DetailPageJSON;
  validationErrors?: string[];
  warnings?: string[];
  tokenUsage: TokenUsage;
};

export interface GenerationRepository {
  save(input: SaveGenerationInput): Promise<GenerationRecord>;
  findById(id: string): Promise<GenerationRecord | null>;
  listRecent(limit?: number): Promise<GenerationRecord[]>;
}
