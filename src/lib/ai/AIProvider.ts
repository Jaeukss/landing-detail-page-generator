import type { AnalyzeImageInput, GeneratePageInput } from "../schemas/generationInput.schema";
import type { ImageAnalysis } from "../schemas/imageAnalysis.schema";
import type { DetailPageJSON } from "../schemas/detailPage.schema";
import type { LandingPageJSON } from "../schemas/landingPage.schema";

export interface AIProvider {
  analyzeImage(input: AnalyzeImageInput): Promise<ImageAnalysis>;
  generateLandingPage(input: GeneratePageInput): Promise<LandingPageJSON>;
  generateDetailPage(input: GeneratePageInput): Promise<DetailPageJSON>;
}
