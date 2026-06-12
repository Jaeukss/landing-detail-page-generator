import type { AnalyzeImageInput } from "../schemas/generationInput.schema";
import { COMMON_PROMPT_RULES, PROMPT_VERSIONS } from "./promptVersions";

export function buildImageAnalysisPrompt(input: AnalyzeImageInput): string {
  return [
    `Prompt version: ${PROMPT_VERSIONS.imageAnalysis}`,
    "Task: Analyze the provided product or service image metadata and any supported image input.",
    ...COMMON_PROMPT_RULES,
    "Output shape: ImageAnalysisSchema.",
    "Use source image_analysis only for details visible in the image.",
    "Use source user_input only for details explicitly provided by the user.",
    "Put uncertain or unsupported details in unknowns or unsupportedClaims.",
    `Locale: ${input.locale}`,
    `User requirements: ${JSON.stringify(input.userRequirements)}`,
    `Images: ${JSON.stringify(
      input.images.map((image) => ({
        id: image.id,
        fileName: image.fileName,
        mimeType: image.mimeType,
        hasDataUrl: Boolean(image.dataUrl),
        hasUrl: Boolean(image.url),
      })),
    )}`,
  ].join("\n");
}
