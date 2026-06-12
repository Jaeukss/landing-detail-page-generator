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
import type { ImageAnalysis } from "../schemas/imageAnalysis.schema";
import type { DetailPageJSON } from "../schemas/detailPage.schema";
import type { LandingPageJSON } from "../schemas/landingPage.schema";

export class GeminiProvider implements AIProvider {
  async analyzeImage(_input: AnalyzeImageInput): Promise<ImageAnalysis> {
    return this.notImplemented();
  }

  async generateLandingPage(
    _input: GeneratePageInput,
  ): Promise<LandingPageJSON> {
    return this.notImplemented();
  }

  async generateDetailPage(_input: GeneratePageInput): Promise<DetailPageJSON> {
    return this.notImplemented();
  }

  getTokenUsage(): TokenUsage {
    const model = process.env.GEMINI_MODEL || MODEL_REGISTRY.gemini.modelId;
    return createUnknownTokenUsage(MODEL_REGISTRY.gemini.provider, model);
  }

  private notImplemented(): never {
    throw new Error("GeminiProvider is not implemented yet.");
  }
}
